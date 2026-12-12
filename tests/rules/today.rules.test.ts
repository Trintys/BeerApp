// Security-rule tests for Today (README "Today"): the day records with each
// day's beers per person. Run with `npm run test:rules`.

import { afterAll, beforeAll, beforeEach, describe, expect, test } from 'vitest'
import { assertFails, assertSucceeds, type RulesTestEnvironment } from '@firebase/rules-unit-testing'
import { doc, getDoc, increment, setDoc, Timestamp } from 'firebase/firestore'
import { athensDay } from '../../src/lib/days'
import {
  SCOPES,
  addMember,
  commitTap,
  createTestEnvironment,
  dayRecord,
  dbOf,
  seedBasics,
  setDay,
  scopeAdminUid,
  seasonPath,
  setSeason,
  useScope,
  type DayInfo,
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
const today = (): DayInfo => athensDay(Date.now())
const yesterday = (): DayInfo => athensDay(today().startsAt - 1)
const dayRef = (uid: string, day: DayInfo) => doc(as(uid), seasonPath(), 'days', day.id)

async function readDayCounts(day: DayInfo) {
  let counts: Record<string, number> | undefined
  await env.withSecurityRulesDisabled(async (context) => {
    counts = (await getDoc(doc(dbOf(context), seasonPath(), 'days', day.id))).get('counts')
  })
  return counts
}

describe.each(SCOPES)('$name', (scope) => {
  beforeEach(async () => {
    useScope(scope)
    // A season that started well before yesterday, so yesterday's taps fit in it.
    await setSeason(env, { startsAt: Timestamp.fromMillis(Date.now() - 5 * 24 * 3600_000) })
    await addMember(env, 'nikos-phone', 'nikos')
    await addMember(env, 'maria-phone', 'maria')
  })

  describe('today: adding to the day record', () => {
    test("a tap creates the day's record on the first beer of the day", async () => {
      await assertSucceeds(commitTap(as('nikos-phone'), { uid: 'nikos-phone', personId: 'nikos', day: today() }))
      expect(await readDayCounts(today())).toEqual({ nikos: 1 })
    })

    test('later taps add one to your own count, next to other people', async () => {
      const db = as('nikos-phone')
      await assertSucceeds(commitTap(db, { uid: 'nikos-phone', personId: 'nikos', day: today() }))
      await assertSucceeds(commitTap(db, { uid: 'nikos-phone', personId: 'nikos', day: today() }))
      await assertSucceeds(
        commitTap(as('maria-phone'), { uid: 'maria-phone', personId: 'maria', day: today() }),
      )
      expect(await readDayCounts(today())).toEqual({ nikos: 2, maria: 1 })
    })

    test("an offline tap from before midnight still counts on its own day after midnight", async () => {
      const lateLastNight = Timestamp.fromMillis(today().startsAt - 60_000)
      await assertSucceeds(
        commitTap(as('nikos-phone'), {
          uid: 'nikos-phone',
          personId: 'nikos',
          tappedAt: lateLastNight,
          day: yesterday(),
        }),
      )
      expect(await readDayCounts(yesterday())).toEqual({ nikos: 1 })
    })

    test('a day count can not go up without a tap in the same batch', async () => {
      await assertFails(commitTap(as('nikos-phone'), { uid: 'nikos-phone', personId: 'nikos', day: today(), only: 'day' }))
      await setDay(env, today(), { nikos: 3 })
      await assertFails(
        setDoc(dayRef('nikos-phone', today()), { counts: { nikos: increment(1) } }, { merge: true }),
      )
    })

    test("you can't add to someone else's count", async () => {
      await assertFails(
        commitTap(as('nikos-phone'), { uid: 'nikos-phone', personId: 'nikos', day: today(), dayPersonId: 'maria' }),
      )
      await setDay(env, today(), { maria: 1 })
      await assertFails(
        commitTap(as('nikos-phone'), { uid: 'nikos-phone', personId: 'nikos', day: today(), dayPersonId: 'maria' }),
      )
    })

    test('a day count goes up by exactly one per tap', async () => {
      await assertFails(commitTap(as('nikos-phone'), { uid: 'nikos-phone', personId: 'nikos', day: today(), dayStep: 2 }))
      await setDay(env, today(), { nikos: 1 })
      await assertFails(commitTap(as('nikos-phone'), { uid: 'nikos-phone', personId: 'nikos', day: today(), dayStep: 5 }))
    })

    test("a tap only counts on the day its tap time falls in", async () => {
      const lateLastNight = Timestamp.fromMillis(today().startsAt - 60_000)
      await assertFails(
        commitTap(as('nikos-phone'), { uid: 'nikos-phone', personId: 'nikos', tappedAt: lateLastNight, day: today() }),
      )
    })

    test("a day's start and end must match its date, so it can't be stretched to stay readable", async () => {
      const stretched = { ...today(), endsAt: today().endsAt + 7 * 24 * 3600_000 }
      await assertFails(commitTap(as('nikos-phone'), { uid: 'nikos-phone', personId: 'nikos', day: stretched }))
      const shifted = { ...today(), startsAt: today().startsAt - 3600_000 * 5 }
      await assertFails(commitTap(as('nikos-phone'), { uid: 'nikos-phone', personId: 'nikos', day: shifted }))
    })

    test('the start and end of an existing day record can not be changed', async () => {
      await setDay(env, today(), { nikos: 1 })
      await assertFails(
        setDoc(dayRef('nikos-phone', today()), { endsAt: Timestamp.fromMillis(today().endsAt + 3600_000) }, { merge: true }),
      )
    })

    test('someone who has not joined can not write a day record', async () => {
      await assertFails(
        setDoc(dayRef('stranger', today()), dayRecord(today(), { stranger: 1 })),
      )
    })
  })

  describe('today: reading', () => {
    test("members can read today's record", async () => {
      await setDay(env, today(), { nikos: 2 })
      await assertSucceeds(getDoc(dayRef('maria-phone', today())))
    })

    test('members can ask for today before anyone has had a beer (no record yet)', async () => {
      await assertSucceeds(getDoc(dayRef('maria-phone', today())))
    })

    test("members can't read a past day: personal counts stay hidden until the recap", async () => {
      await setDay(env, yesterday(), { nikos: 7 })
      await assertFails(getDoc(dayRef('maria-phone', yesterday())))
    })

    test('the admin can read past days', async () => {
      await setDay(env, yesterday(), { nikos: 7 })
      await assertSucceeds(getDoc(doc(dbOf(env.authenticatedContext(scopeAdminUid())), seasonPath(), 'days', yesterday().id)))
    })

    test("someone who hasn't joined can't read today", async () => {
      await setDay(env, today(), { nikos: 2 })
      await assertFails(getDoc(dayRef('stranger', today())))
    })
  })
})
