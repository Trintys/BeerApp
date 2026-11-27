import { describe, expect, test } from 'vitest'
import { offsetFromRoundTrip } from './clock'

describe('clock offset (corrected time)', () => {
  test('a phone 2 minutes behind gets +2 minutes', () => {
    // Phone sent at 10:00:00.000 and got the answer at 10:00:00.200 (its own clock);
    // the server stamped 10:02:00.100, the middle of the round trip.
    const sent = 1_000_000
    const received = sent + 200
    const server = sent + 100 + 120_000
    expect(offsetFromRoundTrip(sent, server, received)).toBe(120_000)
  })

  test('a correct phone clock gets (almost) 0', () => {
    expect(offsetFromRoundTrip(5000, 5050, 5100)).toBe(0)
  })

  test('a phone ahead of the server gets a negative offset', () => {
    expect(offsetFromRoundTrip(100_000, 40_050, 100_100)).toBe(-60_000)
  })
})
