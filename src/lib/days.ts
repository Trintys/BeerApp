// Days in Athens time, for Today (README "Today"): one record per day with that
// day's beers per person. A day runs from 00:00 to 00:00 the next day, Athens
// time, so it's 23 or 25 hours long when the clocks change.

import { athensMidnight, athensOffsetMs } from './seasons'

export interface Day {
  /** "2027-03-14": the document ID of the day record. */
  id: string
  /** 00:00 that day in Athens (inclusive), ms since the epoch. */
  startsAt: number
  /** 00:00 the next day in Athens (exclusive), ms since the epoch. */
  endsAt: number
}

/** The Athens day a moment falls in. */
export function athensDay(instant: number): Day {
  const local = new Date(instant + athensOffsetMs(instant))
  const year = local.getUTCFullYear()
  const month = local.getUTCMonth() + 1
  const day = local.getUTCDate()
  // Date.UTC rolls 32 January over to 1 February, and so on.
  const next = new Date(Date.UTC(year, month - 1, day + 1))
  return {
    id: `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`,
    startsAt: athensMidnight(year, month, day),
    endsAt: athensMidnight(next.getUTCFullYear(), next.getUTCMonth() + 1, next.getUTCDate()),
  }
}
