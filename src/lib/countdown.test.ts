import { describe, expect, test } from 'vitest'
import { isLastDay, startsInText, timeLeftText } from './countdown'

const SECOND = 1000
const MINUTE = 60 * SECOND
const HOUR = 60 * MINUTE
const DAY = 24 * HOUR

describe('countdown text', () => {
  test('days until the last day', () => {
    expect(timeLeftText(57 * DAY + 3 * HOUR)).toBe('57 days left')
    expect(timeLeftText(2 * DAY)).toBe('2 days left')
    expect(timeLeftText(2 * DAY - 1)).toBe('1 day left')
    expect(timeLeftText(DAY)).toBe('1 day left')
  })

  test('a live clock on the last day', () => {
    expect(timeLeftText(DAY - 1)).toBe('24:00:00 left')
    expect(timeLeftText(5 * HOUR + 42 * MINUTE + 17 * SECOND)).toBe('05:42:17 left')
    expect(timeLeftText(59 * SECOND)).toBe('00:00:59 left')
    expect(timeLeftText(1)).toBe('00:00:01 left')
    expect(timeLeftText(0)).toBe('00:00:00 left')
    expect(timeLeftText(-5 * SECOND)).toBe('00:00:00 left')
  })

  test('starts-in wording', () => {
    expect(startsInText(54 * DAY)).toBe('in 54 days')
    expect(startsInText(5 * HOUR)).toBe('in 5 hours')
    expect(startsInText(90 * MINUTE)).toBe('in 90 minutes')
    expect(startsInText(30 * SECOND)).toBe('in less than a minute')
  })
})

describe('isLastDay', () => {
  test('is true exactly when the countdown is the live clock', () => {
    const DAY = 24 * 60 * 60 * 1000
    expect(isLastDay(DAY)).toBe(false)
    expect(timeLeftText(DAY)).toBe('1 day left')
    expect(isLastDay(DAY - 1)).toBe(true)
  })
})
