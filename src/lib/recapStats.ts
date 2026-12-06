// The Wrapped stats (README "End of year"), worked out on the phone from the
// frozen recap snapshot (src/lib/recap.ts). Nothing here is saved, so stats
// can be added or changed during the year without touching the frozen data.
//
// Days are calendar days in Athens, ending at 00:00 (README, Billis 3 Dec 2026),
// and hours are Athens hours too.

import { athensDay } from './days'
import { athensOffsetMs } from './seasons'
import type { RecapSnapshot } from './recap'

const DAY_MS = 24 * 60 * 60 * 1000

/**
 * Only for "latest beer of any night": a beer at 04:12 is later in the night
 * than one at 23:50, so clock times before this hour count as the end of the
 * previous night. Days themselves still end at 00:00.
 */
export const LATEST_BEER_CUTOFF_HOUR = 6

export interface Moment {
  personId: string
  at: number
}

export interface DayStat {
  /** "2027-03-14" */
  dayId: string
  /** 00:00 that day in Athens. */
  startsAt: number
  count: number
}

export interface PersonalStats {
  count: number
  /** Competition ranking (1, 2, 2, 4); 0 beers still gets a rank. */
  rank: number
  biggestNight?: DayStat
  /** Hour of the day (0 to 23, Athens) with most of your beers. */
  favouriteHour?: number
  /** Most days in a row with at least one beer. */
  longestStreak: number
  firstBeer?: number
  /** The people you drank on the most same days with (more than one on a tie). */
  twin?: { personIds: string[]; sharedDays: number }
}

export interface LeaderboardRow {
  personId: string
  count: number
  rank: number
}

export interface GroupStats {
  total: number
  biggestNight?: DayStat & {
    /** Who drank that day, most first. */
    who: { personId: string; count: number }[]
    /** Beers per hour that day, 24 entries (Athens hours). */
    perHour: number[]
  }
  /** The season's first beer. */
  openedYear?: Moment
  /** The beer latest in the night (see LATEST_BEER_CUTOFF_HOUR). */
  latestBeer?: Moment
  /** `month` is 1 to 12 (Athens). */
  busiestMonth?: { year: number; month: number; count: number }
  /** Hour of the day (0 to 23, Athens) with the most beers. */
  groupHour?: number
  /** Everyone in the snapshot, most beers first. */
  leaderboard: LeaderboardRow[]
}

/** Athens wall-clock parts of a moment. */
export function athensClock(instant: number): { year: number; month: number; hour: number; minute: number } {
  const local = new Date(instant + athensOffsetMs(instant))
  return {
    year: local.getUTCFullYear(),
    month: local.getUTCMonth() + 1,
    hour: local.getUTCHours(),
    minute: local.getUTCMinutes(),
  }
}

/** Index of the largest value; the first one wins a tie. */
function argMax(values: number[]): number {
  let best = 0
  for (let i = 1; i < values.length; i++) if (values[i] > values[best]) best = i
  return best
}

/** Days since 1970 for a day ID, to tell whether two days are next to each other. */
function dayNumber(dayId: string): number {
  const [y, m, d] = dayId.split('-').map(Number)
  return Date.UTC(y, m - 1, d) / DAY_MS
}

interface Tap {
  personId: string
  at: number
  dayId: string
  dayStart: number
  hour: number
}

/** Works out every tap's day and hour once. */
function prepare(snapshot: RecapSnapshot): Tap[] {
  return snapshot.taps.map((tap) => {
    const day = athensDay(tap.t)
    return { personId: tap.p, at: tap.t, dayId: day.id, dayStart: day.startsAt, hour: athensClock(tap.t).hour }
  })
}

function biggestDay(taps: Tap[]): DayStat | undefined {
  const byDay = new Map<string, DayStat>()
  for (const tap of taps) {
    const day = byDay.get(tap.dayId) ?? { dayId: tap.dayId, startsAt: tap.dayStart, count: 0 }
    day.count++
    byDay.set(tap.dayId, day)
  }
  let best: DayStat | undefined
  for (const day of byDay.values()) {
    if (!best || day.count > best.count || (day.count === best.count && day.startsAt < best.startsAt)) best = day
  }
  return best
}

function hourCounts(taps: Tap[]): number[] {
  const counts = new Array<number>(24).fill(0)
  for (const tap of taps) counts[tap.hour]++
  return counts
}

function longestStreak(dayIds: Set<string>): number {
  const days = [...dayIds].map(dayNumber).sort((a, b) => a - b)
  let best = 0
  let run = 0
  for (let i = 0; i < days.length; i++) {
    run = i > 0 && days[i] === days[i - 1] + 1 ? run + 1 : 1
    best = Math.max(best, run)
  }
  return best
}

export function leaderboard(snapshot: RecapSnapshot): LeaderboardRow[] {
  const counts = new Map<string, number>(Object.keys(snapshot.people).map((id) => [id, 0]))
  for (const tap of snapshot.taps) counts.set(tap.p, (counts.get(tap.p) ?? 0) + 1)
  const name = (id: string) => snapshot.people[id] ?? id
  const sorted = [...counts.entries()].sort(([a, ca], [b, cb]) => cb - ca || name(a).localeCompare(name(b)))
  return sorted.map(([personId, count]) => ({
    personId,
    count,
    // Same count, same rank: one more than the number of people with more beers.
    rank: sorted.findIndex(([, c]) => c === count) + 1,
  }))
}

export function groupStats(snapshot: RecapSnapshot): GroupStats {
  const taps = prepare(snapshot)
  const stats: GroupStats = { total: snapshot.total, leaderboard: leaderboard(snapshot) }
  if (taps.length === 0) return stats

  const day = biggestDay(taps)
  if (day) {
    const thatDay = taps.filter((tap) => tap.dayId === day.dayId)
    const who = new Map<string, number>()
    for (const tap of thatDay) who.set(tap.personId, (who.get(tap.personId) ?? 0) + 1)
    stats.biggestNight = {
      ...day,
      who: [...who.entries()]
        .map(([personId, count]) => ({ personId, count }))
        .sort((a, b) => b.count - a.count || a.personId.localeCompare(b.personId)),
      perHour: hourCounts(thatDay),
    }
  }

  // Taps are oldest first in the snapshot.
  stats.openedYear = { personId: taps[0].personId, at: taps[0].at }

  const nightOrder = (tap: Tap) => {
    const { hour, minute } = athensClock(tap.at)
    return (((hour - LATEST_BEER_CUTOFF_HOUR + 24) % 24) * 60 + minute) * 60_000 + (tap.at % 60_000)
  }
  const latest = taps.reduce((a, b) => (nightOrder(b) > nightOrder(a) ? b : a))
  stats.latestBeer = { personId: latest.personId, at: latest.at }

  const byMonth = new Map<string, { year: number; month: number; count: number }>()
  for (const tap of taps) {
    const { year, month } = athensClock(tap.at)
    const key = `${year}-${month}`
    const entry = byMonth.get(key) ?? { year, month, count: 0 }
    entry.count++
    byMonth.set(key, entry)
  }
  stats.busiestMonth = [...byMonth.values()].reduce((a, b) =>
    b.count > a.count || (b.count === a.count && b.year * 12 + b.month < a.year * 12 + a.month) ? b : a,
  )

  stats.groupHour = argMax(hourCounts(taps))
  return stats
}

export function personalStats(snapshot: RecapSnapshot, personId: string): PersonalStats {
  const taps = prepare(snapshot)
  const mine = taps.filter((tap) => tap.personId === personId)
  const board = leaderboard(snapshot)
  const rank = board.find((row) => row.personId === personId)?.rank ?? board.length + 1
  const myDays = new Set(mine.map((tap) => tap.dayId))
  const stats: PersonalStats = { count: mine.length, rank, longestStreak: longestStreak(myDays) }
  if (mine.length === 0) return stats

  stats.biggestNight = biggestDay(mine)
  stats.favouriteHour = argMax(hourCounts(mine))
  stats.firstBeer = mine[0].at

  // Beer twin: count, for everyone else, the days you both had a beer.
  const othersDays = new Map<string, Set<string>>()
  for (const tap of taps) {
    if (tap.personId === personId || !myDays.has(tap.dayId)) continue
    const days = othersDays.get(tap.personId) ?? new Set<string>()
    days.add(tap.dayId)
    othersDays.set(tap.personId, days)
  }
  const shared = [...othersDays.entries()].map(([id, days]) => ({ id, days: days.size }))
  const most = Math.max(0, ...shared.map((entry) => entry.days))
  if (most > 0) {
    stats.twin = {
      personIds: shared
        .filter((entry) => entry.days === most)
        .map((entry) => entry.id)
        .sort(),
      sharedDays: most,
    }
  }
  return stats
}
