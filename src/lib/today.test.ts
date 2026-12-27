import { describe, expect, it } from 'vitest'
import { rankToday } from './today'

const names: Record<string, string> = { nikos: 'Nikos', maria: 'Maria', eleni: 'Eleni', billis: 'Billis' }
const nameOf = (id: string) => names[id] ?? id

describe('rankToday (README "Today")', () => {
  it('ranks by beers, most first', () => {
    expect(rankToday({ maria: 2, nikos: 3 }, nameOf)).toEqual([
      { id: 'nikos', name: 'Nikos', count: 3 },
      { id: 'maria', name: 'Maria', count: 2 },
    ])
  })

  it('breaks ties by name', () => {
    expect(rankToday({ nikos: 1, billis: 1, eleni: 1 }, nameOf).map((row) => row.name)).toEqual([
      'Billis',
      'Eleni',
      'Nikos',
    ])
  })

  it('shows nobody with 0 beers', () => {
    expect(rankToday({ nikos: 0, maria: 1 }, nameOf).map((row) => row.id)).toEqual(['maria'])
  })

  it('is empty on a day with no beers', () => {
    expect(rankToday({}, nameOf)).toEqual([])
  })
})
