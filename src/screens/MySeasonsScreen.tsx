// My seasons (README "Screens", UI v1 frames 3g and 3h, Figma 195:701 and
// 195:717): the seasons to switch between, the live one and every ended one,
// newest first. Picking one swaps the season the app shows (Billis, 3 Dec
// 2026); it doesn't open the recap. The season showing now sits on the marker.
//
// Each row is two short lines so it never wraps, even on a 320 px phone (22 Dec
// 2026): the season's name alone on top ("2026 · test season", "2027"), and
// underneath its state and beers ("recap ready · 214 beers"). The marker shows
// which one is open, so there's no "showing now" text.
//
// While no season is running (Starts in… is the live screen), the coming season
// is the first row, so there's a way back from an ended season to Starts in…
// (Billis, 22 Dec 2026). Picking it shows Starts in… again.

import calendar from '../assets/ui/calendar.svg'
import calendarMarker from '../assets/ui/calendar-marker.svg'
import chevron from '../assets/ui/chevron.svg'
import { InkBox } from '../components/ink/InkBox'
import { BackLink } from '../components/ink/pieces'
import type { Season } from '../data'
import { startsInText } from '../lib/countdown'
import { findNextSeason, seasonName } from '../lib/seasons'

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
  // Only while nothing is running, and only when there's an ended season to leave.
  const coming = anyEnded && !started.some((season) => now < season.endsAt) ? findNextSeason(seasons, now) : undefined

  return (
    <main className="screen seasons screen-fade">
      <BackLink onClick={onBack} />
      <h1 className="t-title">My seasons</h1>

      {anyEnded ? (
        <ul className="seasons__list">
          {coming && (
            <li>
              <button
                className={!shownSeasonId ? 'season-row season-row--shown' : 'season-row'}
                type="button"
                aria-current={!shownSeasonId ? 'true' : undefined}
                onClick={() => onPick(coming)}
              >
                <InkBox seed={`season-${coming.id}`} fill={!shownSeasonId ? 'marker' : 'none'} radius={3} />
                <span className="season-row__text">
                  <span className="t-heading season-row__name">{seasonName(coming)}</span>
                  <span className="t-small soft">starts {startsInText(coming.startsAt - now)}</span>
                </span>
                <img className="season-row__chevron" src={chevron} alt="" width="10.5" height="18.5" />
              </button>
            </li>
          )}
          {started.map((season) => {
            const live = now < season.endsAt
            const shown = season.id === shownSeasonId
            const beers = `${season.total.toLocaleString('en-US')} ${season.total === 1 ? 'beer' : 'beers'}`
            return (
              <li key={season.id}>
                <button
                  className={shown ? 'season-row season-row--shown' : 'season-row'}
                  type="button"
                  aria-current={shown ? 'true' : undefined}
                  onClick={() => onPick(season)}
                >
                  <InkBox seed={`season-${season.id}`} fill={shown ? 'marker' : 'none'} radius={3} />
                  <span className="season-row__text">
                    <span className="t-heading season-row__name">{seasonName(season)}</span>
                    <span className="t-small soft season-row__status">
                      {live && <span className="season-row__live" aria-hidden="true" />}
                      {seasonState(season, now)} · {beers}
                      {live ? ' so far' : ''}
                    </span>
                  </span>
                  <img className="season-row__chevron" src={chevron} alt="" width="10.5" height="18.5" />
                </button>
              </li>
            )
          })}
        </ul>
      ) : (
        <div className="seasons__empty">
          <span className="seasons__calendar" aria-hidden="true">
            <img className="seasons__calendar-marker" src={calendarMarker} alt="" />
            <img src={calendar} alt="" />
            <span className="seasons__calendar-month">JAN</span>
            <span className="seasons__calendar-day">1</span>
          </span>
          <p className="t-heading">No recaps yet.</p>
          <p className="t-body soft">Your first one arrives on 1 January.</p>
        </div>
      )}
    </main>
  )
}

function seasonState(season: Season, now: number): string {
  if (now < season.endsAt) return 'live'
  return season.status === 'revealed' ? 'recap ready' : 'ended'
}
