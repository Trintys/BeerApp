// Today's ranking (README "Today"): a ranking button beside the big number
// opens a drawer that slides down from under it. Its edge is the bottom of a
// spilled-beer puddle. While it's open the rest of the screen is greyed, and a
// tap there closes it without counting a beer. Figma "UI v1 · style & screens".

import scribbleToday from '../assets/ui/scribble-today.svg'
import type { DayCounts, Person } from '../data'
import { rankToday } from '../lib/today'
import { useFlipList } from '../motion'

/** The podium button, under the 👤. It shows no count, so it gives nothing away. */
export function TodayButton({ open, onToggle }: { open: boolean; onToggle: () => void }) {
  return (
    <button
      className={open ? 'today-button today-button--open' : 'today-button'}
      type="button"
      aria-label="Today"
      aria-expanded={open}
      aria-controls="today-drawer"
      onClick={onToggle}
    >
      <svg width="40" height="40" viewBox="0 0 40 40" fill="none" aria-hidden="true">
        <path
          className="today-button__circle"
          transform="translate(1.38 1.075)"
          d="M12.72 1.59L15.45 0.49L18.39 0L21.31 0.62L24.13 1.37L26.6 2.92L28.93 4.52L31.18 6.24L32.83 8.54L34.64 10.75L36.29 13.21L37.13 16.06L37.24 19.03L36.6 21.91L35.65 24.64L34.55 27.27L32.83 29.52L31.15 31.79L29.16 33.86L26.98 35.88L24.25 37.07L21.37 37.85L18.39 37.56L15.54 37.01L12.83 36.13L10.17 35.16L7.74 33.69L5.42 32L3.31 29.98L1.52 27.62L0.52 24.84L0.19 21.91L0 19.03L0.82 16.25L1.3 13.48L2.36 10.86L3.52 8.23L5.02 5.66L7.42 3.93L9.79 2.15L12.7 1.52L15.53 0.95L18.39 1.23Z"
        />
        <path
          transform="translate(9 11.9)"
          d="M0 17.7L22.4 17.1M2.2 17.5L2.4 8.7L8 8.3M8 17.3L8.1 0.5L14.2 0L14.4 17.1M14.4 11.5L20 11.1L20.2 17.1"
          stroke="var(--ink)"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </button>
  )
}

interface DrawerProps {
  open: boolean
  /** Null while today's record is loading. */
  counts: DayCounts | null
  people: Person[]
  onClose: () => void
}

/**
 * Sits over the space between the number and the bottom of the screen. Closed,
 * only the puddle edge shows; open, the list is above the edge and everything
 * below it is greyed and takes the taps, so the + gets none.
 */
export function TodayDrawer({ open, counts, people, onClose }: DrawerProps) {
  const nameOf = (personId: string) => people.find((person) => person.id === personId)?.displayName ?? personId
  const rows = rankToday(counts ?? {}, nameOf)
  // M1: new names slide in from the right, rows swap with a short spring.
  const listRef = useFlipList<HTMLUListElement>(rows.map((row) => row.id).join(','))

  return (
    <div className={open ? 'today-drawer today-drawer--open' : 'today-drawer'} id="today-drawer">
      <div className="today-drawer__slide">
        <div className="today-drawer__clip">
          <section className="today" aria-label="Today">
            <h2 className="today__title">
              Today
              <img className="today__scribble" src={scribbleToday} alt="" width="41" height="3" />
            </h2>
            {counts && rows.length === 0 && <p className="today__empty">No beers yet</p>}
            <ul className="today__list" ref={listRef}>
              {rows.map((row) => (
                <li key={row.id} data-flip-key={row.id}>
                  <span className="today__name">{row.name}</span> <span className="today__count">{row.count}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
      <PuddleEdge />
      <button
        className="today-drawer__grey"
        type="button"
        aria-label="Close Today"
        tabIndex={open ? 0 : -1}
        onClick={onClose}
      />
    </div>
  )
}

/**
 * The bottom edge of the puddle, from edge to edge, with two bubbles. White
 * above the line (the drawer's paper), nothing below it. The wave stretches
 * with the screen; the line's weight and the bubbles don't.
 */
function PuddleEdge() {
  const wave =
    'M0 8C22 8 30 16 50 16C68 16 72 7 92 8C114 9 114 26 138 26C162 26 158 10 182 10C206 10 214 18 238 17C260 16 262 7 284 8C306 9 308 22 328 22C348 22 348 9 368 9C380 9 386 12 394 12'
  return (
    <div className="puddle-edge" aria-hidden="true">
      <svg className="puddle-edge__wave" viewBox="0 0 394 30" preserveAspectRatio="none">
        <path d={`${wave}V-1H0Z`} fill="var(--paper)" />
        <path d={wave} fill="none" stroke="var(--muted)" strokeWidth="1.8" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
      </svg>
      <svg className="puddle-edge__bubbles" fill="none" stroke="var(--muted)" strokeWidth="1.6">
        <circle cx="23.85%" cy="19" r="3.5" />
        <circle cx="76.9%" cy="24" r="2.4" />
      </svg>
    </div>
  )
}
