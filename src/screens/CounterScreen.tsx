// Counter (README "Screens"): the shared total, a big + button, a small
// countdown and Today. Plain on purpose: the design from Figma gets applied
// once picked (Today's place on the screen is still to be designed).

import { useState } from 'react'
import { backend, useToday, type DayCounts, type Member, type Person, type Season } from '../data'
import { ADMIN_PERSON_ID } from '../lib/names'
import { correctedNow } from '../lib/clock'
import { timeLeftText } from '../lib/countdown'
import { findCurrentSeason } from '../lib/seasons'

interface Props {
  member: Member
  /** The season running now (shown on screen). */
  season: Season
  /** All seasons, to file each tap under the season of its exact tap time. */
  seasons: Season[]
  /** Everyone who has joined, for the names in Today. */
  people: Person[]
  /** The previous season, while its recap hasn't been revealed yet. */
  recapComing?: Season
  now: number
  /** Opens admin mode (only offered on phones joined as Billis). */
  onOpenAdmin: () => void
}

export function CounterScreen({ member, season, seasons, people, recapComing, now, onOpenAdmin }: Props) {
  // The profile menu (👤). For now it only holds Admin, so only Billis sees it;
  // My seasons joins it later for everyone (README "Screens").
  const showProfileMenu = member.personId === ADMIN_PERSON_ID
  const today = useToday(season.id, now)

  function addBeer() {
    // A tap belongs to the season containing its tap time (README "Seasons"),
    // which matters for a tap in the same second as midnight.
    const tappedAt = correctedNow()
    const tapSeason = findCurrentSeason(seasons, tappedAt)
    if (tapSeason) backend.tap(member, tapSeason.id, tappedAt)
  }

  return (
    <main className="screen counter">
      <header className="counter__top">
        <div className="counter__bar">
          <p className="countdown">
            <span className="countdown__dot" aria-hidden="true" />
            {timeLeftText(season.endsAt - now)}
          </p>
          {showProfileMenu && <ProfileMenu onOpenAdmin={onOpenAdmin} />}
        </div>
        <p className="total">{season.total}</p>
        <p className="muted">beers. all of us.</p>
        {recapComing && <p className="note">{recapComing.id} recap coming soon</p>}
      </header>

      <button className="plus-button" type="button" onClick={addBeer} aria-label="Add a beer">
        +
      </button>

      {today && <Today counts={today} people={people} />}
    </main>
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
        <p className="muted">No beers yet today.</p>
      ) : (
        <ul className="today__list">
          {rows.map(([personId, count]) => (
            <li key={personId}>
              <span>{nameOf(personId)}</span> <span className="today__count">{count}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

/** The profile icon (👤) and its menu (README "Screens"). */
function ProfileMenu({ onOpenAdmin }: { onOpenAdmin: () => void }) {
  const [open, setOpen] = useState(false)
  return (
    <div className="profile-menu">
      <button
        className="icon-button"
        type="button"
        aria-label="Profile menu"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
          <circle cx="12" cy="8" r="4" fill="none" stroke="currentColor" strokeWidth="2" />
          <path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      </button>
      {open && (
        <ul className="profile-menu__list" role="menu">
          <li>
            <button type="button" role="menuitem" onClick={onOpenAdmin}>
              Admin
            </button>
          </li>
        </ul>
      )}
    </div>
  )
}
