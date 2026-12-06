import { describe, expect, test } from 'vitest'
import { planSeasons } from './seasonPlan'
import { athensMidnight, calendarYearSeason } from './seasons'

const live = [
  // The test season ends exactly when 2027 starts: no gap, no overlap.
  { id: 'phone-tests', startsAt: athensMidnight(2026, 11, 7), endsAt: athensMidnight(2027, 1, 1) },
  calendarYearSeason(2027),
]

describe('create-season plan', () => {
  test('creates the missing years, each 00:00 1 Jan to 00:00 1 Jan Athens', () => {
    const plan = planSeasons(live, 2028, 2030)
    expect(plan.create.map((s) => s.id)).toEqual(['2028', '2029', '2030'])
    expect(plan.create[0]).toEqual(calendarYearSeason(2028))
    expect(plan.create[0].endsAt).toBe(plan.create[1].startsAt)
    expect(plan.skip).toEqual([])
  })

  test('never touches a season that already exists', () => {
    const plan = planSeasons(live, 2027, 2028)
    expect(plan.create.map((s) => s.id)).toEqual(['2028'])
    expect(plan.skip).toEqual([{ id: '2027', reason: 'already exists' }])
  })

  test('refuses a year that would overlap another season', () => {
    const plan = planSeasons(live, 2026, 2026)
    expect(plan.create).toEqual([])
    expect(plan.skip).toEqual([{ id: '2026', reason: 'overlaps "phone-tests"' }])
  })
})
