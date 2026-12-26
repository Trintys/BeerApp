// Security-rule tests for groups (docs/PLAN.md section 11, "Two groups in 2027"):
// joining a group with its invite code, one admin per group, and groups never
// seeing each other or the test season. The season rules themselves (tapping,
// Today, Reveal) run for groups too, in the other two files.
// Run with `npm run test:rules`.

import { afterAll, beforeAll, beforeEach, describe, test } from 'vitest'
import { assertFails, assertSucceeds, type RulesTestEnvironment } from '@firebase/rules-unit-testing'
import {
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore'
import {
  ADMIN_UID,
  GROUP_ADMIN_UID,
  GROUP_ID,
  GROUP_INVITE,
  GROUP_SCOPE,
  OTHER_GROUP_ADMIN_UID,
  OTHER_GROUP_ID,
  OTHER_GROUP_INVITE,
  SEASON_ID,
  addGroupMember,
  commitTap,
  createTestEnvironment,
  dbOf,
  seedBasics,
  useScope,
} from './helpers'

let env: RulesTestEnvironment

beforeAll(async () => {
  env = await createTestEnvironment()
})

beforeEach(async () => {
  await env.clearFirestore()
  await seedBasics(env)
})

afterAll(async () => {
  await env.cleanup()
})

const as = (uid: string) => dbOf(env.authenticatedContext(uid))
const anonymous = () => dbOf(env.unauthenticatedContext())
const join = (uid: string, fields: Record<string, unknown>, onBehalfOf = uid) =>
  setDoc(doc(as(uid), 'members', onBehalfOf), fields)

describe('joining a group', () => {
  test("anyone with a group's invite code can join that group", async () => {
    await assertSucceeds(join('alice', { groupId: GROUP_ID, personId: 'nikos', inviteCode: GROUP_INVITE }))
  })

  test("an invite code only opens its own group", async () => {
    await assertFails(join('alice', { groupId: OTHER_GROUP_ID, personId: 'nikos', inviteCode: GROUP_INVITE }))
    await assertFails(join('alice', { groupId: GROUP_ID, personId: 'nikos', inviteCode: 'guess' }))
    await assertFails(join('alice', { groupId: GROUP_ID, personId: 'nikos' }))
  })

  test("the test season's old invite (no group) can't open a group", async () => {
    await assertFails(join('alice', { groupId: GROUP_ID, personId: 'nikos', inviteCode: 'test-invite' }))
  })

  test('you can only join for your own login, and only signed in', async () => {
    await assertFails(join('alice', { groupId: GROUP_ID, personId: 'nikos', inviteCode: GROUP_INVITE }, 'bob'))
    await assertFails(
      setDoc(doc(anonymous(), 'members', 'alice'), { groupId: GROUP_ID, personId: 'nikos', inviteCode: GROUP_INVITE }),
    )
  })

  test('names must be Latin letters, lower case, single spaces', async () => {
    for (const personId of ['νίκος', 'Nikos', 'nikos  p', ' nikos', 'nikos1', 'a'.repeat(25)]) {
      await assertFails(join('alice', { groupId: GROUP_ID, personId, inviteCode: GROUP_INVITE }))
    }
    await assertSucceeds(join('alice', { groupId: GROUP_ID, personId: 'nikos p', inviteCode: GROUP_INVITE }))
  })

  test("a group's reserved name (its admin) can't be claimed, but only in that group", async () => {
    await assertFails(join('alice', { groupId: GROUP_ID, personId: 'billis', inviteCode: GROUP_INVITE }))
    // Another group's admin name is an ordinary name here.
    await assertSucceeds(join('alice', { groupId: GROUP_ID, personId: 'triantafyllos', inviteCode: GROUP_INVITE }))
  })

  test('the admin can join their own group under their reserved name', async () => {
    await assertSucceeds(
      join(GROUP_ADMIN_UID, { groupId: GROUP_ID, personId: 'billis', inviteCode: GROUP_INVITE }),
    )
    // …but not under the other group's reserved name.
    await assertFails(
      join(GROUP_ADMIN_UID, { groupId: OTHER_GROUP_ID, personId: 'triantafyllos', inviteCode: OTHER_GROUP_INVITE }),
    )
  })

  test('before joining, the admin can read their group and nobody else can', async () => {
    // How the log-in page checks a Google sign-in after a reinstall.
    await assertSucceeds(getDoc(doc(as(GROUP_ADMIN_UID), 'groups', GROUP_ID)))
    await assertFails(getDoc(doc(as('alice'), 'groups', GROUP_ID)))
    await assertFails(getDoc(doc(as(OTHER_GROUP_ADMIN_UID), 'groups', GROUP_ID)))
  })

  test('extra fields are rejected', async () => {
    await assertFails(
      join('alice', { groupId: GROUP_ID, personId: 'nikos', inviteCode: GROUP_INVITE, admin: true }),
    )
  })

  test('one group per phone: the group and name never change, only the push token', async () => {
    await addGroupMember(env, 'alice', 'nikos')
    const member = doc(as('alice'), 'members', 'alice')
    await assertSucceeds(updateDoc(member, { fcmToken: 'token-123' }))
    await assertFails(updateDoc(member, { groupId: OTHER_GROUP_ID }))
    await assertFails(updateDoc(member, { personId: 'maria' }))
    await assertFails(
      setDoc(member, { groupId: OTHER_GROUP_ID, personId: 'nikos', inviteCode: OTHER_GROUP_INVITE }),
    )
  })

  test('after joining, you can create your own person in your group once', async () => {
    await env.withSecurityRulesDisabled(async (context) => {
      await setDoc(doc(dbOf(context), 'members', 'alice'), {
        groupId: GROUP_ID,
        personId: 'nikos',
        inviteCode: GROUP_INVITE,
      })
    })
    const people = collection(as('alice'), 'groups', GROUP_ID, 'people')
    const otherPeople = collection(as('alice'), 'groups', OTHER_GROUP_ID, 'people')

    await assertFails(setDoc(doc(people, 'maria'), { displayName: 'Maria', joinedAt: serverTimestamp() }))
    await assertFails(setDoc(doc(otherPeople, 'nikos'), { displayName: 'Nikos', joinedAt: serverTimestamp() }))
    await assertFails(
      setDoc(doc(people, 'nikos'), { displayName: 'Nikos', joinedAt: serverTimestamp(), reserved: true }),
    )
    await assertSucceeds(setDoc(doc(people, 'nikos'), { displayName: 'Nikos', joinedAt: serverTimestamp() }))
    await assertFails(setDoc(doc(people, 'nikos'), { displayName: 'NIKOS', joinedAt: serverTimestamp() }))
  })

  test('nobody creates or changes groups from the app', async () => {
    await assertFails(setDoc(doc(as('alice'), 'groups', 'mine'), { name: 'mine', adminUid: 'alice' }))
    await assertFails(updateDoc(doc(as(GROUP_ADMIN_UID), 'groups', GROUP_ID), { adminUid: 'alice' }))
  })
})

describe('groups never see each other', () => {
  beforeEach(async () => {
    await addGroupMember(env, 'alice', 'nikos')
    await addGroupMember(env, 'olga', 'olga', OTHER_GROUP_ID)
  })

  test('members read their own group, its people and seasons, and nothing of the other group', async () => {
    const db = as('alice')
    await assertSucceeds(getDoc(doc(db, 'groups', GROUP_ID)))
    await assertSucceeds(getDocs(collection(db, 'groups', GROUP_ID, 'people')))
    await assertSucceeds(getDocs(collection(db, 'groups', GROUP_ID, 'seasons')))

    await assertFails(getDoc(doc(db, 'groups', OTHER_GROUP_ID)))
    await assertFails(getDocs(collection(db, 'groups', OTHER_GROUP_ID, 'people')))
    await assertFails(getDocs(collection(db, 'groups', OTHER_GROUP_ID, 'seasons')))
    await assertFails(getDocs(collection(db, 'groups')))
  })

  test("you can't tap into another group's season", async () => {
    useScope(GROUP_SCOPE)
    await assertFails(commitTap(as('olga'), { uid: 'olga', personId: 'olga' }))
    await assertSucceeds(commitTap(as('alice'), { uid: 'alice', personId: 'nikos' }))
  })

  test('a group member never sees the test season', async () => {
    const db = as('alice')
    await assertFails(getDocs(collection(db, 'seasons')))
    await assertFails(getDoc(doc(db, 'seasons', SEASON_ID)))
    await assertFails(getDocs(collection(db, 'people')))
  })

  test('strangers see no group at all', async () => {
    await assertFails(getDoc(doc(as('stranger'), 'groups', GROUP_ID)))
    await assertFails(getDocs(collection(as('stranger'), 'groups', GROUP_ID, 'seasons')))
  })
})

describe('one admin per group', () => {
  beforeEach(async () => {
    await addGroupMember(env, 'alice', 'nikos')
    await addGroupMember(env, 'olga', 'olga', OTHER_GROUP_ID)
  })

  test("the admin sees who has joined their group, and only their group", async () => {
    const mine = query(collection(as(GROUP_ADMIN_UID), 'members'), where('groupId', '==', GROUP_ID))
    const theirs = query(collection(as(GROUP_ADMIN_UID), 'members'), where('groupId', '==', OTHER_GROUP_ID))
    await assertSucceeds(getDocs(mine))
    await assertFails(getDocs(theirs))
    await assertFails(getDocs(collection(as(GROUP_ADMIN_UID), 'members')))
    await assertFails(getDoc(doc(as(GROUP_ADMIN_UID), 'members', 'olga')))
  })

  test("members can read their own member record but not anyone else's", async () => {
    await assertSucceeds(getDoc(doc(as('alice'), 'members', 'alice')))
    await assertFails(getDoc(doc(as('alice'), 'members', 'olga')))
    const mine = query(collection(as('alice'), 'members'), where('groupId', '==', GROUP_ID))
    await assertFails(getDocs(mine))
  })

  test("only the group's admin can read its invite code (the Invite link card)", async () => {
    await assertSucceeds(getDoc(doc(as(GROUP_ADMIN_UID), 'groups', GROUP_ID, 'private', 'invite')))
    await assertFails(getDoc(doc(as('alice'), 'groups', GROUP_ID, 'private', 'invite')))
    await assertFails(getDoc(doc(as(OTHER_GROUP_ADMIN_UID), 'groups', GROUP_ID, 'private', 'invite')))
  })

  test("another group's admin can't Reveal or read our tap log", async () => {
    await assertFails(
      updateDoc(doc(as(OTHER_GROUP_ADMIN_UID), 'groups', GROUP_ID, 'seasons', SEASON_ID), { status: 'closed' }),
    )
    await assertFails(getDocs(collection(as(OTHER_GROUP_ADMIN_UID), 'groups', GROUP_ID, 'seasons', SEASON_ID, 'taps')))
  })

  test("the test season's admin is no admin of a group (unless the group says so)", async () => {
    await assertFails(updateDoc(doc(as(ADMIN_UID), 'groups', GROUP_ID, 'seasons', SEASON_ID), { status: 'closed' }))
    await assertFails(getDocs(collection(as(ADMIN_UID), 'groups', GROUP_ID, 'seasons', SEASON_ID, 'taps')))
  })

  test("a group's admin is no admin of the test season", async () => {
    await assertFails(updateDoc(doc(as(GROUP_ADMIN_UID), 'seasons', SEASON_ID), { status: 'closed' }))
    await assertFails(getDocs(collection(as(GROUP_ADMIN_UID), 'devices')))
  })
})
