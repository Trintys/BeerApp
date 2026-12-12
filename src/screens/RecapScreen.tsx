// Recap (README "End of year", wireframes 3.1 to 3.8): the Wrapped-style
// reveal as full-screen story cards. Order (Billis, 6 Dec 2026): the total
// first, then your cards, then the group cards with the leaderboard last, then
// the summary. Everything is worked out on the phone from the frozen snapshot
// (src/lib/recapStats.ts). 0 beers skips the cards that need beers; 1 beer
// gets simpler wording. Plain until it gets a design.

import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { backend, type Member, type Season } from '../data'
import type { RecapSnapshot } from '../lib/recap'
import { groupStats, personalStats, type GroupStats, type PersonalStats } from '../lib/recapStats'
import { SEASON_TIME_ZONE, seasonYear } from '../lib/seasons'

interface Props {
  season: Season
  member: Member
  /** Called once the recap is on screen (clears the dot on 👤). */
  onOpened: () => void
  onClose: () => void
}

export function RecapScreen({ season, member, onOpened, onClose }: Props) {
  const [recap, setRecap] = useState<RecapSnapshot | null>(null)
  const [failed, setFailed] = useState(false)
  // A new function on every render of App (every second); only the latest matters.
  const onOpenedRef = useRef(onOpened)
  useEffect(() => {
    onOpenedRef.current = onOpened
  })

  useEffect(() => {
    let cancelled = false
    backend
      .loadRecap(member.groupId, season.id)
      .then((loaded) => {
        if (cancelled) return
        setRecap(loaded)
        onOpenedRef.current()
      })
      .catch((error: unknown) => {
        console.warn('[recap] could not load', error)
        if (!cancelled) setFailed(true)
      })
    return () => {
      cancelled = true
    }
  }, [member.groupId, season.id])

  if (!recap) {
    return (
      <main className="screen screen--centered">
        <p className="muted">{failed ? "Couldn't load the recap. Try again with signal." : 'Loading the recap…'}</p>
        <button className="text-button" type="button" onClick={onClose}>
          ‹ Back
        </button>
      </main>
    )
  }
  return <Story recap={recap} year={seasonYear(season)} personId={member.personId} onClose={onClose} />
}

function Story({ recap, year, personId, onClose }: { recap: RecapSnapshot; year: number; personId: string; onClose: () => void }) {
  const cards = useMemo(() => {
    const me = personalStats(recap, personId)
    const group = groupStats(recap)
    return buildCards({ me, group, year, name: (id) => recap.people[id] ?? id })
  }, [recap, personId, year])
  const [index, setIndex] = useState(0)
  const last = cards.length - 1
  const next = () => setIndex((i) => Math.min(last, i + 1))
  const back = () => setIndex((i) => Math.max(0, i - 1))

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'ArrowRight') setIndex((i) => Math.min(last, i + 1))
      if (event.key === 'ArrowLeft') setIndex((i) => Math.max(0, i - 1))
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [last, onClose])

  return (
    <main className="screen recap">
      <div className="recap__progress" aria-hidden="true">
        {cards.map((card, i) => (
          <span key={card.key} className={i <= index ? 'recap__step recap__step--done' : 'recap__step'} />
        ))}
      </div>
      <div className="recap__bar">
        <p className="muted small">{year} recap</p>
        <button className="icon-button icon-button--plain" type="button" aria-label="Close the recap" onClick={onClose}>
          ✕
        </button>
      </div>

      {/* Tap the left third to go back, anywhere else to go on. */}
      <div className="recap__card" key={cards[index].key}>
        {cards[index].body}
        {index === last && (
          <button className="primary-button recap__done" type="button" onClick={onClose}>
            Done
          </button>
        )}
        {index < last && (
          <>
            <button className="recap__tap recap__tap--back" type="button" aria-label="Previous card" onClick={back} />
            <button className="recap__tap recap__tap--next" type="button" aria-label="Next card" onClick={next} />
          </>
        )}
      </div>
      {index < last && <p className="muted small recap__hint">tap right: next · tap left: back</p>}
    </main>
  )
}

interface CardInput {
  me: PersonalStats
  group: GroupStats
  year: number
  name: (personId: string) => string
}

function buildCards({ me, group, year, name }: CardInput): { key: string; body: ReactNode }[] {
  const cards: { key: string; body: ReactNode }[] = []
  const add = (key: string, body: ReactNode) => cards.push({ key, body })
  const beers = (n: number) => (n === 1 ? 'beer' : 'beers')

  // 1 · Together
  add(
    'together',
    <Big lead={`Together, in ${year}, you drank`} value={formatNumber(group.total)} after={beers(group.total)} />,
  )

  // 2 · Your year (no rank, so the leaderboard stays a surprise)
  add(
    'you',
    me.count === 0 ? (
      <Big lead="You drank" value="0" after={`No beers from you in ${year}. Next year, maybe.`} />
    ) : (
      <Big lead="You drank" value={formatNumber(me.count)} after={beers(me.count)} />
    ),
  )

  // 3 · Your stats (1 beer: only that beer, in simpler words)
  if (me.count === 1 && me.firstBeer !== undefined) {
    add('stats', <Big lead={`Your one beer of ${year}`} value={formatDay(me.firstBeer)} after={`at ${formatTime(me.firstBeer)}`} />)
  } else if (me.count > 1) {
    add(
      'stats',
      <List
        title={`Your ${year} in numbers`}
        items={[
          me.biggestNight && ['Biggest day', `${formatDay(me.biggestNight.startsAt)} · ${me.biggestNight.count}`],
          me.favouriteHour !== undefined && ['Favourite hour', hourRange(me.favouriteHour)],
          ['Longest streak', me.longestStreak === 1 ? '1 day' : `${me.longestStreak} days in a row`],
          me.firstBeer !== undefined && ['First beer', `${formatDay(me.firstBeer, false)} · ${formatTime(me.firstBeer)}`],
        ]}
      />,
    )
  }

  // 4 · Your beer twin (needs beers, and someone who drank on one of your days)
  if (me.twin) {
    const days = me.twin.sharedDays
    add(
      'twin',
      <Big
        lead={me.twin.personIds.length > 1 ? 'Your beer twins' : 'Your beer twin'}
        value={joinNames(me.twin.personIds.map(name))}
        after={days === 1 ? 'you drank on the same day' : `you drank on the same ${days} days`}
        small={me.twin.personIds.length > 1}
      />,
    )
  }

  // 5 · The group's biggest day
  const night = group.biggestNight
  if (night) {
    add(
      'night',
      <div className="recap__content">
        <p className="recap__lead">The group&apos;s biggest day</p>
        <p className="recap__value recap__value--medium">{formatDay(night.startsAt, true, true)}</p>
        <p className="muted">
          {night.count} {beers(night.count)} · {joinNames(night.who.map((w) => name(w.personId)))}
        </p>
        <HourChart perHour={night.perHour} />
      </div>,
    )
  }

  // 6 · Around the clock
  if (group.openedYear && group.latestBeer && group.busiestMonth && group.groupHour !== undefined) {
    const { openedYear, latestBeer, busiestMonth } = group
    add(
      'clock',
      <List
        title="Around the clock"
        items={[
          ['Opened the year', `${name(openedYear.personId)} · ${formatDay(openedYear.at, false)}, ${formatTime(openedYear.at)}`],
          ['Latest beer of any day', `${name(latestBeer.personId)} · ${formatTime(latestBeer.at)}`],
          ['Busiest month', `${monthName(busiestMonth.month)} · ${formatNumber(busiestMonth.count)} ${beers(busiestMonth.count)}`],
          ["The group's hour", hourRange(group.groupHour)],
        ]}
      />,
    )
  }

  // 7 · Leaderboard: everyone, numbers appear from the bottom up, #1 last
  const rows = group.leaderboard
  add(
    'leaderboard',
    <div className="recap__content recap__content--top">
      <h2 className="recap__title">Leaderboard</h2>
      <ol className="leaderboard">
        {rows.map((row, i) => (
          <li key={row.personId} style={{ animationDelay: `${(rows.length - 1 - i) * 0.5}s` }}>
            <span className="leaderboard__rank">{row.rank}</span>
            <span className="leaderboard__name">{name(row.personId)}</span>
            <span className="leaderboard__count">{formatNumber(row.count)}</span>
          </li>
        ))}
      </ol>
    </div>,
  )

  // 8 · Summary: one card to screenshot (no share button in v1)
  add(
    'summary',
    <div className="recap__content recap__content--top">
      <div className="summary">
        <p className="summary__title">Happy New Beer · {year}</p>
        <SummaryLine label="Together" value={`${formatNumber(group.total)} ${beers(group.total)}`} />
        <SummaryLine label="You" value={`${formatNumber(me.count)} ${beers(me.count)} · #${me.rank} of ${rows.length}`} />
        {me.biggestNight && me.count > 1 && (
          <SummaryLine label="Your biggest day" value={`${formatDay(me.biggestNight.startsAt)} · ${me.biggestNight.count}`} />
        )}
        {me.twin && <SummaryLine label="Your beer twin" value={joinNames(me.twin.personIds.map(name))} />}
      </div>
    </div>,
  )

  return cards
}

function Big({ lead, value, after, small }: { lead: string; value: string; after: string; small?: boolean }) {
  return (
    <div className="recap__content">
      <p className="recap__lead">{lead}</p>
      <p className={small ? 'recap__value recap__value--medium' : 'recap__value'}>{value}</p>
      <p className="recap__lead">{after}</p>
    </div>
  )
}

function List({ title, items }: { title: string; items: (false | undefined | [string, string])[] }) {
  return (
    <div className="recap__content recap__content--top">
      <h2 className="recap__title">{title}</h2>
      <ul className="stat-list">
        {items
          .filter((item): item is [string, string] => Boolean(item))
          .map(([label, value]) => (
            <li key={label}>
              <span className="muted small">{label}</span>
              <strong>{value}</strong>
            </li>
          ))}
      </ul>
    </div>
  )
}

function SummaryLine({ label, value }: { label: string; value: string }) {
  return (
    <p className="summary__line">
      <span className="muted small">{label}</span>
      <strong>{value}</strong>
    </p>
  )
}

/** Beers per hour on the group's biggest day, 00 to 23. */
function HourChart({ perHour }: { perHour: number[] }) {
  const max = Math.max(1, ...perHour)
  return (
    <div className="hour-chart" role="img" aria-label="Beers per hour that day">
      {perHour.map((count, hour) => (
        <span key={hour} className="hour-chart__bar" style={{ height: `${(count / max) * 100}%` }} />
      ))}
      <span className="hour-chart__labels muted small" aria-hidden="true">
        <span>00</span>
        <span>06</span>
        <span>12</span>
        <span>18</span>
        <span>24</span>
      </span>
    </div>
  )
}

// ---- formatting, always in Athens time

const dayFormat = new Intl.DateTimeFormat('en-GB', { timeZone: SEASON_TIME_ZONE, weekday: 'short', day: 'numeric', month: 'short' })
const dayFormatNoWeekday = new Intl.DateTimeFormat('en-GB', { timeZone: SEASON_TIME_ZONE, day: 'numeric', month: 'short' })
const dayFormatLong = new Intl.DateTimeFormat('en-GB', { timeZone: SEASON_TIME_ZONE, weekday: 'short', day: 'numeric', month: 'long' })
const timeFormat = new Intl.DateTimeFormat('en-GB', { timeZone: SEASON_TIME_ZONE, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })

/** "Sat 14 Mar", or "14 Mar", or "Sat 14 March". */
function formatDay(instant: number, weekday = true, long = false): string {
  const format = long ? dayFormatLong : weekday ? dayFormat : dayFormatNoWeekday
  return format.format(instant).replace(',', '')
}

/** "00:04" */
function formatTime(instant: number): string {
  return timeFormat.format(instant)
}

/** "23:00 to 24:00" */
function hourRange(hour: number): string {
  const two = (n: number) => String(n).padStart(2, '0')
  return `${two(hour)}:00 to ${two(hour + 1)}:00`
}

function monthName(month: number): string {
  return new Date(Date.UTC(2000, month - 1, 1)).toLocaleString('en-GB', { month: 'long', timeZone: 'UTC' })
}

function formatNumber(n: number): string {
  return n.toLocaleString('en-US')
}

/** "Nikos", "Nikos and Maria", "Nikos, Maria and Kostas" */
function joinNames(names: string[]): string {
  if (names.length <= 1) return names[0] ?? ''
  return `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`
}
