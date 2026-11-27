// The recap snapshot that Reveal freezes (README "End of year"): every tap of
// the season (who and when), the total and everyone's names. The Wrapped stats
// are worked out on the phones from this, so they can change later without
// touching the frozen data.

export interface RecapTap {
  /** Person ID (normalised name). Short keys keep the document small. */
  p: string
  /** Tap time, ms since the epoch. */
  t: number
}

export interface RecapSnapshot {
  /** Counted from the taps, not copied from the live counter. */
  total: number
  /** Person ID → display name, for everyone who joined or tapped. */
  people: Record<string, string>
  /** Every tap, oldest first. */
  taps: RecapTap[]
}

/**
 * A Firestore document holds at most 1 MiB; one tap here takes about 40 bytes,
 * so this leaves plenty of room. A friend group won't get near it in a year,
 * but if it ever did, Reveal stops with a clear error before changing anything.
 */
export const MAX_RECAP_TAPS = 20_000

export function buildRecap(
  taps: ReadonlyArray<{ personId: string; tappedAt: number }>,
  people: ReadonlyArray<{ id: string; displayName: string }>,
): RecapSnapshot {
  if (taps.length > MAX_RECAP_TAPS) {
    throw new Error(`Too many taps for one recap (${taps.length}, the limit is ${MAX_RECAP_TAPS}).`)
  }
  const names: Record<string, string> = {}
  for (const person of people) names[person.id] = person.displayName
  for (const tap of taps) names[tap.personId] ??= tap.personId

  return {
    total: taps.length,
    people: names,
    taps: taps
      .map((tap) => ({ p: tap.personId, t: tap.tappedAt }))
      .sort((a, b) => a.t - b.t || a.p.localeCompare(b.p)),
  }
}
