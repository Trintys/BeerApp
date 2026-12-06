// Which revealed recaps this phone has opened (README "End of year": a dot on
// 👤 means you have a revealed recap you haven't opened yet). Kept on the
// phone only; a new phone shows the dot again, which is fine.

const KEY = 'happy-new-beer:recaps-seen'

function read(): string[] {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(KEY) ?? '[]')
    return Array.isArray(value) ? value.filter((id): id is string => typeof id === 'string') : []
  } catch {
    return []
  }
}

export function hasSeenRecap(seasonId: string): boolean {
  return read().includes(seasonId)
}

export function markRecapSeen(seasonId: string): void {
  if (hasSeenRecap(seasonId)) return
  try {
    localStorage.setItem(KEY, JSON.stringify([...read(), seasonId]))
  } catch {
    // Storage full or blocked: the dot just stays.
  }
}
