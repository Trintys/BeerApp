// Invite codes (README "Joining"): the link is `…/j/<code>` (the older
// `…/join?code=<code>` works too). On the log-in page people can paste the
// whole link or type just the code.

const CODE = /^[A-Za-z0-9-]+$/

/** The code in an address's path and query, or null. */
export function inviteCodeFromLocation(pathname: string, search: string): string | null {
  const shortLink = pathname.match(/^\/j\/([A-Za-z0-9-]+)\/?$/)
  return shortLink?.[1] ?? new URLSearchParams(search).get('code')
}

/** The code in what someone typed or pasted: a whole invite link or the bare code. Null if neither. */
export function inviteCodeFromText(text: string): string | null {
  const trimmed = text.trim()
  if (!trimmed) return null
  if (CODE.test(trimmed)) return trimmed
  try {
    const url = new URL(trimmed.includes('://') ? trimmed : `https://${trimmed}`)
    return inviteCodeFromLocation(url.pathname, url.search)
  } catch {
    return null
  }
}

/** "Paste the code": the code in what was copied, or what to tell the person. */
export async function pastedInviteCode(read: () => Promise<string>): Promise<{ code: string } | { problem: string }> {
  let text: string
  try {
    text = await read()
  } catch {
    // The phone refused (or the person dismissed its Paste bubble).
    return { problem: "Couldn't paste. Hold the field and choose Paste." }
  }
  const code = inviteCodeFromText(text)
  return code ? { code } : { problem: "There's no group code in what you copied." }
}

const REMEMBERED_KEY = 'happy-new-beer:invite-code'

/**
 * Saves the code in the address, if there is one. Called as soon as the app
 * opens (main.tsx), not only on the log-in page: an invite link shows the
 * Install screen first, and the installed app must still find the code.
 */
export function rememberInviteCode(storage: Pick<Storage, 'setItem'>, pathname: string, search: string): void {
  const fromAddress = inviteCodeFromLocation(pathname, search)
  if (fromAddress) storage.setItem(REMEMBERED_KEY, fromAddress)
}

/**
 * The invite code to fill in on the log-in page: the one in the address, or
 * the last one this browser saw. Android and laptops install with a fixed
 * start page, and their installed app shares the browser's storage, so this is
 * how the code gets there (README "Joining"). On an iPhone the icon keeps the
 * address instead (manifest.ts).
 */
export function inviteCodeToFill(storage: Pick<Storage, 'getItem' | 'setItem'>, pathname: string, search: string): string | null {
  rememberInviteCode(storage, pathname, search)
  return inviteCodeFromLocation(pathname, search) ?? storage.getItem(REMEMBERED_KEY)
}
