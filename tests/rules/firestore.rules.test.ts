// Security-rule tests: what clients can and can't do.
// Run with `npm run test:rules` (starts the Firestore Emulator for you).

import { afterAll, beforeAll, beforeEach, describe, test } from 'vitest'
import {
  assertFails,
  assertSucceeds,
  type RulesTestEnvironment,
} from '@firebase/rules-unit-testing'
import {
  collection,
  doc,
  getDoc,
  getDocs,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  writeBatch,
} from 'firebase/firestore'
import {
  ADMIN_UID,
  INVITE_CODE,
  SCOPES,
  SEASON_ID,
  addMember,
  commitTap,
  createTestEnvironment,
  dbOf,
  seasonEnd,
  seasonStart,
  scopeAdminUid,
  seasonPath,
  seedBasics,
  setSeason,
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

describe('test season: joining (before groups)', () => {
  test('anyone with a valid invite code can create their own device', async () => {
    await assertSucceeds(
      setDoc(doc(as('alice'), 'devices', 'alice'), { personId: 'nikos', inviteCode: INVITE_CODE }),
    )
  })

  test('a wrong or missing invite code is rejected', async () => {
    await assertFails(
      setDoc(doc(as('alice'), 'devices', 'alice'), { personId: 'nikos', inviteCode: 'guess' }),
    )
    await assertFails(setDoc(doc(as('alice'), 'devices', 'alice'), { personId: 'nikos' }))
  })

  test('you cannot create a device for someone else', async () => {
    await assertFails(
      setDoc(doc(as('alice'), 'devices', 'bob'), { personId: 'nikos', inviteCode: INVITE_CODE }),
    )
  })

  test('signed-out visitors cannot join', async () => {
    await assertFails(
      setDoc(doc(anonymous(), 'devices', 'alice'), { personId: 'nikos', inviteCode: INVITE_CODE }),
    )
  })

  test('names must be Latin letters, lower case, single spaces', async () => {
    for (const personId of ['νίκος', 'Nikos', 'nikos  p', ' nikos', 'nikos1', 'a'.repeat(25)]) {
      await assertFails(
        setDoc(doc(as('alice'), 'devices', 'alice'), { personId, inviteCode: INVITE_CODE }),
      )
    }
    await assertSucceeds(
      setDoc(doc(as('alice'), 'devices', 'alice'), { personId: 'nikos p', inviteCode: INVITE_CODE }),
    )
  })

  test("the admin's reserved name cannot be claimed", async () => {
    await assertFails(
      setDoc(doc(as('alice'), 'devices', 'alice'), { personId: 'billis', inviteCode: INVITE_CODE }),
    )
  })

  test('the admin can join as himself without an invite', async () => {
    await assertSucceeds(setDoc(doc(as(ADMIN_UID), 'devices', ADMIN_UID), { personId: 'billis' }))
  })

  test('extra fields on a device are rejected', async () => {
    await assertFails(
      setDoc(doc(as('alice'), 'devices', 'alice'), {
        personId: 'nikos',
        inviteCode: INVITE_CODE,
        isAdmin: true,
      }),
    )
  })

  test('after joining, you can create your own person once', async () => {
    await env.withSecurityRulesDisabled(async (context) => {
      await setDoc(doc(dbOf(context), 'devices', 'alice'), {
        personId: 'nikos',
        inviteCode: INVITE_CODE,
      })
    })
    const people = collection(as('alice'), 'people')

    await assertFails(setDoc(doc(people, 'maria'), { displayName: 'Maria', joinedAt: serverTimestamp() }))
    await assertFails(setDoc(doc(people, 'nikos'), { displayName: 'Petros', joinedAt: serverTimestamp() }))
    await assertFails(
      setDoc(doc(people, 'nikos'), { displayName: 'Nikos', joinedAt: serverTimestamp(), reserved: true }),
    )
    await assertSucceeds(setDoc(doc(people, 'nikos'), { displayName: 'Nikos', joinedAt: serverTimestamp() }))
    // Once it exists it can't be changed.
    await assertFails(setDoc(doc(people, 'nikos'), { displayName: 'NIKOS', joinedAt: serverTimestamp() }))
  })

  test('you can only change the push token on your device', async () => {
    await addMember(env, 'alice', 'nikos')
    const device = doc(as('alice'), 'devices', 'alice')
    await assertSucceeds(updateDoc(device, { fcmToken: 'token-123' }))
    await assertFails(updateDoc(device, { personId: 'maria' }))
  })

  test('only members can see who has joined', async () => {
    await addMember(env, 'alice', 'nikos')
    await assertSucceeds(getDocs(collection(as('alice'), 'people')))
    await assertFails(getDocs(collection(as('stranger'), 'people')))
  })

  test('an invite code can be looked up by someone who has it, never listed', async () => {
    await assertSucceeds(getDoc(doc(as('alice'), 'invites', INVITE_CODE)))
    await assertFails(getDoc(doc(anonymous(), 'invites', INVITE_CODE)))
    await assertFails(getDocs(collection(as('alice'), 'invites')))
    await assertFails(getDocs(collection(as(ADMIN_UID), 'invites')))
    await assertFails(setDoc(doc(as('alice'), 'invites', 'mine'), { groupId: 'friends' }))
  })
})

describe.each(SCOPES)('$name', (scope) => {
  beforeEach(() => {
    useScope(scope)
  })

  describe('tapping', () => {
    beforeEach(async () => {
      await addMember(env, 'alice', 'nikos')
    })

    test('a member can add one beer', async () => {
      await assertSucceeds(commitTap(as('alice'), { uid: 'alice', personId: 'nikos' }))
    })

    test('the total can only go up by exactly one', async () => {
      await assertFails(commitTap(as('alice'), { uid: 'alice', personId: 'nikos', totalStep: 2 }))
      await assertFails(commitTap(as('alice'), { uid: 'alice', personId: 'nikos', totalStep: -1 }))
    })

    test('the tap and the +1 only work together', async () => {
      await assertFails(commitTap(as('alice'), { uid: 'alice', personId: 'nikos', only: 'tap' }))
      await assertFails(commitTap(as('alice'), { uid: 'alice', personId: 'nikos', only: 'season' }))
    })

    test('you can only tap as yourself', async () => {
      await assertFails(commitTap(as('alice'), { uid: 'alice', personId: 'maria' }))
      await assertFails(commitTap(as('alice'), { uid: 'bob', personId: 'nikos' }))
    })

    test('non-members cannot tap', async () => {
      await assertFails(commitTap(as('stranger'), { uid: 'stranger', personId: 'nikos' }))
    })

    test('tap times in the future are rejected (beyond 5 minutes of clock drift)', async () => {
      const inTenMinutes = Timestamp.fromMillis(Date.now() + 10 * 60 * 1000)
      const inOneMinute = Timestamp.fromMillis(Date.now() + 60 * 1000)
      await assertFails(commitTap(as('alice'), { uid: 'alice', personId: 'nikos', tappedAt: inTenMinutes }))
      await assertSucceeds(commitTap(as('alice'), { uid: 'alice', personId: 'nikos', tappedAt: inOneMinute }))
    })

    test("tap times must fall inside the season's dates (end is exclusive)", async () => {
      const before = Timestamp.fromMillis(seasonStart.toMillis() - 1)
      await assertFails(commitTap(as('alice'), { uid: 'alice', personId: 'nikos', tappedAt: before }))

      // Move the season into the past so its end is before "now".
      const hour = 60 * 60 * 1000
      const endsAt = Date.now() - hour
      await setSeason(env, {
        startsAt: Timestamp.fromMillis(endsAt - hour),
        endsAt: Timestamp.fromMillis(endsAt),
      })
      const atEnd = Timestamp.fromMillis(endsAt)
      const justBeforeEnd = Timestamp.fromMillis(endsAt - 1)
      await assertFails(commitTap(as('alice'), { uid: 'alice', personId: 'nikos', tappedAt: atEnd }))
      await assertSucceeds(commitTap(as('alice'), { uid: 'alice', personId: 'nikos', tappedAt: justBeforeEnd }))
    })

    test('closed and revealed seasons accept no taps (the hard cutoff)', async () => {
      await setSeason(env, { status: 'closed' })
      await assertFails(commitTap(as('alice'), { uid: 'alice', personId: 'nikos' }))
      await setSeason(env, { status: 'revealed' })
      await assertFails(commitTap(as('alice'), { uid: 'alice', personId: 'nikos' }))
    })

    test('members can read the total but not the tap log', async () => {
      await assertSucceeds(getDoc(doc(as('alice'), seasonPath())))
      await assertFails(getDocs(collection(as('alice'), seasonPath(), 'taps')))
      await assertSucceeds(getDocs(collection(as(scopeAdminUid()), seasonPath(), 'taps')))
    })

    test('nobody but the scripts can create or delete seasons', async () => {
      await assertFails(
        setDoc(doc(as(scopeAdminUid()), seasonPath().replace(SEASON_ID, '2030')), {
          status: 'open',
          startsAt: seasonStart,
          endsAt: seasonEnd,
          total: 0,
        }),
      )
    })
  })

  describe('reveal', () => {
    beforeEach(async () => {
      await addMember(env, 'alice', 'nikos')
    })

    test('only the admin can close a season', async () => {
      await assertFails(updateDoc(doc(as('alice'), seasonPath()), { status: 'closed' }))
      await assertSucceeds(updateDoc(doc(as(scopeAdminUid()), seasonPath()), { status: 'closed' }))
    })

    describe('closing a running season ends it now', () => {
      const seasonRef = (uid: string) => doc(as(uid), seasonPath())

      test('the admin can close and set the end to the server time in one write', async () => {
        await assertSucceeds(
          updateDoc(seasonRef(scopeAdminUid()), { status: 'closed', endsAt: serverTimestamp() }),
        )
        // The end date really moved to now, and no tap is accepted any more.
        await assertFails(commitTap(as('alice'), { uid: 'alice', personId: 'nikos' }))
      })

      test('members cannot change a season, and the admin cannot change only the end date', async () => {
        await assertFails(updateDoc(seasonRef('alice'), { status: 'closed', endsAt: serverTimestamp() }))
        await assertFails(updateDoc(seasonRef('alice'), { endsAt: serverTimestamp() }))
        await assertFails(updateDoc(seasonRef(scopeAdminUid()), { endsAt: serverTimestamp() }))
      })

      test('the end must be exactly the server time (no other date, no extending)', async () => {
        const later = Timestamp.fromMillis(Date.now() + 90 * 24 * 60 * 60 * 1000)
        const earlier = Timestamp.fromMillis(Date.now() - 60 * 60 * 1000)
        await assertFails(updateDoc(seasonRef(scopeAdminUid()), { status: 'closed', endsAt: later }))
        await assertFails(updateDoc(seasonRef(scopeAdminUid()), { status: 'closed', endsAt: earlier }))
        await assertFails(updateDoc(seasonRef(scopeAdminUid()), { status: 'closed', endsAt: Timestamp.now() }))
      })

      test('a season that has not started yet (2027) keeps its dates', async () => {
        const day = 24 * 60 * 60 * 1000
        await setSeason(env, {
          startsAt: Timestamp.fromMillis(Date.now() + 10 * day),
          endsAt: Timestamp.fromMillis(Date.now() + 375 * day),
        })
        await assertFails(updateDoc(seasonRef(scopeAdminUid()), { status: 'closed', endsAt: serverTimestamp() }))
      })

      test('a season that already ended keeps its end date', async () => {
        const day = 24 * 60 * 60 * 1000
        await setSeason(env, {
          startsAt: Timestamp.fromMillis(Date.now() - 30 * day),
          endsAt: Timestamp.fromMillis(Date.now() - 1000),
        })
        await assertFails(updateDoc(seasonRef(scopeAdminUid()), { status: 'closed', endsAt: serverTimestamp() }))
        // Closing it without touching the dates still works, as before.
        await assertSucceeds(updateDoc(seasonRef(scopeAdminUid()), { status: 'closed' }))
      })

      test('the end date cannot move at the closed → revealed step or on a closed season', async () => {
        await setSeason(env, { status: 'closed' })
        const db = as(scopeAdminUid())
        const batch = writeBatch(db)
        batch.set(doc(db, seasonPath(), 'recap', 'final'), { total: 0 })
        batch.update(doc(db, seasonPath()), { status: 'revealed', endsAt: serverTimestamp() })
        await assertFails(batch.commit())
        await assertFails(updateDoc(seasonRef(scopeAdminUid()), { endsAt: serverTimestamp() }))
      })

      test('only the end date and the status can change in that write', async () => {
        await assertFails(
          updateDoc(seasonRef(scopeAdminUid()), { status: 'closed', endsAt: serverTimestamp(), total: 99 }),
        )
      })
    })

    test('steps go in order: open → closed → revealed', async () => {
      await assertFails(updateDoc(doc(as(scopeAdminUid()), seasonPath()), { status: 'revealed' }))
    })

    test('revealing needs the recap in the same batch', async () => {
      await setSeason(env, { status: 'closed' })
      const db = as(scopeAdminUid())
      await assertFails(updateDoc(doc(db, seasonPath()), { status: 'revealed' }))

      const batch = writeBatch(db)
      batch.set(doc(db, seasonPath(), 'recap', 'final'), { total: 0 })
      batch.update(doc(db, seasonPath()), { status: 'revealed' })
      await assertSucceeds(batch.commit())
    })

    test('members can read the recap only once the season is revealed', async () => {
      const recap = doc(as('alice'), seasonPath(), 'recap', 'final')
      await env.withSecurityRulesDisabled(async (context) => {
        await setDoc(doc(dbOf(context), seasonPath(), 'recap', 'final'), { total: 0 })
      })
      await assertFails(getDoc(recap))
      await setSeason(env, { status: 'revealed' })
      await assertSucceeds(getDoc(recap))
    })
  })

  describe('admin, per season', () => {
    beforeEach(async () => {
      await addMember(env, 'alice', 'nikos')
    })

    test('the admin can read the whole tap log (for Reveal); members cannot', async () => {
      await assertSucceeds(getDocs(collection(as(scopeAdminUid()), seasonPath(), 'taps')))
      await assertFails(getDocs(collection(as('alice'), seasonPath(), 'taps')))
    })

    test('the whole Reveal works as the app does it: close, then recap + revealed in one batch', async () => {
      const db = as(scopeAdminUid())
      await assertSucceeds(updateDoc(doc(db, seasonPath()), { status: 'closed' }))
      const batch = writeBatch(db)
      batch.set(doc(db, seasonPath(), 'recap', 'final'), {
        total: 1,
        people: { nikos: 'Nikos' },
        taps: [{ p: 'nikos', t: 1000 }],
        revealedAt: serverTimestamp(),
      })
      batch.update(doc(db, seasonPath()), { status: 'revealed' })
      await assertSucceeds(batch.commit())
      await assertFails(commitTap(as('alice'), { uid: 'alice', personId: 'nikos' }))
    })
  })
})

describe('time sync', () => {
  test('you can write the server time to your own document only', async () => {
    await assertSucceeds(setDoc(doc(as('alice'), 'timeSync', 'alice'), { at: serverTimestamp() }))
    await assertFails(setDoc(doc(as('alice'), 'timeSync', 'alice'), { at: Timestamp.now() }))
    await assertFails(setDoc(doc(as('alice'), 'timeSync', 'bob'), { at: serverTimestamp() }))
  })
})

describe('test season: admin overview', () => {
  beforeEach(async () => {
    await addMember(env, 'alice', 'nikos')
    await addMember(env, 'bob', 'maria')
  })

  test('the admin can see every device (who has joined, on how many phones)', async () => {
    await assertSucceeds(getDocs(collection(as(ADMIN_UID), 'devices')))
  })

  test("members can't list other people's devices", async () => {
    await assertFails(getDocs(collection(as('alice'), 'devices')))
  })
})
