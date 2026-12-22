import type { RecapSnapshot } from '../lib/recap'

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
  /** Signed in with Google on this phone (admin mode); otherwise an anonymous login. */
  google: boolean
}

/** One phone that has joined: its login and whose it is. */
export interface Device {
  uid: string
  personId: string
}

/** What admin mode can see. Only Billis's Google account gets `admin`. */
export type AdminView =
  | { state: 'loading' }
  | { state: 'not-admin' }
  | { state: 'admin'; devices: Device[] }

export type Session =
  | { state: 'loading' }
  /** Not joined on this phone (or their device was removed by the admin). */
  | { state: 'guest' }
  | ({ state: 'member' } & Member)

/** Today's beers per person (README "Today"): personId → count. */
export type DayCounts = Record<string, number>

export type Unsubscribe = () => void

/**
 * Push notifications on this phone ("recap ready"): `unsupported` (e.g. an
 * iPhone browser tab instead of the installed app, or no push key set yet),
 * `ask` (not asked yet), `on`, or `blocked` (the person said no).
 */
export type PushStatus = 'unsupported' | 'ask' | 'on' | 'blocked'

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
  /**
   * Admin mode: signs in with Google on this phone. If this phone already has
   * a login, it gets linked to the Google account, so it keeps its taps and name.
   */
  signInWithGoogle(): Promise<void>
  /**
   * Admin mode, "Use another Google account" (wireframe 4b): unlinks the
   * Google account this phone signed in with, then asks for one again.
   */
  switchGoogleAccount(): Promise<void>
  /** Admin mode: who has joined, on which phones. Says `not-admin` for anyone else. */
  watchAdmin(onChange: (view: AdminView) => void): Unsubscribe
  /**
   * Admin only: the hard cutoff, then freezes every tap into the recap and marks
   * the season revealed (docs/PLAN.md "Reveal"). A season that's running right
   * now ends at this moment, in the same step. Safe to press again if it
   * stopped halfway. Needs signal.
   */
  reveal(seasonId: string): Promise<void>
  /**
   * The frozen recap of a revealed season (src/lib/recap.ts). Members can read
   * it once the season is revealed. Kept in the phone's cache after the first
   * load, so it opens offline too.
   */
  loadRecap(seasonId: string): Promise<RecapSnapshot>
  /** Whether this phone can get notifications and whether it already does. */
  pushStatus(): Promise<PushStatus>
  /**
   * Asks for notification permission and saves this phone's push address on
   * its device record, so the Firebase console can reach it. Must be called
   * straight from a tap (iPhone only allows asking then). Resolves to the new status.
   */
  enablePush(member: Member): Promise<PushStatus>
  /**
   * When notifications are on, re-saves this phone's push address if it
   * changed (they can rotate). Call when the app opens. Never throws.
   */
  refreshPush(member: Member): Promise<void>
  /** Joins with an invite code; resolves once this phone is a member. */
  join(name: string, inviteCode: string): Promise<void>
  /**
   * Adds one beer to a season, and to that day's record for Today. Returns
   * straight away: the total updates on screen immediately and the tap syncs
   * in the background (or later, offline).
   */
  tap(member: Member, seasonId: string, tappedAt: number): void
}
