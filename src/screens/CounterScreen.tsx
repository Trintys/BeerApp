// Counter (README "Screens"): the shared total with Today on its right, a big
// + button, a small countdown. Layout from the Figma wireframes (section
// "2 · Counter & Today", R1–R6); the + button's design is still to be picked.
//
// The same screen shows an ended season, opened from My seasons (R7, R8a):
// the final total, no Today, "2026 · ended" where the countdown was, and the
// recap where the + was ("recap coming soon", then a button into the recap).

import { useEffect, useState, type CSSProperties } from 'react'
import { playCling, preloadCling } from '../cling'
import { backend, useToday, type DayCounts, type Member, type Person, type Season } from '../data'
import { ADMIN_PERSON_ID } from '../lib/names'
import { correctedNow } from '../lib/clock'
import { timeLeftText } from '../lib/countdown'
import { findCurrentSeason, seasonName, seasonYear } from '../lib/seasons'

interface Props {
  member: Member
  /** The season on screen: the live one, or an ended one picked in My seasons. */
  season: Season
  /** True for the season running now (with the +); false for an ended one. */
  live: boolean
  /** All seasons, to file each tap under the season of its exact tap time. */
  seasons: Season[]
  /** Everyone who has joined, for the names in Today. */
  people: Person[]
  now: number
  /** A revealed recap this phone hasn't opened yet: the dot on 👤. */
  unseenRecap: boolean
  onOpenSeasons: () => void
  /** Opens admin mode (only offered on phones joined as Billis). */
  onOpenAdmin: () => void
  onOpenRecap: (seasonId: string) => void
}

export function CounterScreen(props: Props) {
  const { member, season, live, seasons, people, now, unseenRecap } = props
  const today = useToday(live ? season.id : undefined, now)
  // Load the cheers sound now, so the first tap already clinks.
  useEffect(preloadCling, [])

  function addBeer() {
    // A tap belongs to the season containing its tap time (README "Seasons"),
    // which matters for a tap in the same second as midnight.
    const tappedAt = correctedNow()
    const tapSeason = findCurrentSeason(seasons, tappedAt)
    if (!tapSeason) return
    playCling()
    backend.tap(member, tapSeason.id, tappedAt)
  }

  const year = seasonYear(season)

  return (
    <main className="screen counter">
      <header className="counter__top">
        <div className="counter__bar">
          {live ? (
            <p className="countdown">
              <span className="countdown__dot" aria-hidden="true" />
              {timeLeftText(season.endsAt - now)}
            </p>
          ) : (
            <p className="countdown">{seasonName(season)} · ended</p>
          )}
          <ProfileMenu
            showAdmin={member.personId === ADMIN_PERSON_ID}
            dot={unseenRecap}
            onOpenSeasons={props.onOpenSeasons}
            onOpenAdmin={props.onOpenAdmin}
          />
        </div>
        {/* "beers. all of us." is left out on trial (README "Counter screen"). */}
        <div className="counter__grid">
          <Total value={season.total} />
          {live && today && <Today counts={today} people={people} />}
        </div>
      </header>

      {live ? (
        <button className="plus-button" type="button" onClick={addBeer} aria-label="Add a beer">
          +
        </button>
      ) : season.status === 'revealed' ? (
        <button className="recap-button" type="button" onClick={() => props.onOpenRecap(season.id)}>
          Open the {year} recap ›
        </button>
      ) : (
        <p className="recap-soon">{year} recap coming soon</p>
      )}
    </main>
  )
}

/**
 * The big shared total. Its size follows the number of digits so it always
 * fills the same box (max width = the space left of Today, with a max size):
 * "47" is bigger than "284", and "1284" shrinks instead of crowding Today.
 */
function Total({ value }: { value: number }) {
  const digits = Math.max(2, String(value).length)
  return (
    <div className="total-box">
      <p className="total" style={{ '--digits': digits } as CSSProperties}>
        {value}
      </p>
    </div>
  )
}

/** Who has had beers today and how many each, most first (README "Today"). */
function Today({ counts, people }: { counts: DayCounts; people: Person[] }) {
  const nameOf = (personId: string) => people.find((person) => person.id === personId)?.displayName ?? personId
  const rows = Object.entries(counts)
    .filter(([, count]) => count > 0)
    .sort(([a, countA], [b, countB]) => countB - countA || nameOf(a).localeCompare(nameOf(b)))

  return (
    <section className="today" aria-label="Today">
      <h2 className="today__title">Today</h2>
      {rows.length === 0 ? (
        <p className="muted today__empty">No beers yet</p>
      ) : (
        <ul className="today__list">
          {rows.map(([personId, count]) => (
            <li key={personId}>
              <span className="today__name">{nameOf(personId)}</span> <span className="today__count">{count}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

interface ProfileMenuProps {
  /** Admin is only in the menu on phones joined as Billis. */
  showAdmin: boolean
  /** A revealed recap this phone hasn't opened yet. */
  dot: boolean
  onOpenSeasons: () => void
  onOpenAdmin: () => void
}

/** The profile icon (👤) and its menu (README "Screens", wireframe 2e). */
function ProfileMenu({ showAdmin, dot, onOpenSeasons, onOpenAdmin }: ProfileMenuProps) {
  const [open, setOpen] = useState(false)
  return (
    <div className="profile-menu">
      <button
        className="icon-button"
        type="button"
        aria-label={dot ? 'Profile menu (a new recap is ready)' : 'Profile menu'}
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        {dot && <span className="icon-button__dot" aria-hidden="true" />}
        <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
          <circle cx="12" cy="8" r="4" fill="none" stroke="currentColor" strokeWidth="2" />
          <path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      </button>
      {open && (
        <ul className="profile-menu__list" role="menu">
          <li>
            <button type="button" role="menuitem" onClick={onOpenSeasons}>
              My seasons
            </button>
          </li>
          {showAdmin && (
            <li>
              <button type="button" role="menuitem" onClick={onOpenAdmin}>
                Admin
              </button>
            </li>
          )}
        </ul>
      )}
    </div>
  )
}
