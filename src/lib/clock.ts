// Corrected time (README "Corrected time"): all time logic uses the phone's
// clock plus the last measured offset to server time, so a wrong phone clock
// doesn't matter and it keeps working offline.
//
// The offset is measured by the backend whenever the app is online
// (docs/PLAN.md "Corrected time") and saved here; before the first
// measurement it's 0 and corrected time equals the phone's clock.

const STORAGE_KEY = 'happy-new-beer.clockOffsetMs'

export function clockOffsetMs(): number {
  try {
    return Number(localStorage.getItem(STORAGE_KEY)) || 0
  } catch {
    return 0
  }
}

export function saveClockOffsetMs(offsetMs: number): void {
  try {
    localStorage.setItem(STORAGE_KEY, String(Math.round(offsetMs)))
  } catch {
    // Storage can be unavailable (private mode); then we just use the phone's clock.
  }
}

/** Now, according to the server's clock. Use this instead of Date.now() everywhere. */
export function correctedNow(): number {
  return Date.now() + clockOffsetMs()
}

/**
 * The phone clock's offset to the server, from one round trip: the phone noted
 * `sentAt`, the server stamped `serverAt`, the phone got it back at `receivedAt`
 * (both phone-clock times). The server's stamp is taken to be the middle.
 */
export function offsetFromRoundTrip(sentAt: number, serverAt: number, receivedAt: number): number {
  return Math.round(serverAt - (sentAt + receivedAt) / 2)
}
