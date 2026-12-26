// React hooks the screens use to read live data from the backend.

import { useCallback, useEffect, useRef, useState } from 'react'
import { correctedNow } from '../lib/clock'
import { athensDay } from '../lib/days'
import { backend } from './backend'
import type { AdminView, DayCounts, Member, Person, PushStatus, Season, Session, Unsubscribe } from './types'

/** Keeps a value in sync with a backend subscription while `enabled`. */
function useSubscription<T>(
  subscribe: (onChange: (value: T) => void) => Unsubscribe,
  enabled: boolean,
): T | null {
  const [value, setValue] = useState<T | null>(null)
  useEffect(() => {
    if (!enabled) return
    return subscribe(setValue)
  }, [subscribe, enabled])
  return enabled ? value : null
}

export function useSession(): Session {
  return useSubscription(backend.watchSession, true) ?? { state: 'loading' }
}

/** A group's seasons, or null while loading. Only available to its members (pass null otherwise). */
export function useSeasons(groupId: string | null): Season[] | null {
  const subscribe = useCallback(
    (onChange: (seasons: Season[]) => void) => backend.watchSeasons(groupId!, onChange),
    [groupId],
  )
  return useSubscription(subscribe, groupId !== null)
}

/** Everyone who has joined a group, or null while loading. Only available to its members (pass null otherwise). */
export function usePeople(groupId: string | null): Person[] | null {
  const subscribe = useCallback(
    (onChange: (people: Person[]) => void) => backend.watchPeople(groupId!, onChange),
    [groupId],
  )
  return useSubscription(subscribe, groupId !== null)
}

/** Corrected time, refreshed every `intervalMs`, so countdowns tick and seasons switch at midnight. */
export function useNow(intervalMs = 1000): number {
  const [now, setNow] = useState(correctedNow)
  useEffect(() => {
    const timer = setInterval(() => setNow(correctedNow()), intervalMs)
    return () => clearInterval(timer)
  }, [intervalMs])
  return now
}

/**
 * Today's beers per person in a season (README "Today"), or null while loading.
 * Switches to the new day by itself at midnight (Athens time, corrected).
 */
export function useToday(groupId: string, seasonId: string | undefined, now: number): DayCounts | null {
  const dayId = athensDay(now).id
  const [today, setToday] = useState<{ key: string; counts: DayCounts } | null>(null)
  useEffect(() => {
    if (!seasonId) return
    const key = `${seasonId}/${dayId}`
    return backend.watchDay(groupId, seasonId, dayId, (counts) => setToday({ key, counts }))
  }, [groupId, seasonId, dayId])
  return today && today.key === `${seasonId}/${dayId}` ? today.counts : null
}

/**
 * Keeps corrected time accurate: measures the clock offset when the app opens,
 * when it comes back online and when it's brought back to the front.
 */
export function useClockSync(enabled: boolean): void {
  useEffect(() => {
    if (!enabled) return
    const sync = () => void backend.syncClock()
    const syncWhenVisible = () => {
      if (document.visibilityState === 'visible') sync()
    }
    sync()
    window.addEventListener('online', sync)
    document.addEventListener('visibilitychange', syncWhenVisible)
    return () => {
      window.removeEventListener('online', sync)
      document.removeEventListener('visibilitychange', syncWhenVisible)
    }
  }, [enabled])
}

/** Admin mode's view (who has joined the group), or loading. Only the group's admin account gets `admin`. */
export function useAdminView(groupId: string, enabled: boolean): AdminView {
  const subscribe = useCallback(
    (onChange: (view: AdminView) => void) => backend.watchAdmin(groupId, onChange),
    [groupId],
  )
  return useSubscription(subscribe, enabled) ?? { state: 'loading' }
}

/**
 * Whether this phone gets "recap ready" notifications (null while checking).
 * Also re-saves the push address when the app opens, in case it changed.
 * Checked again every time the app is brought back to the front, since phones
 * keep it open for days and notifications can be switched on in Settings.
 */
export function usePush(
  member: Member | null,
): [PushStatus | null, (status: PushStatus) => void, () => void] {
  const [status, setStatus] = useState<PushStatus | null>(null)
  const uid = member?.uid
  // What the last check saw, so the push address is saved only when they come on.
  const seen = useRef<PushStatus | null>(null)

  const check = useCallback(() => {
    if (!member) return
    void backend.pushStatus().then((value) => {
      setStatus(value)
      if (value === 'on' && seen.current !== 'on') void backend.refreshPush(member)
      seen.current = value
    })
    // Once per login on this phone, not on every new session object.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [uid])

  useEffect(() => {
    seen.current = null
    check()
    const onVisibility = () => {
      if (document.visibilityState === 'visible') check()
    }
    document.addEventListener('visibilitychange', onVisibility)
    return () => document.removeEventListener('visibilitychange', onVisibility)
  }, [check])

  return [status, setStatus, check]
}

/**
 * × on the reminder banner (and "Not now") hides it until the app is next
 * opened: launched again, or brought back to the front.
 */
export function useHiddenUntilNextOpen(): [boolean, () => void] {
  const [hidden, setHidden] = useState(false)
  useEffect(() => {
    const onVisibility = () => {
      if (document.visibilityState === 'hidden') setHidden(false)
    }
    document.addEventListener('visibilitychange', onVisibility)
    return () => document.removeEventListener('visibilitychange', onVisibility)
  }, [])
  const hide = useCallback(() => setHidden(true), [])
  return [hidden, hide]
}
