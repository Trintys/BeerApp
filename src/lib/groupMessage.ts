// "Message your group" (README, 26 Dec 2026): the parts shared by the admin
// screen, the service worker and the sender (worker/sender.ts).

export const MESSAGE_TITLE = 'Happy New Beer'
export const MAX_MESSAGE_LENGTH = 140

/** What the sender says after sending. */
export interface SendReport {
  /** Phones the push was accepted for. */
  reached: number
  /** People none of whose phones got it: notifications `off`, or sending `failed`. */
  missed: Array<{ personId: string; reason: 'off' | 'failed' }>
}

/** Characters as a person counts them: an emoji is one. */
export function messageLength(text: string): number {
  return [...text].length
}

export function clampMessage(text: string): string {
  return [...text].slice(0, MAX_MESSAGE_LENGTH).join('')
}

/** Who a message would reach, for the lines under the field and on the confirm step. */
export function audience(
  people: Array<{ id: string; displayName: string }>,
  devices: Array<{ uid: string; personId: string; fcmToken: string | null }>,
  myUid: string,
) {
  const on = devices.filter((device) => device.fcmToken)
  const peopleOn = new Set(on.map((device) => device.personId))
  return {
    phones: new Set(on.map((device) => device.fcmToken)).size,
    peopleOn: people.filter((person) => peopleOn.has(person.id)).length,
    people: people.length,
    offNames: people
      .filter((person) => !peopleOn.has(person.id))
      .map((person) => person.displayName)
      .sort((a, b) => a.localeCompare(b)),
    includesMe: on.some((device) => device.uid === myUid),
  }
}

/** The group message inside a push payload, or null for any other push. */
export function groupMessageInPush(payload: unknown): { title: string; body: string } | null {
  const data = (payload as { data?: { kind?: unknown; title?: unknown; body?: unknown } } | null)?.data
  if (data?.kind !== 'group-message' || typeof data.body !== 'string' || !data.body) return null
  return { title: typeof data.title === 'string' && data.title ? data.title : MESSAGE_TITLE, body: data.body }
}
