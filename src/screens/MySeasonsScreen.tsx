// My seasons (README "Screens", wireframes 3g and 3h): the seasons to switch
// between, the live one and every ended one, newest first. Picking one swaps
// the season the app shows (Billis, 3 Dec 2026); it doesn't open the recap.

import type { Season } from '../data'
import { seasonName } from '../lib/seasons'

interface Props {
  seasons: Season[]
  /** The season the app shows right now. */
  shownSeasonId: string | undefined
  now: number
  onPick: (season: Season) => void
  onBack: () => void
}

export function MySeasonsScreen({ seasons, shownSeasonId, now, onPick, onBack }: Props) {
  // Seasons that haven't started yet aren't listed: there's nothing to see.
  const started = seasons.filter((season) => season.startsAt <= now).sort((a, b) => b.startsAt - a.startsAt)
  const anyEnded = started.some((season) => season.endsAt <= now)

  return (
    <main className="screen seasons">
      <div className="screen__bar">
        <button className="text-button" type="button" onClick={onBack}>
          ‹ Back
        </button>
        <h1 className="title">My seasons</h1>
      </div>

      <ul className="seasons__list">
        {started.map((season) => (
          <li key={season.id}>
            <button
              className="season-row"
              type="button"
              aria-current={season.id === shownSeasonId ? 'true' : undefined}
              onClick={() => onPick(season)}
            >
              <span>
                <strong className="season-row__name">{seasonName(season)}</strong>
                <span className="muted small">
                  {season.total.toLocaleString('en-US')} beers · {seasonState(season, now)}
                </span>
              </span>
              <span aria-hidden="true">›</span>
            </button>
          </li>
        ))}
      </ul>

      {!anyEnded && <p className="muted">No recaps yet. Your first one arrives on 1 January.</p>}
    </main>
  )
}

function seasonState(season: Season, now: number): string {
  if (now < season.endsAt) return 'now'
  return season.status === 'revealed' ? 'recap ready' : 'ended'
}
