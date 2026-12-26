import { beforeAll, describe, expect, test } from 'vitest'
import { handle, type Env } from './sender'

const PROJECT = 'happynewbeeer'
const ORIGIN = 'https://happynewbeeer.web.app'
let env: Env
let publicKey: CryptoKey

const b64url = (value: unknown) => Buffer.from(JSON.stringify(value)).toString('base64url')
const idToken = (claims: object = {}) =>
  `${b64url({ alg: 'RS256' })}.${b64url({ iss: `https://securetoken.google.com/${PROJECT}`, aud: PROJECT, sub: 'admin', ...claims })}.sig`

beforeAll(async () => {
  const pair = await crypto.subtle.generateKey(
    { name: 'RSASSA-PKCS1-v1_5', modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' },
    true,
    ['sign', 'verify'],
  )
  publicKey = pair.publicKey
  const pkcs8 = Buffer.from(await crypto.subtle.exportKey('pkcs8', pair.privateKey)).toString('base64')
  env = {
    SERVICE_ACCOUNT: JSON.stringify({
      project_id: PROJECT,
      client_email: 'sender@happynewbeeer.iam.gserviceaccount.com',
      private_key: `-----BEGIN PRIVATE KEY-----\n${pkcs8}\n-----END PRIVATE KEY-----\n`,
    }),
    ALLOWED_ORIGINS: ORIGIN,
  }
})

interface Member {
  personId: string
  fcmToken?: string
}

/** Stands in for Firestore, Google's token endpoint and FCM. */
function fakeGoogle({
  members = [] as Member[],
  queryStatus = 200,
  sendStatus = {} as Record<string, number>,
} = {}) {
  const sent: Array<{ token: string; message: Record<string, any> }> = []
  const calls: string[] = []
  const fetcher = async (input: string, init: RequestInit): Promise<Response> => {
    calls.push(input)
    if (input.includes(':runQuery')) {
      if (queryStatus !== 200) return new Response('{}', { status: queryStatus })
      return Response.json(
        members.map((m) => ({
          document: {
            fields: {
              personId: { stringValue: m.personId },
              ...(m.fcmToken ? { fcmToken: { stringValue: m.fcmToken } } : {}),
            },
          },
        })),
      )
    }
    if (input === 'https://oauth2.googleapis.com/token') {
      const assertion = new URLSearchParams(init.body as string).get('assertion')!
      const [head, body, signature] = assertion.split('.')
      const ok = await crypto.subtle.verify(
        'RSASSA-PKCS1-v1_5',
        publicKey,
        Buffer.from(signature, 'base64url'),
        new TextEncoder().encode(`${head}.${body}`),
      )
      if (!ok) return new Response('{}', { status: 400 })
      expect(JSON.parse(Buffer.from(body, 'base64url').toString()).scope).toBe(
        'https://www.googleapis.com/auth/firebase.messaging',
      )
      return Response.json({ access_token: 'google-access' })
    }
    const { message } = JSON.parse(init.body as string)
    const status = sendStatus[message.token] ?? 200
    if (status === 200) sent.push({ token: message.token, message })
    return new Response('{}', { status })
  }
  return { fetcher, sent, calls }
}

function post(body: unknown, token: string | null = idToken(), origin = ORIGIN) {
  return new Request('https://sender.example.workers.dev/', {
    method: 'POST',
    headers: { Origin: origin, 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: JSON.stringify(body),
  })
}

const message = { groupId: 'karthsh-gang', text: 'Had a beer? Add it 🍺' }

describe('sending a message to a group', () => {
  test('sends once to every phone with notifications on, and says who it missed', async () => {
    const google = fakeGoogle({
      members: [
        { personId: 'billis', fcmToken: 't-billis' },
        { personId: 'nikos', fcmToken: 't-nikos' },
        { personId: 'nikos', fcmToken: 't-nikos' },
        { personId: 'pavlos' },
        { personId: 'maria', fcmToken: 't-dead' },
      ],
      sendStatus: { 't-dead': 404 },
    })
    const response = await handle(post(message), env, google.fetcher)
    expect(response.status).toBe(200)
    expect(await response.json()).toEqual({
      reached: 2,
      missed: [
        { personId: 'maria', reason: 'failed' },
        { personId: 'pavlos', reason: 'off' },
      ],
    })
    expect(google.sent.map((s) => s.token)).toEqual(['t-billis', 't-nikos'])
    expect(google.sent[0].message.notification).toEqual({ title: 'Happy New Beer', body: message.text })
    expect(google.sent[0].message.data).toEqual({ kind: 'group-message', title: 'Happy New Beer', body: message.text })
  })

  test('someone with an old dead phone and a new one counts as reached', async () => {
    const google = fakeGoogle({
      members: [
        { personId: 'nikos', fcmToken: 't-old' },
        { personId: 'nikos', fcmToken: 't-new' },
      ],
      sendStatus: { 't-old': 404 },
    })
    const response = await handle(post(message), env, google.fetcher)
    expect(await response.json()).toEqual({ reached: 1, missed: [] })
  })

  test("is refused for anyone the rules don't let list the group (not its admin)", async () => {
    const google = fakeGoogle({ queryStatus: 403 })
    const response = await handle(post(message), env, google.fetcher)
    expect(response.status).toBe(403)
    expect(google.sent).toEqual([])
    expect(google.calls).toHaveLength(1)
  })

  test('is refused with a login Firestore rejects', async () => {
    const response = await handle(post(message), env, fakeGoogle({ queryStatus: 401 }).fetcher)
    expect(response.status).toBe(401)
  })

  test.each([
    ['no login', null],
    ['something that is not a login', 'abc'],
    ["another project's login", idToken({ aud: 'other', iss: 'https://securetoken.google.com/other' })],
  ])('is refused with %s, before touching Firebase', async (_name, token) => {
    const google = fakeGoogle()
    const response = await handle(post(message, token), env, google.fetcher)
    expect(response.status).toBe(401)
    expect(google.calls).toEqual([])
  })

  test.each([
    ['empty text', { groupId: 'g', text: '   ' }],
    ['text over 140 characters', { groupId: 'g', text: 'a'.repeat(141) }],
    ['no group', { text: 'hi' }],
    ['nothing', null],
  ])('refuses %s', async (_name, body) => {
    const google = fakeGoogle()
    const response = await handle(post(body), env, google.fetcher)
    expect(response.status).toBe(400)
    expect(google.calls).toEqual([])
  })

  test('140 characters is allowed, counting an emoji as one', async () => {
    const google = fakeGoogle({ members: [{ personId: 'billis', fcmToken: 't' }] })
    const response = await handle(post({ groupId: 'g', text: '🍺'.repeat(140) }), env, google.fetcher)
    expect(response.status).toBe(200)
  })

  test('reports a failure when every send is refused', async () => {
    const google = fakeGoogle({ members: [{ personId: 'billis', fcmToken: 't' }], sendStatus: { t: 403 } })
    const response = await handle(post(message), env, google.fetcher)
    expect(response.status).toBe(502)
  })

  test('with nobody reachable it sends nothing and says so', async () => {
    const google = fakeGoogle({ members: [{ personId: 'pavlos' }] })
    const response = await handle(post(message), env, google.fetcher)
    expect(await response.json()).toEqual({ reached: 0, missed: [{ personId: 'pavlos', reason: 'off' }] })
    expect(google.calls).toHaveLength(1)
  })
})

describe('the browser rules (CORS)', () => {
  const preflight = (origin: string) =>
    new Request('https://sender.example.workers.dev/', { method: 'OPTIONS', headers: { Origin: origin } })

  test("answers the app's preflight", async () => {
    const response = await handle(preflight(ORIGIN), env, fakeGoogle().fetcher)
    expect(response.status).toBe(204)
    expect(response.headers.get('Access-Control-Allow-Origin')).toBe(ORIGIN)
    expect(response.headers.get('Access-Control-Allow-Headers')).toContain('Authorization')
  })

  test('refuses other sites', async () => {
    const google = fakeGoogle()
    expect((await handle(preflight('https://evil.example'), env, google.fetcher)).status).toBe(403)
    expect((await handle(post(message, idToken(), 'https://evil.example'), env, google.fetcher)).status).toBe(403)
    expect(google.calls).toEqual([])
  })
})
