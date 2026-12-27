// Today's ranking (README "Today"): who has had beers today, most first.
// Nobody is shown with 0; ties go by name.

import type { DayCounts } from '../data/types'

export interface TodayRow {
  id: string
  name: string
  count: number
}

export function rankToday(counts: DayCounts, nameOf: (personId: string) => string): TodayRow[] {
  return Object.entries(counts)
    .filter(([, count]) => count > 0)
    .map(([id, count]) => ({ id, name: nameOf(id), count }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name))
}
