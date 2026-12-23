// Recap (README "End of year", wireframes 3.1 to 3.8): the Wrapped-style
// reveal as full-screen story cards. Order (Billis, 6 Dec 2026): the total
// first, then your cards, then the group cards with the leaderboard last, then
// the summary. Everything is worked out on the phone from the frozen snapshot
// (src/lib/recapStats.ts). 0 beers skips the cards that need beers; 1 beer
// gets simpler wording. UI v1 frames 3.1 to 3.8 (Figma 193:699 to 194:818),
// with the swipe (M4): the card follows the finger and snaps on release, and
// the next card slides in like a sheet of paper with a tiny tilt. Taps (left
// third back, the rest next) and the keyboard arrows work as before.

import { useEffect, useLayoutEffect, useMemo, useRef, useState, type PointerEvent, type ReactNode } from 'react'
import { InkBox } from '../components/ink/InkBox'
import { InkButton } from '../components/ink/InkButton'
import { InkCircle, InkRule } from '../components/ink/pieces'
import { EASE_OUT_BACK, prefersReducedMotion } from '../motion'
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
        <p className="t-body soft">{failed ? "Couldn't load the recap. Try again with signal." : 'Loading the recap…'}</p>
        <InkButton kind="quiet" onClick={onClose}>
          ‹ Back
        </InkButton>
      </main>
    )
  }
  return <Story recap={recap} year={seasonYear(season)} personId={member.personId} onClose={onClose} />
}

function Story({ recap, year, personId, onClose }: { recap: RecapSnapshot; year: number; personId: string; onClose: () => void }) {
  const cards = useMemo(() => {
    const me = personalStats(recap, personId)
    const group = groupStats(recap)
    return buildCards({ me, group, year, personId, name: (id) => recap.people[id] ?? id })
  }, [recap, personId, year])
  const [index, setIndex] = useState(0)
  // Which way the last move went: 1 = next, -1 = back (for the slide-in).
  const direction = useRef(0)
  const last = cards.length - 1
  const stageRef = useRef<HTMLDivElement>(null)
  const cardRef = useRef<HTMLDivElement>(null)
  const drag = useRef<{ x: number; y: number; t: number; dragging: boolean; id: number } | null>(null)

  const go = (step: 1 | -1) => {
    setIndex((i) => {
      const next = Math.min(last, Math.max(0, i + step))
      if (next !== i) direction.current = step
      return next
    })
  }

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'ArrowRight') go(1)
      if (event.key === 'ArrowLeft') go(-1)
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  // The new card slides in like a sheet of paper and settles with a tiny tilt.
  useLayoutEffect(() => {
    const card = cardRef.current
    const dir = direction.current
    if (!card || dir === 0) return
    if (prefersReducedMotion()) {
      card.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 150 })
      return
    }
    card.animate(
      [
        { transform: `translateX(${dir * 45}%) rotate(${dir * 3}deg)`, opacity: 0.4 },
        { transform: `translateX(0) rotate(${-dir * 0.8}deg)`, opacity: 1, offset: 0.75 },
        { transform: 'translateX(0) rotate(0)', opacity: 1 },
      ],
      { duration: 300, easing: EASE_OUT_BACK },
    )
  }, [index])

  function onPointerDown(event: PointerEvent<HTMLDivElement>) {
    if (event.button !== 0) return
    drag.current = { x: event.clientX, y: event.clientY, t: event.timeStamp, dragging: false, id: event.pointerId }
  }

  function onPointerMove(event: PointerEvent<HTMLDivElement>) {
    const d = drag.current
    if (!d || d.id !== event.pointerId) return
    const dx = event.clientX - d.x
    if (!d.dragging) {
      // A drag starts once the finger clearly moves sideways.
      if (Math.abs(dx) < 10 || Math.abs(dx) < Math.abs(event.clientY - d.y)) return
      d.dragging = true
      stageRef.current?.setPointerCapture(event.pointerId)
    }
    if (prefersReducedMotion()) return
    // Resist past the first and the last card.
    const blocked = (dx > 0 && index === 0) || (dx < 0 && index === last)
    const x = blocked ? dx * 0.25 : dx
    if (cardRef.current) cardRef.current.style.transform = `translateX(${x}px) rotate(${x * 0.02}deg)`
  }

  function onPointerUp(event: PointerEvent<HTMLDivElement>) {
    const d = drag.current
    drag.current = null
    if (!d || d.id !== event.pointerId) return
    const card = cardRef.current
    const dx = event.clientX - d.x
    if (d.dragging) {
      const velocity = Math.abs(dx) / Math.max(1, event.timeStamp - d.t)
      const step: 1 | -1 = dx < 0 ? 1 : -1
      const allowed = step === 1 ? index < last : index > 0
      if (card) card.style.transform = ''
      if (allowed && (Math.abs(dx) > 70 || velocity > 0.5)) {
        go(step)
      } else if (card && !prefersReducedMotion()) {
        // Snap back.
        card.animate([{ transform: `translateX(${dx}px) rotate(${dx * 0.02}deg)` }, { transform: 'none' }], {
          duration: 240,
          easing: EASE_OUT_BACK,
        })
      }
      return
    }
    // A tap: the left third goes back, the rest goes on. Buttons (Done) do their own thing.
    if ((event.target as HTMLElement).closest('button')) return
    const box = stageRef.current?.getBoundingClientRect()
    if (!box) return
    if (event.clientX - box.left < box.width / 3) go(-1)
    else if (index < last) go(1)
  }

  function onPointerCancel() {
    drag.current = null
    if (cardRef.current) cardRef.current.style.transform = ''
  }

  return (
    <main className="screen recap screen-fade">
      <div className="recap__progress" aria-hidden="true">
        {cards.map((card, i) => (
          <span key={card.key} className={i <= index ? 'recap__step recap__step--done' : 'recap__step'} />
        ))}
      </div>
      <div className="recap__bar">
        <p className="t-label soft">{year} recap</p>
        <button className="recap__close" type="button" aria-label="Close the recap" onClick={onClose}>
          <svg width="18" height="18" viewBox="0 0 18.5 18.5" fill="none" aria-hidden="true">
            <path d="M1.25 1.25L17.25 17.25M17.25 1.25L1.25 17.25" strokeWidth="2.5" strokeLinecap="round" stroke="var(--ink)" />
          </svg>
        </button>
      </div>

      <div
        ref={stageRef}
        className="recap__stage"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerCancel}
      >
        <div className="recap__card" key={cards[index].key} ref={cardRef}>
          {cards[index].body}
          {index === last && (
            <InkButton className="recap__done" onClick={onClose}>
              Done
            </InkButton>
          )}
        </div>
        {/* For the keyboard and screen readers; fingers use the stage above. */}
        {index > 0 && (
          <button className="recap__tap recap__tap--back" type="button" aria-label="Previous card" onClick={() => go(-1)} />
        )}
        {index < last && (
          <button className="recap__tap recap__tap--next" type="button" aria-label="Next card" onClick={() => go(1)} />
        )}
      </div>
      {index < last && <p className="t-small faint recap__hint">swipe or tap right: next · tap left: back</p>}
    </main>
  )
}

interface CardInput {
  me: PersonalStats
  group: GroupStats
  year: number
  /** This phone's person, for the "you" circle on the beer twin card. */
  personId: string
  name: (personId: string) => string
}

function buildCards({ me, group, year, personId, name }: CardInput): { key: string; body: ReactNode }[] {
  const cards: { key: string; body: ReactNode }[] = []
  const add = (key: string, body: ReactNode) => cards.push({ key, body })
  const beers = (n: number) => (n === 1 ? 'beer' : 'beers')

  // 1 · Together
  add('together', <Big lead={`Together, in ${year}, you drank`} value={formatNumber(group.total)} after={beers(group.total)} />)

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
    add('stats', <Big lead={`Your one beer of ${year}`} value={formatDay(me.firstBeer)} after={`at ${formatTime(me.firstBeer)}`} small />)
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

  // 4 · Your beer twin (needs beers, and someone who drank on one of your days):
  // two overlapping ink circles, you on the marker.
  if (me.twin) {
    const days = me.twin.sharedDays
    const twins = me.twin.personIds
    add(
      'twin',
      <div className="recap__content recap__content--center">
        <p className="t-heading">{twins.length > 1 ? 'Your beer twins' : 'Your beer twin'}</p>
        <div className="twin__circles" aria-hidden="true">
          <InkCircle size={108} seed="twin-you" marker className="twin__circle">
            {initial(name(personId))}
          </InkCircle>
          {twins.slice(0, 3).map((id) => (
            <InkCircle key={id} size={108} seed={`twin-${id}`} className="twin__circle twin__circle--other">
              {initial(name(id))}
            </InkCircle>
          ))}
        </div>
        <p className={twins.length > 1 ? 't-heading recap__swashed' : 't-title recap__swashed'}>
          <SwashBehind />
          {joinNames(twins.map(name))}
        </p>
        <p className="t-body soft">{days === 1 ? 'you drank on the same day' : `you drank on the same ${days} days`}</p>
      </div>,
    )
  }

  // 5 · The group's biggest day
  const night = group.biggestNight
  if (night) {
    add(
      'night',
      <div className="recap__content">
        <p className="t-heading soft">The group&apos;s biggest day</p>
        <p className="t-title recap__swashed recap__swashed--left">
          <SwashBehind />
          {formatDay(night.startsAt, true, true)}
        </p>
        <p className="t-heading">
          {night.count} {beers(night.count)}
        </p>
        <HourChart perHour={night.perHour} />
        <p className="t-label soft">Who was there</p>
        <p className="t-body">{joinNames(night.who.map((w) => name(w.personId)))}</p>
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

  // 7 · Leaderboard: everyone, numbers appear from the bottom up, #1 last, on a marker band
  const rows = group.leaderboard
  add(
    'leaderboard',
    <div className="recap__content">
      <h2 className="t-title recap__title">Leaderboard</h2>
      <ol className="leaderboard">
        {rows.map((row, i) => (
          <li
            key={row.personId}
            className={row.rank === 1 ? 'leaderboard__row leaderboard__row--first' : 'leaderboard__row'}
            style={{ animationDelay: `${(rows.length - 1 - i) * 0.5}s` }}
          >
            {row.rank === 1 && <SwashBehind className="leaderboard__band" />}
            <span className="leaderboard__rank">{row.rank}</span>
            <span className="t-heading leaderboard__name">{name(row.personId)}</span>
            <span className="t-heading leaderboard__count">{formatNumber(row.count)}</span>
            {i < rows.length - 1 && <InkRule seed={`lb-${i}`} className="leaderboard__rule" />}
          </li>
        ))}
      </ol>
    </div>,
  )

  // 8 · Summary: one card to screenshot (no share button in v1), on marker wash
  add(
    'summary',
    <div className="recap__content">
      <h2 className="t-title recap__title">Your {year}</h2>
      <div className="summary">
        <InkBox seed="summary" fill="marker-wash-offset" radius={3} />
        <div className="summary__inner">
          <SummaryLine label="Together" value={`${formatNumber(group.total)} ${beers(group.total)}`} />
          <SummaryLine label="You" value={`${formatNumber(me.count)} ${beers(me.count)} · #${me.rank} of ${rows.length}`} />
          {me.biggestNight && me.count > 1 && (
            <SummaryLine label="Your biggest day" value={`${formatDay(me.biggestNight.startsAt)} · ${me.biggestNight.count}`} />
          )}
          {me.twin && <SummaryLine label="Your beer twin" value={joinNames(me.twin.personIds.map(name))} />}
          <p className="t-label summary__footer">Happy New Beer</p>
        </div>
      </div>
    </div>,
  )

  return cards
}

function initial(text: string): string {
  return text.trim().slice(0, 1).toUpperCase()
}

function Big({ lead, value, after, small }: { lead: string; value: string; after: string; small?: boolean }) {
  return (
    <div className="recap__content recap__content--center">
      <p className="t-heading">{lead}</p>
      <p className={small ? 'recap__value recap__value--medium' : 'recap__value'}>
        <span className="recap__value-text">
          <SwashBehind className="recap__value-swash" />
          {value}
        </span>
      </p>
      <p className="t-heading soft">{after}</p>
    </div>
  )
}

/** Your stats and Around the clock: four ink boxes, the first on the marker. */
function List({ title, items }: { title: string; items: (false | undefined | [string, string])[] }) {
  return (
    <div className="recap__content">
      <h2 className="t-title recap__title">{title}</h2>
      <ul className="stat-list">
        {items
          .filter((item): item is [string, string] => Boolean(item))
          .map(([label, value], i) => (
            <li key={label}>
              <InkBox seed={`stat-${label}`} fill={i === 0 ? 'marker' : 'none'} radius={3} />
              <span className="t-small soft">{label}</span>
              <strong className="t-heading">{value}</strong>
            </li>
          ))}
      </ul>
    </div>
  )
}

function SummaryLine({ label, value }: { label: string; value: string }) {
  return (
    <p className="summary__line">
      <span className="t-small soft">{label}</span>
      <strong className="t-heading">{value}</strong>
    </p>
  )
}

/** The marker swash behind a word (Figma "Marker swash"). */
function SwashBehind({ className }: { className?: string }) {
  return (
    <svg className={['swash', className].filter(Boolean).join(' ')} viewBox="0 0 250 44" preserveAspectRatio="none" aria-hidden="true">
      <path d="M0 14.52L125 0L250 5.72L248 44L3 39.6L0 14.52Z" fill="var(--marker)" />
    </svg>
  )
}

/**
 * Beers per hour on the group's biggest day, 00 to 23: ink bars on the
 * ground line, the busiest hour on the marker (Figma 3.5).
 */
function HourChart({ perHour }: { perHour: number[] }) {
  const max = Math.max(1, ...perHour)
  const busiest = perHour.indexOf(max)
  return (
    <div className="hour-chart" role="img" aria-label="Beers per hour that day">
      <InkBox seed="hour-chart" radius={3} />
      <div className="hour-chart__bars">
        {perHour.map((count, hour) => (
          <span
            key={hour}
            className={[
              'hour-chart__bar',
              count === 0 ? 'hour-chart__bar--empty' : '',
              hour === busiest && count > 0 ? 'hour-chart__bar--top' : '',
            ].join(' ')}
            style={{ height: `${(count / max) * 100}%` }}
          />
        ))}
      </div>
      <span className="hour-chart__ground" />
      <span className="hour-chart__labels t-small faint" aria-hidden="true">
        <span>00</span>
        <span>12</span>
        <span>23</span>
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
