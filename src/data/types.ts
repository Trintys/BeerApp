import type { AdminSignInResult } from '../lib/adminSignIn'
import type { SendReport } from '../lib/groupMessage'
import type { RecapSnapshot } from '../lib/recap'

// Shapes the screens work with. Times are milliseconds since the epoch (UTC).
// How these are stored in Firestore: docs/PLAN.md section 3.

export type SeasonStatus = 'open' | 'closed' | 'revealed'

export interface Season {
  /** "2027" (each group has its own). */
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

/** Someone on this phone who has joined a group (one group per phone). */
export interface Member {
  uid: string
  /** The friend group this phone joined (docs/PLAN.md section 11). */
  groupId: string
  /** The group's name, e.g. "KARTHSH GANG". */
  groupName: string
  personId: string
  /** This login is the group's admin (set on the group by the setup script). */
  admin: boolean
  /** Signed in with Google on this phone (admin mode); otherwise an anonymous login. */
  google: boolean
}

/** One phone that has joined: its login, whose it is, and its push address if it has one. */
export interface Device {
  uid: string
  personId: string
  /** This phone's push address (FCM token), for "Message your group" (admin only); null if it has none yet. */
  fcmToken: string | null
}

/** What admin mode can see. Only the group's admin account gets `admin`. */
export type AdminView =
  | { state: 'loading' }
  | { state: 'not-admin' }
  /** `inviteCode` is the group's code for the Invite link card (4c), if set. */
  | { state: 'admin'; devices: Device[]; inviteCode: string | null }

export type Session =
  | { state: 'loading' }
  /** Not joined on this phone (or their device was removed by the admin). */
  | { state: 'guest' }
  | ({ state: 'member' } & Member)

/**
 * How sending a group message went. When it didn't: `offline` (not tried),
 * `refused` (nothing went out) or `unknown` (the connection dropped while
 * sending, so it may have gone out).
 */
export type SendResult = ({ ok: true } & SendReport) | { ok: false; reason: 'offline' | 'refused' | 'unknown' }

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
  /** All of a group's seasons. Its members only. */
  watchSeasons(groupId: string, onChange: (seasons: Season[]) => void): Unsubscribe
  /** Everyone who has joined a group. Its members only. */
  watchPeople(groupId: string, onChange: (people: Person[]) => void): Unsubscribe
  /**
   * One day's beers per person (Today). Members can only read the day that's
   * running now; `dayId` is "2027-03-14" (src/lib/days.ts).
   */
  watchDay(groupId: string, seasonId: string, dayId: string, onChange: (counts: DayCounts) => void): Unsubscribe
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
  /**
   * Log-in page, after join() threw AdminNameError: signs in with Google and
   * logs this phone in only if that account is the admin of the code's group.
   * Must be called straight from a tap. Anything else leaves the phone logged
   * out and says `not-admin`.
   */
  signInAsAdmin(name: string, inviteCode: string): Promise<AdminSignInResult>
  /** Admin mode: who has joined the group, on which phones. Says `not-admin` for anyone else. */
  watchAdmin(groupId: string, onChange: (view: AdminView) => void): Unsubscribe
  /** Whether "Message your group" can send from this build (the sender is set up). */
  readonly canSendMessages: boolean
  /** Admin only: a push notification with this text to the phones of the admin's own group. */
  sendGroupMessage(groupId: string, text: string): Promise<SendResult>
  /**
   * Admin only: the hard cutoff, then freezes every tap into the recap and marks
   * the season revealed (docs/PLAN.md "Reveal"). A season that's running right
   * now ends at this moment, in the same step. Safe to press again if it
   * stopped halfway. Needs signal.
   */
  reveal(groupId: string, seasonId: string): Promise<void>
  /**
   * The frozen recap of a revealed season (src/lib/recap.ts). Members can read
   * it once the season is revealed. Kept in the phone's cache after the first
   * load, so it opens offline too.
   */
  loadRecap(groupId: string, seasonId: string): Promise<RecapSnapshot>
  /** Whether this phone can get notifications and whether it already does. */
  pushStatus(): Promise<PushStatus>
  /**
   * Asks for notification permission and saves this phone's push address on
   * its member record, so the Firebase console can reach it. Must be called
   * straight from a tap (iPhone only allows asking then). Resolves to the new status.
   */
  enablePush(member: Member): Promise<PushStatus>
  /**
   * When notifications are on, re-saves this phone's push address if it
   * changed (they can rotate). Call when the app opens. Never throws.
   */
  refreshPush(member: Member): Promise<void>
  /**
   * Joins the group an invite code belongs to; resolves once this phone is a
   * member. Fails if the code isn't valid.
   */
  join(name: string, inviteCode: string): Promise<void>
  /**
   * Adds one beer to a season, and to that day's record for Today. Returns
   * straight away: the total updates on screen immediately and the tap syncs
   * in the background (or later, offline).
   */
  tap(member: Member, seasonId: string, tappedAt: number): void
}
