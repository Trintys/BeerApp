// An in-memory backend for building and trying screens without Firebase
// (`npm run dev:fake`). Nothing is saved; a reload starts over.
// A season is running now, and "friends" tap every few seconds so the live
// total moves.

import { athensDay } from '../lib/days'
import { athensMidnight, calendarYearSeason, findCurrentSeason } from '../lib/seasons'
import { tidyName, toPersonId } from '../lib/names'
import type { AdminView, Backend, DayCounts, Person, Season, Session } from './types'
import { ADMIN_PERSON_ID } from '../lib/names'

const FRIEND_TAP_INTERVAL_MS = 7_000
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
  let seasons: Season[] = [endedSeason, runningSeason, { ...nextYear, status: 'open', total: 0 }]
  let people: Person[] = [
    { id: 'billis', displayName: 'Billis' },
    { id: 'nikos', displayName: 'Nikos' },
    { id: 'maria', displayName: 'Maria' },
  ]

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
    watchSeasons: (onChange) => watch(listeners.seasons, () => seasons, onChange),
    watchPeople: (onChange) => watch(listeners.people, () => people, onChange),

    watchDay(seasonId, dayId, onChange) {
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

    watchAdmin(onChange) {
      const send = () => {
        const isAdmin = session.state === 'member' && session.google && session.personId === ADMIN_PERSON_ID
        const view: AdminView = isAdmin
          ? { state: 'admin', devices: people.map((person, i) => ({ uid: `fake-${i}`, personId: person.id })) }
          : { state: 'not-admin' }
        onChange(view)
      }
      listeners.days.add(send)
      send()
      return () => void listeners.days.delete(send)
    },

    async reveal(seasonId) {
      seasons = seasons.map((season) => (season.id === seasonId ? { ...season, status: 'revealed' } : season))
      emit()
    },

    async join(name) {
      const personId = toPersonId(name)
      if (!people.some((person) => person.id === personId)) {
        people = [...people, { id: personId, displayName: tidyName(name) }]
      }
      session = { state: 'member', uid: 'fake-uid', personId, google: false }
      emit()
    },

    tap(member, seasonId, tappedAt) {
      addOne(seasonId, member.personId, tappedAt)
    },
  }
}
