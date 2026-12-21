// Counter (README "Screens"): the shared total with Today on its right, the
// + button (the beer bottle, src/components/BeerButton.tsx), a small countdown.
// UI v1 frames R1 to R9 and 2e (Figma "UI v1 · style & screens").
//
// The same screen shows an ended season, opened from My seasons (R7, R8a):
// the final total, no Today, "2026 · ended" where the countdown was, and the
// recap where the + was ("recap coming soon", then a button into the recap).

import { useEffect, useRef, useState, type CSSProperties, type Ref } from 'react'
import scribbleToday from '../assets/ui/scribble-today.svg'
import { BeerButton } from '../components/BeerButton'
import { InkBox } from '../components/ink/InkBox'
import { InkButton } from '../components/ink/InkButton'
import { Countdown, ProfileIcon } from '../components/ink/pieces'
import { backend, useToday, type DayCounts, type Member, type Person, type Season } from '../data'
import { ADMIN_PERSON_ID } from '../lib/names'
import { correctedNow } from '../lib/clock'
import { timeLeftText } from '../lib/countdown'
import { findCurrentSeason, seasonName, seasonYear } from '../lib/seasons'
import { EASE_OUT_BACK, prefersReducedMotion, useFlipList } from '../motion'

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

  function addBeer() {
    // A tap belongs to the season containing its tap time (README "Seasons"),
    // which matters for a tap in the same second as midnight.
    const tappedAt = correctedNow()
    const tapSeason = findCurrentSeason(seasons, tappedAt)
    if (!tapSeason) return
    backend.tap(member, tapSeason.id, tappedAt)
  }

  const year = seasonYear(season)

  return (
    <main className="screen counter screen-fade">
      <header className="counter__top">
        <div className="counter__bar">
          {live ? (
            <Countdown>{timeLeftText(season.endsAt - now)}</Countdown>
          ) : (
            <Countdown dot={false}>{seasonName(season)} · ended</Countdown>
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
        <BeerButton onTap={addBeer} />
      ) : season.status === 'revealed' ? (
        <InkButton className="counter__recap" onClick={() => props.onOpenRecap(season.id)}>
          Open the {year} recap ›
        </InkButton>
      ) : (
        <p className="counter__recap recap-soon">
          <InkBox seed="recap-soon" stroke={2} dashed />
          <span>{year} recap coming soon</span>
        </p>
      )}
    </main>
  )
}

/**
 * The big shared total. Its size follows the number of digits so it always
 * fills the same box (max width = the space left of Today, with a max size):
 * "47" is bigger than "284", and "1284" shrinks instead of crowding Today.
 * M1: it bumps on every beer (yours or a friend's) and the swash jiggles once.
 */
function Total({ value }: { value: number }) {
  const digits = Math.max(2, String(value).length)
  const numberRef = useRef<HTMLSpanElement>(null)
  const swashRef = useRef<SVGSVGElement>(null)
  const previous = useRef(value)

  useEffect(() => {
    if (value === previous.current) return
    previous.current = value
    if (prefersReducedMotion()) return
    numberRef.current?.animate(
      [
        { transform: 'scale(1)' },
        { transform: 'scale(1.06)', offset: 0.55, easing: 'ease-in' },
        { transform: 'scale(1)' },
      ],
      { duration: 400, easing: EASE_OUT_BACK },
    )
    swashRef.current?.animate(
      [{ transform: 'rotate(0)' }, { transform: 'rotate(-2deg)' }, { transform: 'rotate(1.2deg)' }, { transform: 'rotate(0)' }],
      { duration: 300, easing: 'ease-out' },
    )
  }, [value])

  return (
    <div className="total-box">
      <p className="total" style={{ '--digits': digits } as CSSProperties}>
        <span ref={numberRef} className="total__number">
          <SwashRef ref={swashRef} />
          {value}
        </span>
      </p>
    </div>
  )
}

/** The swash under the number, with a ref for the jiggle. */
function SwashRef({ ref }: { ref: Ref<SVGSVGElement> }) {
  return (
    <svg ref={ref} className="swash total__swash" viewBox="0 0 196 31.91" preserveAspectRatio="none" aria-hidden="true">
      <path d="M0 3.85L98 0L196 5.74L194 31.91L88.2 30.37L3 31.03L0 3.85Z" fill="var(--marker)" />
    </svg>
  )
}

/** Who has had beers today and how many each, most first (README "Today"). */
function Today({ counts, people }: { counts: DayCounts; people: Person[] }) {
  const nameOf = (personId: string) => people.find((person) => person.id === personId)?.displayName ?? personId
  const rows = Object.entries(counts)
    .filter(([, count]) => count > 0)
    .sort(([a, countA], [b, countB]) => countB - countA || nameOf(a).localeCompare(nameOf(b)))
  // M1: new names slide in from the right, rows swap with a short spring.
  const listRef = useFlipList<HTMLUListElement>(rows.map(([id]) => id).join(','))

  return (
    <section className="today" aria-label="Today">
      <h2 className="today__title">
        Today
        <img className="today__scribble" src={scribbleToday} alt="" width="41" height="3" />
      </h2>
      {rows.length === 0 ? (
        <p className="today__empty">No beers yet</p>
      ) : (
        <ul className="today__list" ref={listRef}>
          {rows.map(([personId, count]) => (
            <li key={personId} data-flip-key={personId}>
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

/**
 * The profile icon (👤) and its menu (README "Screens", 2e). M2: the menu
 * drops from the icon like a paper card; a white wash covers the screen behind
 * it (no blur); tapping outside closes it.
 */
function ProfileMenu({ showAdmin, dot, onOpenSeasons, onOpenAdmin }: ProfileMenuProps) {
  const [open, setOpen] = useState(false)
  const [closing, setClosing] = useState(false)

  function close() {
    if (prefersReducedMotion()) return setOpen(false)
    setClosing(true)
    setTimeout(() => {
      setOpen(false)
      setClosing(false)
    }, 120)
  }

  return (
    <div className={['profile-menu', open ? 'profile-menu--open' : '', closing ? 'profile-menu--closing' : ''].join(' ')}>
      {open && <button className="profile-menu__wash" type="button" aria-label="Close the menu" onClick={close} />}
      <button
        className="icon-button"
        type="button"
        aria-label={dot ? 'Profile menu (a new recap is ready)' : 'Profile menu'}
        aria-expanded={open}
        onClick={() => (open ? close() : setOpen(true))}
      >
        <ProfileIcon dot={dot} />
      </button>
      {open && (
        <div className="profile-menu__card">
          <InkBox seed="profile-menu" fill="none" hatch radius={18} />
          <ul className="profile-menu__list" role="menu">
            <li>
              <button type="button" role="menuitem" onClick={onOpenSeasons}>
                My seasons
              </button>
            </li>
            {showAdmin && (
              <>
                <li aria-hidden="true">
                  <GroundLine />
                </li>
                <li>
                  <button type="button" role="menuitem" onClick={onOpenAdmin}>
                    Admin
                  </button>
                </li>
              </>
            )}
          </ul>
        </div>
      )}
    </div>
  )
}

/** The bottle's broken ground line, as a divider (Figma "Ground line"). */
function GroundLine() {
  return (
    <svg className="ground-line" viewBox="0 0 165.6 3" preserveAspectRatio="none" aria-hidden="true">
      <path
        d="M0.8 1.6L70.8 0.8M78.8 1.8L150.8 2.2M158.8 1.6H164.8"
        strokeWidth="1.6"
        strokeLinecap="round"
        stroke="var(--ink)"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  )
}

