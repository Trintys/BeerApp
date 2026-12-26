// An in-memory backend for building and trying screens without Firebase
// (`npm run dev:fake`). Nothing is saved; a reload starts over.
// A season is running now, and "friends" tap every few seconds so the live
// total moves.

import { AdminNameError } from '../lib/adminSignIn'
import { athensDay } from '../lib/days'
import { buildRecap, type RecapSnapshot } from '../lib/recap'
import { athensMidnight, calendarYearSeason, findCurrentSeason } from '../lib/seasons'
import { tidyName, toPersonId } from '../lib/names'
import type { AdminView, Backend, DayCounts, Person, PushStatus, Season, Session } from './types'

const FRIEND_TAP_INTERVAL_MS = 7_000
/** The fake has one group; joining as "billis" makes you its admin, so admin mode can be tried. */
const FAKE_GROUP_ID = 'fake-group'
const FAKE_ADMIN_PERSON_ID = 'billis'
const DAY_MS = 24 * 60 * 60 * 1000

export function createFakeBackend(): Backend {
  const today = new Date()
  const runningSeason: Season = {
    id: 'fake-now',
    status: 'open',
    startsAt: athensMidnight(today.getFullYear(), today.getMonth() + 1, today.getDate()),
    endsAt: athensMidnight(today.getFullYear(), today.getMonth() + 1, today.getDate()) + 57 * DAY_MS,
    total: 1284,
  }
  const nextYear = calendarYearSeason(today.getFullYear() + 1)
  // A season that ended yesterday and waits for Reveal, so the "recap coming
  // soon" note and admin mode's Reveal can be tried.
  const endedSeason: Season = {
    id: 'fake-last',
    status: 'open',
    startsAt: runningSeason.startsAt - 30 * DAY_MS,
    endsAt: runningSeason.startsAt - 1,
    total: 214,
  }

  let session: Session = { state: 'guest' }
  // Open the app with ?push=on, blocked or unsupported to try the other states.
  let fakePush = (new URLSearchParams(location.search).get('push') ?? 'ask') as PushStatus
  let people: Person[] = [
    { id: 'billis', displayName: 'Billis' },
    { id: 'nikos', displayName: 'Nikos' },
    { id: 'maria', displayName: 'Maria' },
    { id: 'kostas', displayName: 'Kostas' },
    { id: 'eleni', displayName: 'Eleni' },
    { id: 'pavlos', displayName: 'Pavlos' },
  ]
  // A whole year that's already revealed, so the recap and the dot on 👤 can be
  // tried straight away. Eleni never tapped and Pavlos tapped once (the 0 and
  // 1 beer versions of the recap).
  const lastYear = calendarYearSeason(today.getFullYear() - 1)
  const recaps = new Map<string, RecapSnapshot>([[lastYear.id, fakeRecap(lastYear, people)]])
  const revealedSeason: Season = { ...lastYear, status: 'revealed', total: recaps.get(lastYear.id)!.total }
  let seasons: Season[] = [revealedSeason, endedSeason, runningSeason, { ...nextYear, status: 'open', total: 0 }]

  // Today's counts per "seasonId/dayId".
  const days = new Map<string, DayCounts>([
    [`${runningSeason.id}/${athensDay(Date.now()).id}`, { nikos: 2, maria: 1 }],
  ])
  const dayKey = (seasonId: string, dayId: string) => `${seasonId}/${dayId}`

  const listeners = {
    session: new Set<(value: Session) => void>(),
    seasons: new Set<(value: Season[]) => void>(),
    people: new Set<(value: Person[]) => void>(),
    days: new Set<() => void>(),
  }
  const emit = () => {
    listeners.session.forEach((listener) => listener(session))
    listeners.seasons.forEach((listener) => listener(seasons))
    listeners.people.forEach((listener) => listener(people))
    listeners.days.forEach((listener) => listener())
  }
  // Open the app with ?reinstall to try the admin's way back in: joining as
  // Billis then offers Google, and ?google=wrong or fail tries its other states.
  const params = new URLSearchParams(location.search)
  let adminLockedOut = params.has('reinstall')

  const addOne = (seasonId: string, personId: string, tappedAt: number) => {
    seasons = seasons.map((season) => (season.id === seasonId ? { ...season, total: season.total + 1 } : season))
    const key = dayKey(seasonId, athensDay(tappedAt).id)
    const counts = days.get(key) ?? {}
    days.set(key, { ...counts, [personId]: (counts[personId] ?? 0) + 1 })
    emit()
  }

  setInterval(() => {
    const now = Date.now()
    const current = findCurrentSeason(seasons, now)
    const friends = people.filter((person) => person.id !== 'billis')
    const friend = friends[Math.floor(Math.random() * friends.length)]
    if (current && friend) addOne(current.id, friend.id, now)
  }, FRIEND_TAP_INTERVAL_MS)

  function watch<T>(set: Set<(value: T) => void>, current: () => T, onChange: (value: T) => void) {
    set.add(onChange)
    onChange(current())
    return () => void set.delete(onChange)
  }

  return {
    watchSession: (onChange) => watch(listeners.session, () => session, onChange),
    watchSeasons: (_groupId, onChange) => watch(listeners.seasons, () => seasons, onChange),
    watchPeople: (_groupId, onChange) => watch(listeners.people, () => people, onChange),

    watchDay(_groupId, seasonId, dayId, onChange) {
      const send = () => onChange(days.get(dayKey(seasonId, dayId)) ?? {})
      listeners.days.add(send)
      send()
      return () => void listeners.days.delete(send)
    },

    async syncClock() {
      // Fake data uses the computer's clock as it is.
    },

    async signInWithGoogle() {
      if (session.state === 'member') session = { ...session, google: true }
      emit()
    },

    async switchGoogleAccount() {
      // The fake has only one "Google account"; signing in again is the same.
      await this.signInWithGoogle()
    },

    watchAdmin(_groupId, onChange) {
      const send = () => {
        const isAdmin = session.state === 'member' && session.google && session.admin
        const view: AdminView = isAdmin
          ? {
              state: 'admin',
              // Billis and Nikos have push on, to try "Message your group" with and without tokens.
              devices: people.map((person, i) => ({
                uid: `fake-${i}`,
                personId: person.id,
                fcmToken: i < 2 ? `fake-token-${i}` : null,
              })),
              inviteCode: 'fake-invite',
            }
          : { state: 'not-admin' }
        onChange(view)
      }
      listeners.days.add(send)
      send()
      return () => void listeners.days.delete(send)
    },

    canSendMessages: true,

    async sendGroupMessage(_groupId, text) {
      // "fail" tries the error message.
      if (text.trim() === 'fail') return { ok: false, reason: 'refused' }
      return {
        ok: true,
        reached: Math.min(people.length, 2),
        missed: people.slice(2).map((person) => ({ personId: person.id, reason: 'off' })),
      }
    },

    async reveal(_groupId, seasonId) {
      const season = seasons.find((s) => s.id === seasonId)
      if (season) recaps.set(seasonId, fakeRecap(season, people))
      seasons = seasons.map((s) =>
        s.id === seasonId
          ? {
              ...s,
              status: 'revealed',
              total: recaps.get(seasonId)!.total,
              // Like the real Reveal: a season that's still running ends now.
              endsAt: s.startsAt <= Date.now() && Date.now() < s.endsAt ? Date.now() : s.endsAt,
            }
          : s,
      )
      emit()
    },

    async loadRecap(_groupId, seasonId) {
      const recap = recaps.get(seasonId)
      if (!recap) throw new Error(`No recap saved for ${seasonId} yet.`)
      return recap
    },

    // The fake pretends notifications can be turned on, so the prompt can be tried.
    async pushStatus() {
      return fakePush
    },

    async enablePush() {
      if (fakePush !== 'blocked') fakePush = 'on'
      return fakePush
    },

    async refreshPush() {},

    async signInAsAdmin(name, inviteCode) {
      if (params.get('google') === 'fail') throw new Error('Google sign-in failed.')
      if (params.get('google') === 'wrong') return 'not-admin'
      adminLockedOut = false
      await this.join(name, inviteCode)
      return 'in'
    },

    async join(name, inviteCode) {
      // Any code joins the fake group, except "wrong", to try the refused-code message.
      if (inviteCode === 'wrong') throw new Error('Not a valid invite code.')
      const personId = toPersonId(name)
      if (adminLockedOut && personId === FAKE_ADMIN_PERSON_ID) throw new AdminNameError()
      if (!people.some((person) => person.id === personId)) {
        people = [...people, { id: personId, displayName: tidyName(name) }]
      }
      session = {
        state: 'member',
        uid: 'fake-uid',
        groupId: FAKE_GROUP_ID,
        groupName: 'KARTHSH GANG',
        personId,
        admin: personId === FAKE_ADMIN_PERSON_ID,
        google: false,
      }
      emit()
    },

    tap(member, seasonId, tappedAt) {
      addOne(seasonId, member.personId, tappedAt)
    },
  }
}

/**
 * A made-up recap: beers on random nights across the season, mostly in the
 * evening, with one huge night and a few small-hours beers.
 */
function fakeRecap(season: { startsAt: number; endsAt: number }, people: Person[]): RecapSnapshot {
  let seed = 42
  const random = () => {
    seed = (seed * 16807) % 2147483647
    return seed / 2147483647
  }
  const HOUR = 60 * 60 * 1000
  const drinkers = people.filter((person) => person.id !== 'eleni' && person.id !== 'pavlos')
  const days = Math.floor((season.endsAt - season.startsAt) / DAY_MS)
  const taps: { personId: string; tappedAt: number }[] = []
  for (let day = 0; day < days; day++) {
    if (random() > 0.35) continue
    const big = day === Math.floor(days / 2)
    for (const person of drinkers) {
      if (!big && random() > 0.6) continue
      const beers = big ? 6 + Math.floor(random() * 8) : 1 + Math.floor(random() * 4)
      for (let i = 0; i < beers; i++) {
        // 19:00 to 05:00, as minutes from 19:00.
        const offset = (19 + random() * 10) * HOUR
        taps.push({ personId: person.id, tappedAt: Math.min(season.endsAt - 1, season.startsAt + day * DAY_MS + offset) })
      }
    }
  }
  const pavlos = people.find((person) => person.id === 'pavlos')
  if (pavlos) taps.push({ personId: pavlos.id, tappedAt: season.startsAt + 40 * DAY_MS + 21 * HOUR })
  return buildRecap(
    taps.filter((tap) => tap.tappedAt < season.endsAt),
    people,
  )
}
