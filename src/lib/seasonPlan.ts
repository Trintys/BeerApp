// Which season records `create-season` should write (README "Seasons": seasons
// start by themselves because their records exist ahead of time). Plain logic,
// so it's unit tested; scripts/create-season.ts does the writing.

import { calendarYearSeason, type SeasonWindow } from './seasons'

export interface PlannedSeason extends SeasonWindow {
  id: string
}

export interface SeasonPlan {
  create: PlannedSeason[]
  skip: { id: string; reason: string }[]
}

/**
 * The calendar-year seasons from `fromYear` to `untilYear` (both included)
 * that don't exist yet. A year is skipped if its record already exists, or if
 * its dates would overlap another season (a tap must belong to exactly one).
 */
export function planSeasons(existing: readonly PlannedSeason[], fromYear: number, untilYear: number): SeasonPlan {
  const plan: SeasonPlan = { create: [], skip: [] }
  for (let year = fromYear; year <= untilYear; year++) {
    const season = calendarYearSeason(year)
    if (existing.some((other) => other.id === season.id)) {
      plan.skip.push({ id: season.id, reason: 'already exists' })
      continue
    }
    const clash = existing.find((other) => other.startsAt < season.endsAt && season.startsAt < other.endsAt)
    if (clash) {
      plan.skip.push({ id: season.id, reason: `overlaps "${clash.id}"` })
      continue
    }
    plan.create.push(season)
  }
  return plan
}
