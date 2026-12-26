// Countdown text (README "Countdown"): "57 days left" until the last day, then
// a live clock ("05:42:17 left") for drama. More drama (final hour, midnight
// takeover) is still an idea.

const SECOND = 1000
const MINUTE = 60 * SECOND
const HOUR = 60 * MINUTE
const DAY = 24 * HOUR

const twoDigits = (n: number) => String(n).padStart(2, '0')

/** The last day, when the countdown is a live clock (31 December for a calendar year). */
export function isLastDay(msLeft: number): boolean {
  return msLeft < DAY
}

/** "57 days left", "1 day left", then on the last day "05:42:17 left". */
export function timeLeftText(msLeft: number): string {
  if (msLeft >= 2 * DAY) return `${Math.floor(msLeft / DAY)} days left`
  if (msLeft >= DAY) return '1 day left'
  // Round up, so the clock shows 00:00:01 in the final second and 00:00:00 only at the end.
  const seconds = Math.max(0, Math.ceil(msLeft / SECOND))
  const h = Math.floor(seconds / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  const s = seconds % 60
  return `${twoDigits(h)}:${twoDigits(m)}:${twoDigits(s)} left`
}

/** "in 54 days", "in 5 hours", … for the Starts in… screen. */
export function startsInText(msUntil: number): string {
  if (msUntil >= 2 * DAY) return `in ${Math.floor(msUntil / DAY)} days`
  if (msUntil >= 2 * HOUR) return `in ${Math.floor(msUntil / HOUR)} hours`
  if (msUntil >= 2 * MINUTE) return `in ${Math.floor(msUntil / MINUTE)} minutes`
  return 'in less than a minute'
}
