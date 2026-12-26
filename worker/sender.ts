// The sender for "Message your group" (README "Send a message to your group"):
// a Cloudflare Worker, because a web page can't send a push itself. The app
// calls it with the admin's Firebase login and a short text; it sends that text
// to the phones of that admin's own group.
//
// Who may send is decided by the same security rules as everything else: the
// group's members are read *with the caller's login*, and the rules only let
// that group's admin list them (firestore.rules, members/). The Worker's own
// key can only send notifications, and lives as a Cloudflare secret.

import { MAX_MESSAGE_LENGTH, MESSAGE_TITLE, messageLength, type SendReport } from '../src/lib/groupMessage'

export interface Env {
  /** Secret: the service account's key file (JSON), role "Firebase Cloud Messaging API Admin". */
  SERVICE_ACCOUNT: string
  /** The app's addresses, comma separated. */
  ALLOWED_ORIGINS: string
}

type Fetcher = (input: string, init: RequestInit) => Promise<Response>

interface ServiceAccount {
  project_id: string
  client_email: string
  private_key: string
}

/** A message still undelivered after a day is stale. */
const TTL_SECONDS = 24 * 60 * 60

export async function handle(request: Request, env: Env, fetcher: Fetcher = (i, init) => fetch(i, init)): Promise<Response> {
  const origin = request.headers.get('Origin') ?? ''
  const allowed = env.ALLOWED_ORIGINS.split(',').map((value) => value.trim())
  if (!allowed.includes(origin)) return new Response(null, { status: 403 })
  const cors = {
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Methods': 'POST',
    'Access-Control-Allow-Headers': 'Authorization, Content-Type',
    Vary: 'Origin',
  }
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors })
  if (request.method !== 'POST') return new Response(null, { status: 405, headers: cors })
  const reply = (status: number, body: object) => Response.json(body, { status, headers: cors })

  const account = JSON.parse(env.SERVICE_ACCOUNT) as ServiceAccount
  const idToken = request.headers.get('Authorization')?.replace(/^Bearer /, '') ?? ''
  // Firestore checks the signature below; this only refuses anything that isn't
  // a login of this app's project (e.g. some other Google token).
  if (!isProjectLogin(idToken, account.project_id)) return reply(401, { error: 'login' })

  const body = (await request.json().catch(() => null)) as { groupId?: unknown; text?: unknown } | null
  const groupId = body?.groupId
  const text = typeof body?.text === 'string' ? body.text.trim() : ''
  if (typeof groupId !== 'string' || !groupId || !text || messageLength(text) > MAX_MESSAGE_LENGTH) {
    return reply(400, { error: 'input' })
  }

  // 1. The group's members, read as the caller: only its admin gets them.
  const query = await fetcher(
    `https://firestore.googleapis.com/v1/projects/${account.project_id}/databases/(default)/documents:runQuery`,
    {
      method: 'POST',
      headers: { Authorization: `Bearer ${idToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        structuredQuery: {
          from: [{ collectionId: 'members' }],
          where: { fieldFilter: { field: { fieldPath: 'groupId' }, op: 'EQUAL', value: { stringValue: groupId } } },
        },
      }),
    },
  )
  if (query.status === 401) return reply(401, { error: 'login' })
  if (query.status === 403) return reply(403, { error: 'not-admin' })
  if (!query.ok) return reply(502, { error: 'firebase' })

  const rows = (await query.json()) as Array<{
    document?: { fields?: { personId?: { stringValue?: string }; fcmToken?: { stringValue?: string } } }
  }>
  const tokens = new Map<string, string>()
  const people = new Set<string>()
  const withToken = new Set<string>()
  for (const row of rows) {
    const personId = row.document?.fields?.personId?.stringValue
    if (!personId) continue
    people.add(personId)
    const token = row.document?.fields?.fcmToken?.stringValue
    if (!token) continue
    tokens.set(token, personId)
    withToken.add(personId)
  }

  // 2. One push per phone (FCM has no "send to a list").
  const reachedPeople = new Set<string>()
  let reached = 0
  if (tokens.size > 0) {
    const accessToken = await googleAccessToken(account, fetcher)
    if (!accessToken) return reply(502, { error: 'key' })
    const results = await Promise.all(
      [...tokens].map(async ([token, personId]) => {
        const response = await fetcher(`https://fcm.googleapis.com/v1/projects/${account.project_id}/messages:send`, {
          method: 'POST',
          headers: { Authorization: `Bearer ${accessToken}`, 'Content-Type': 'application/json' },
          body: JSON.stringify({
            message: {
              token,
              // `notification` shows on a phone still running the old app;
              // `data` is what the app's service worker looks for (src/sw.ts).
              notification: { title: MESSAGE_TITLE, body: text },
              data: { kind: 'group-message', title: MESSAGE_TITLE, body: text },
              webpush: { headers: { Urgency: 'high', TTL: String(TTL_SECONDS) }, fcm_options: { link: origin } },
            },
          }),
        }).catch(() => null)
        return { personId, status: response?.status ?? 0 }
      }),
    )
    for (const result of results) {
      if (result.status !== 200) continue
      reached += 1
      reachedPeople.add(result.personId)
    }
    // A dead push address (404) is just that phone. Anything else on every
    // phone means sending itself is broken.
    if (reached === 0 && results.every((result) => result.status !== 404)) return reply(502, { error: 'send' })
  }

  const missed: SendReport['missed'] = [...people]
    .filter((personId) => !reachedPeople.has(personId))
    .sort()
    .map((personId) => ({ personId, reason: withToken.has(personId) ? 'failed' : 'off' }))
  return reply(200, { reached, missed } satisfies SendReport)
}

function isProjectLogin(token: string, projectId: string): boolean {
  const [, payload] = token.split('.')
  if (!payload) return false
  try {
    const claims = JSON.parse(atob(payload.replace(/-/g, '+').replace(/_/g, '/'))) as { iss?: unknown; aud?: unknown }
    return claims.aud === projectId && claims.iss === `https://securetoken.google.com/${projectId}`
  } catch {
    return false
  }
}

/** Signs in as the service account, to be allowed to send. */
async function googleAccessToken(account: ServiceAccount, fetcher: Fetcher): Promise<string | null> {
  const now = Math.floor(Date.now() / 1000)
  const encode = (value: object) => base64url(new TextEncoder().encode(JSON.stringify(value)))
  const unsigned = `${encode({ alg: 'RS256', typ: 'JWT' })}.${encode({
    iss: account.client_email,
    scope: 'https://www.googleapis.com/auth/firebase.messaging',
    aud: 'https://oauth2.googleapis.com/token',
    iat: now,
    exp: now + 600,
  })}`
  const pem = account.private_key.replace(/-----[^-]+-----|\s/g, '')
  const key = await crypto.subtle.importKey(
    'pkcs8',
    Uint8Array.from(atob(pem), (c) => c.charCodeAt(0)),
    { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' },
    false,
    ['sign'],
  )
  const signature = await crypto.subtle.sign('RSASSA-PKCS1-v1_5', key, new TextEncoder().encode(unsigned))
  const response = await fetcher('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion: `${unsigned}.${base64url(new Uint8Array(signature))}`,
    }).toString(),
  })
  if (!response.ok) return null
  return ((await response.json()) as { access_token?: string }).access_token ?? null
}

function base64url(bytes: Uint8Array): string {
  return btoa(String.fromCharCode(...bytes))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '')
}

export default {
  fetch: (request: Request, env: Env) => handle(request, env),
}
