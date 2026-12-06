import { describe, expect, test } from 'vitest'
import { buildRecap } from './recap'
import { groupStats, leaderboard, personalStats } from './recapStats'
import { athensMidnight } from './seasons'

const HOUR = 60 * 60 * 1000
const MINUTE = 60 * 1000
/** A moment in Athens time: day of March 2027 (winter time, UTC+2) and clock time. */
const at = (day: number, hour: number, minute = 0) => athensMidnight(2027, 3, day) + hour * HOUR + minute * MINUTE

const people = [
  { id: 'billis', displayName: 'Billis' },
  { id: 'nikos', displayName: 'Nikos' },
  { id: 'maria', displayName: 'Maria' },
  { id: 'eleni', displayName: 'Eleni' },
]

function snapshot(taps: [string, number][]) {
  return buildRecap(
    taps.map(([personId, tappedAt]) => ({ personId, tappedAt })),
    people,
  )
}

const year = snapshot([
  ['nikos', at(1, 0, 1)], // opens the year
  ['billis', at(1, 22)],
  ['nikos', at(1, 23)],
  ['billis', at(2, 21)],
  ['billis', at(2, 22)],
  ['billis', at(2, 22, 30)],
  ['maria', at(2, 23)],
  ['nikos', at(3, 4, 12)], // early, not late: days run 00:00 to 23:59
  ['billis', at(3, 20)],
  ['nikos', at(3, 21)],
  ['billis', at(5, 23, 50)], // the latest clock time of any day
])

describe('personal stats', () => {
  const billis = personalStats(year, 'billis')

  test('count, rank and first beer', () => {
    expect(billis.count).toBe(6)
    expect(billis.rank).toBe(1)
    expect(billis.firstBeer).toBe(at(1, 22))
  })

  test('biggest night is a calendar day ending at 00:00', () => {
    expect(billis.biggestNight).toMatchObject({ dayId: '2027-03-02', count: 3, startsAt: athensMidnight(2027, 3, 2) })
  })

  test('favourite hour in Athens time', () => {
    expect(billis.favouriteHour).toBe(22)
  })

  test('longest streak counts days in a row', () => {
    expect(billis.longestStreak).toBe(3) // 1, 2, 3 March; then a gap to the 5th
  })

  test('beer twin: most days drunk on together', () => {
    expect(billis.twin).toEqual({ personIds: ['nikos'], sharedDays: 2 })
  })

  test('a tie shows both names', () => {
    expect(personalStats(year, 'maria').twin).toEqual({ personIds: ['billis'], sharedDays: 1 })
    const tied = snapshot([
      ['billis', at(1, 20)],
      ['nikos', at(1, 21)],
      ['maria', at(1, 22)],
    ])
    expect(personalStats(tied, 'billis').twin).toEqual({ personIds: ['maria', 'nikos'], sharedDays: 1 })
  })

  test('0 beers: still ranked, nothing else', () => {
    const eleni = personalStats(year, 'eleni')
    expect(eleni).toEqual({ count: 0, rank: 4, longestStreak: 0 })
  })

  test('1 beer: one day, no twin when alone that day', () => {
    const one = snapshot([
      ['billis', at(1, 20)],
      ['maria', at(2, 20)],
    ])
    expect(personalStats(one, 'maria')).toMatchObject({ count: 1, longestStreak: 1, firstBeer: at(2, 20) })
    expect(personalStats(one, 'maria').twin).toBeUndefined()
  })

  test('streak across the clock change (29 March 2027 has 23 hours)', () => {
    const dst = snapshot([
      ['nikos', at(27, 20)],
      ['nikos', athensMidnight(2027, 3, 28) + 20 * HOUR],
      ['nikos', athensMidnight(2027, 3, 29) + 20 * HOUR],
    ])
    expect(personalStats(dst, 'nikos').longestStreak).toBe(3)
  })
})

describe('group stats', () => {
  const group = groupStats(year)

  test("the group's biggest night, who was there and beers per hour", () => {
    expect(group.biggestNight).toMatchObject({ dayId: '2027-03-02', count: 4 })
    expect(group.biggestNight?.who).toEqual([
      { personId: 'billis', count: 3 },
      { personId: 'maria', count: 1 },
    ])
    expect(group.biggestNight?.perHour[22]).toBe(2)
    expect(group.biggestNight?.perHour.reduce((a, b) => a + b)).toBe(4)
  })

  test('around the clock', () => {
    expect(group.openedYear).toEqual({ personId: 'nikos', at: at(1, 0, 1) })
    expect(group.latestBeer).toEqual({ personId: 'billis', at: at(5, 23, 50) })
    expect(group.busiestMonth).toEqual({ year: 2027, month: 3, count: 11 })
    expect(group.groupHour).toBe(22)
  })

  test('an empty season only has a total and the leaderboard', () => {
    const empty = groupStats(snapshot([]))
    expect(empty.total).toBe(0)
    expect(empty.biggestNight).toBeUndefined()
    expect(empty.leaderboard).toHaveLength(4)
  })
})

describe('leaderboard', () => {
  test('everyone, most first, ties share a rank', () => {
    const board = leaderboard(
      snapshot([
        ['nikos', at(1, 20)],
        ['nikos', at(1, 21)],
        ['maria', at(1, 22)],
        ['billis', at(1, 23)],
      ]),
    )
    expect(board).toEqual([
      { personId: 'nikos', count: 2, rank: 1 },
      { personId: 'billis', count: 1, rank: 2 },
      { personId: 'maria', count: 1, rank: 2 },
      { personId: 'eleni', count: 0, rank: 4 },
    ])
  })
})
