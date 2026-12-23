// Shared setup for the security-rule tests.

import { readFileSync } from 'node:fs'
import {
  initializeTestEnvironment,
  type RulesTestContext,
  type RulesTestEnvironment,
} from '@firebase/rules-unit-testing'
import {
  collection,
  doc,
  increment,
  serverTimestamp,
  setDoc,
  Timestamp,
  writeBatch,
  type Firestore,
} from 'firebase/firestore'

const RULES = readFileSync('firestore.rules', 'utf8')

/**
 * The admin UID exactly as written in firestore.rules, so these tests keep
 * passing after the placeholder is replaced with Billis's real ID.
 */
export const ADMIN_UID = RULES.match(/function adminUid\(\) \{\s*return '([^']+)';/)?.[1] ?? ''
if (!ADMIN_UID) throw new Error('Could not find adminUid() in firestore.rules')

export const INVITE_CODE = 'test-invite'
export const SEASON_ID = 'test-season'

/** Two groups (docs/PLAN.md section 11): ours and another one, each with its own admin and invite. */
export const GROUP_ID = 'friends'
export const GROUP_ADMIN_UID = 'friends-admin'
export const GROUP_INVITE = 'friends-invite'
export const OTHER_GROUP_ID = 'others'
export const OTHER_GROUP_ADMIN_UID = 'others-admin'
export const OTHER_GROUP_INVITE = 'others-invite'

/**
 * Where the season tests run: the test season from before groups (top-level
 * seasons/, members are devices/) or a group's season (groups/{id}/seasons/,
 * members are members/). The same season rules must hold in both.
 */
export interface Scope {
  name: string
  kind: 'test-season' | 'group'
  /** The season document's path, e.g. "groups/friends/seasons/test-season". */
  seasonPath: string
  /** Whoever may Reveal this season and read its tap log. */
  adminUid: string
}

export const TEST_SEASON_SCOPE: Scope = {
  name: 'test season (before groups)',
  kind: 'test-season',
  seasonPath: `seasons/${SEASON_ID}`,
  adminUid: ADMIN_UID,
}

export const GROUP_SCOPE: Scope = {
  name: 'group season',
  kind: 'group',
  seasonPath: `groups/${GROUP_ID}/seasons/${SEASON_ID}`,
  adminUid: GROUP_ADMIN_UID,
}

export const SCOPES = [TEST_SEASON_SCOPE, GROUP_SCOPE]

let scope: Scope = TEST_SEASON_SCOPE

/** Points the helpers below at one scope (call in beforeEach). */
export function useScope(next: Scope): void {
  scope = next
}

/** The current scope's season path, e.g. "seasons/test-season". */
export function seasonPath(): string {
  return scope.seasonPath
}

/** The current scope's admin. */
export function scopeAdminUid(): string {
  return scope.adminUid
}

const DAY_MS = 24 * 60 * 60 * 1000
export const seasonStart = Timestamp.fromMillis(Date.now() - DAY_MS)
export const seasonEnd = Timestamp.fromMillis(Date.now() + 30 * DAY_MS)

/**
 * The test context's database, typed for the modular API we use in the app.
 * (It's typed as the older "compat" API, but works the same, as in Firebase's own docs.)
 */
export function dbOf(context: RulesTestContext): Firestore {
  return context.firestore() as unknown as Firestore
}

export function createTestEnvironment(): Promise<RulesTestEnvironment> {
  // Host and port come from FIRESTORE_EMULATOR_HOST, set by `firebase emulators:exec`.
  return initializeTestEnvironment({
    projectId: 'demo-happy-new-beer',
    firestore: { rules: RULES },
  })
}

const openSeason = () => ({ status: 'open', startsAt: seasonStart, endsAt: seasonEnd, total: 0 })

/**
 * Starting data for every test: the test season (one invite, one open season,
 * the reserved admin) and two groups, each with its invite, its reserved admin
 * and an open season.
 */
export async function seedBasics(env: RulesTestEnvironment): Promise<void> {
  scope = TEST_SEASON_SCOPE
  await env.withSecurityRulesDisabled(async (context) => {
    const db = dbOf(context)
    await setDoc(doc(db, 'invites', INVITE_CODE), { note: 'test' })
    await setDoc(doc(db, 'seasons', SEASON_ID), openSeason())
    await setDoc(doc(db, 'people', 'billis'), {
      displayName: 'Billis',
      joinedAt: Timestamp.now(),
      reserved: true,
    })
    const groups = [
      { id: GROUP_ID, adminUid: GROUP_ADMIN_UID, invite: GROUP_INVITE, admin: 'billis' },
      { id: OTHER_GROUP_ID, adminUid: OTHER_GROUP_ADMIN_UID, invite: OTHER_GROUP_INVITE, admin: 'triantafyllos' },
    ]
    for (const group of groups) {
      await setDoc(doc(db, 'groups', group.id), { name: group.id, adminUid: group.adminUid })
      await setDoc(doc(db, 'groups', group.id, 'private', 'invite'), { code: group.invite })
      await setDoc(doc(db, 'invites', group.invite), { groupId: group.id })
      await setDoc(doc(db, 'groups', group.id, 'people', group.admin), {
        displayName: group.admin,
        joinedAt: Timestamp.now(),
        reserved: true,
      })
      await setDoc(doc(db, 'groups', group.id, 'seasons', SEASON_ID), openSeason())
    }
  })
}

/** Adds someone who has joined a group on a phone (member and person documents), bypassing the rules. */
export async function addGroupMember(
  env: RulesTestEnvironment,
  uid: string,
  personId: string,
  groupId = GROUP_ID,
): Promise<void> {
  await env.withSecurityRulesDisabled(async (context) => {
    const db = dbOf(context)
    const inviteCode = groupId === GROUP_ID ? GROUP_INVITE : OTHER_GROUP_INVITE
    await setDoc(doc(db, 'members', uid), { groupId, personId, inviteCode })
    await setDoc(doc(db, 'groups', groupId, 'people', personId), {
      displayName: personId,
      joinedAt: Timestamp.now(),
    })
  })
}

/**
 * Adds someone who has already joined, in the current scope: a device and
 * person for the test season, a member and person in the group otherwise.
 */
export async function addMember(
  env: RulesTestEnvironment,
  uid: string,
  personId: string,
): Promise<void> {
  if (scope.kind === 'group') return addGroupMember(env, uid, personId)
  await env.withSecurityRulesDisabled(async (context) => {
    const db = dbOf(context)
    await setDoc(doc(db, 'devices', uid), { personId, inviteCode: INVITE_CODE })
    await setDoc(doc(db, 'people', personId), {
      displayName: personId,
      joinedAt: Timestamp.now(),
    })
  })
}

/** Changes fields on the current scope's season, bypassing the rules. */
export async function setSeason(
  env: RulesTestEnvironment,
  fields: Record<string, unknown>,
): Promise<void> {
  await env.withSecurityRulesDisabled(async (context) => {
    await setDoc(doc(dbOf(context), seasonPath()), fields, { merge: true })
  })
}

/** A day record's ID and bounds, as the app computes them (src/lib/days.ts). */
export interface DayInfo {
  id: string
  startsAt: number
  endsAt: number
}

interface TapOptions {
  uid: string
  personId: string
  tappedAt?: Timestamp
  /** How much the total goes up. Anything other than 1 must be rejected. */
  totalStep?: number
  /** Leave out parts of the batch to check they depend on each other. */
  only?: 'tap' | 'season' | 'day'
  /** Also add one to this day's record (Today), as the app does. */
  day?: DayInfo
  /** Whose count goes up in the day record (default: the tapper). */
  dayPersonId?: string
  /** How much the day count goes up. Anything other than 1 must be rejected. */
  dayStep?: number
}

/** A tap exactly as the app writes it: one batch with the tap and the +1. */
export function commitTap(db: Firestore, options: TapOptions): Promise<void> {
  const seasonRef = doc(db, seasonPath())
  const tapRef = doc(collection(seasonRef, 'taps'))
  const batch = writeBatch(db)

  if (options.only !== 'season' && options.only !== 'day') {
    batch.set(tapRef, {
      personId: options.personId,
      uid: options.uid,
      tappedAt: options.tappedAt ?? Timestamp.now(),
      serverAt: serverTimestamp(),
    })
  }
  if (options.only !== 'tap' && options.only !== 'day') {
    batch.update(seasonRef, {
      total: increment(options.totalStep ?? 1),
      lastTapId: tapRef.id,
    })
  }
  if (options.day) {
    batch.set(doc(seasonRef, 'days', options.day.id), dayRecord(options.day, {
      [options.dayPersonId ?? options.personId]: increment(options.dayStep ?? 1),
    }), { merge: true })
  }
  return batch.commit()
}

/** A day record's fields; `counts` holds the per-person numbers (or increments). */
export function dayRecord(day: DayInfo, counts: Record<string, unknown>) {
  return {
    startsAt: Timestamp.fromMillis(day.startsAt),
    endsAt: Timestamp.fromMillis(day.endsAt),
    counts,
  }
}

/** Writes a day record directly, bypassing the rules. */
export async function setDay(
  env: RulesTestEnvironment,
  day: DayInfo,
  counts: Record<string, number>,
): Promise<void> {
  await env.withSecurityRulesDisabled(async (context) => {
    await setDoc(doc(dbOf(context), seasonPath(), 'days', day.id), dayRecord(day, counts))
  })
}
