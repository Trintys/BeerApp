import { describe, expect, test } from 'vitest'
import { athensDay } from './days'

const iso = (ms: number) => new Date(ms).toISOString()

describe('Athens days (for Today)', () => {
  test('a winter day runs 22:00 UTC to 22:00 UTC (UTC+2)', () => {
    const day = athensDay(Date.UTC(2027, 0, 15, 12))
    expect(day.id).toBe('2027-01-15')
    expect(iso(day.startsAt)).toBe('2027-01-14T22:00:00.000Z')
    expect(iso(day.endsAt)).toBe('2027-01-15T22:00:00.000Z')
  })

  test('a summer day runs 21:00 UTC to 21:00 UTC (UTC+3)', () => {
    const day = athensDay(Date.UTC(2027, 6, 1, 12))
    expect(day.id).toBe('2027-07-01')
    expect(iso(day.startsAt)).toBe('2027-06-30T21:00:00.000Z')
    expect(iso(day.endsAt)).toBe('2027-07-01T21:00:00.000Z')
  })

  test('just before and at midnight Athens time fall on different days', () => {
    const midnight = Date.UTC(2027, 2, 9, 22) // 00:00 on 10 March in Athens
    expect(athensDay(midnight - 1).id).toBe('2027-03-09')
    expect(athensDay(midnight).id).toBe('2027-03-10')
    expect(athensDay(midnight - 1).endsAt).toBe(athensDay(midnight).startsAt)
  })

  test('the day the clocks go forward is 23 hours long, back is 25 hours', () => {
    const spring = athensDay(Date.UTC(2027, 2, 28, 12)) // last Sunday of March 2027
    expect(spring.id).toBe('2027-03-28')
    expect(spring.endsAt - spring.startsAt).toBe(23 * 3600_000)
    const autumn = athensDay(Date.UTC(2027, 9, 31, 12)) // last Sunday of October 2027
    expect(autumn.id).toBe('2027-10-31')
    expect(autumn.endsAt - autumn.startsAt).toBe(25 * 3600_000)
  })

  test('New Year: 23:59 on 31/12 is still the old year, 00:00 is the new one', () => {
    expect(athensDay(Date.UTC(2027, 11, 31, 21, 59)).id).toBe('2027-12-31')
    expect(athensDay(Date.UTC(2027, 11, 31, 22, 0)).id).toBe('2028-01-01')
  })
})
