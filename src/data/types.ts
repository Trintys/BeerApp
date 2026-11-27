// Shapes the screens work with. Times are milliseconds since the epoch (UTC).
// How these are stored in Firestore: docs/PLAN.md section 3.

export type SeasonStatus = 'open' | 'closed' | 'revealed'

export interface Season {
  /** "2027", or e.g. "test-2026" for the test run. */
  id: string
  status: SeasonStatus
  /** First moment of the season (inclusive). */
  startsAt: number
  /** First moment after the season (exclusive). */
  endsAt: number
  /** The shared total, including this phone's taps that haven't synced yet. */
  total: number
}

export interface Person {
  /** Normalised name, e.g. "nikos". */
  id: string
  displayName: string
}

/** Someone on this phone who has joined. */
export interface Member {
  uid: string
  personId: string
}

export type Session =
  | { state: 'loading' }
  /** Not joined on this phone (or their device was removed by the admin). */
  | { state: 'guest' }
  | ({ state: 'member' } & Member)

/** Today's beers per person (README "Today"): personId → count. */
export type DayCounts = Record<string, number>

export type Unsubscribe = () => void

/**
 * Everything the screens need from the backend. There's a real version
 * (Firebase, live or Emulator) and a fake in-memory one for building screens
 * without Firebase. Pick one in src/data/index.ts.
 */
export interface Backend {
  watchSession(onChange: (session: Session) => void): Unsubscribe
  /** All seasons. Members only. */
  watchSeasons(onChange: (seasons: Season[]) => void): Unsubscribe
  /** Everyone who has joined. Members only. */
  watchPeople(onChange: (people: Person[]) => void): Unsubscribe
  /**
   * One day's beers per person (Today). Members can only read the day that's
   * running now; `dayId` is "2027-03-14" (src/lib/days.ts).
   */
  watchDay(seasonId: string, dayId: string, onChange: (counts: DayCounts) => void): Unsubscribe
  /**
   * Measures the phone clock's offset to the server and saves it, so corrected
   * time is right (README "Corrected time"). Does nothing offline or before
   * this phone has signed in.
   */
  syncClock(): Promise<void>
  /** Joins with an invite code; resolves once this phone is a member. */
  join(name: string, inviteCode: string): Promise<void>
  /**
   * Adds one beer to a season, and to that day's record for Today. Returns
   * straight away: the total updates on screen immediately and the tap syncs
   * in the background (or later, offline).
   */
  tap(member: Member, seasonId: string, tappedAt: number): void
}
