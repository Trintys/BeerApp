import { describe, expect, test } from 'vitest'
import { buildRecap, MAX_RECAP_TAPS } from './recap'

const people = [
  { id: 'billis', displayName: 'Billis' },
  { id: 'nikos', displayName: 'Nikos' },
  { id: 'maria', displayName: 'Maria' },
]

describe('recap snapshot (what Reveal freezes)', () => {
  test('keeps every tap, who and when, oldest first', () => {
    const recap = buildRecap(
      [
        { personId: 'nikos', tappedAt: 3000 },
        { personId: 'billis', tappedAt: 1000 },
        { personId: 'nikos', tappedAt: 2000 },
      ],
      people,
    )
    expect(recap.taps).toEqual([
      { p: 'billis', t: 1000 },
      { p: 'nikos', t: 2000 },
      { p: 'nikos', t: 3000 },
    ])
  })

  test('the total is counted from the taps, not copied from the live counter', () => {
    const recap = buildRecap([{ personId: 'nikos', tappedAt: 1 }, { personId: 'maria', tappedAt: 2 }], people)
    expect(recap.total).toBe(2)
  })

  test("everyone who joined is in it, also with zero beers, and so is anyone who tapped but isn't in people", () => {
    const recap = buildRecap([{ personId: 'kostas', tappedAt: 1 }], people)
    expect(recap.people).toEqual({ billis: 'Billis', nikos: 'Nikos', maria: 'Maria', kostas: 'kostas' })
  })

  test('refuses a season too big for one database document, instead of failing halfway', () => {
    const taps = Array.from({ length: MAX_RECAP_TAPS + 1 }, (_, i) => ({ personId: 'nikos', tappedAt: i }))
    expect(() => buildRecap(taps, people)).toThrow(/too many taps/i)
  })
})
