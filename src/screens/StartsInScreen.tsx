// Starts in… (README "Screens"): shown when no season is running yet.
// A countdown to the next season plus who has joined. No Start button.
// UI v1 frame "2 · Starts in…" (Figma 191:819): the countdown at the top, a big
// 0 on its swash with "beers. all of us." (kept here as in its wireframe), and
// who's in as initials in ink circles on the marker.
//
// It has the same 👤 menu as the counter, in the same spot (Billis, 22 Dec
// 2026): this screen can show for weeks, and My seasons (the ended test
// season's recap) and Admin (Reveal) are reached from that menu.

import { Countdown, InkCircle } from '../components/ink/pieces'
import { ProfileMenu } from '../components/ink/ProfileMenu'
import { NotificationBanner } from '../components/NotificationBanner'
import { usePeople, type Member, type Season } from '../data'
import { startsInText } from '../lib/countdown'
import type { Reminder } from '../lib/notificationsPrompt'

interface Props {
  member: Member
  nextSeason: Season | undefined
  now: number
  /** A revealed recap this phone hasn't opened yet: the dot on 👤. */
  unseenRecap: boolean
  onOpenSeasons: () => void
  /** Opens admin mode (only offered to the group's admin). */
  onOpenAdmin: () => void
  /** What to say about notifications being off, or null when there's nothing to. */
  reminder: Reminder
  /** The banner was closed with × (or "Not now") since the app was opened. */
  reminderHidden: boolean
  onReminder: () => void
  onHideReminder: () => void
}

export function StartsInScreen(props: Props) {
  const { member, nextSeason, now, unseenRecap, onOpenSeasons, onOpenAdmin, reminder } = props
  const people = usePeople(member.groupId)

  return (
    <main className="screen starts-in screen-fade">
      <div className="counter__bar">
        <Countdown>{nextSeason ? `Starts ${startsInText(nextSeason.startsAt - now)}` : 'No season yet'}</Countdown>
        <ProfileMenu
          showAdmin={member.admin}
          dot={unseenRecap}
          notificationsOff={reminder !== null}
          onNotifications={props.onReminder}
          onOpenSeasons={onOpenSeasons}
          onOpenAdmin={onOpenAdmin}
        />
      </div>
      <p className="starts-in__total">
        <span className="starts-in__number">
          <svg className="swash starts-in__swash" viewBox="0 0 100 39.86" preserveAspectRatio="none" aria-hidden="true">
            <path d="M0 6L50 2L100 0L98 39.86L48 38L2 39Z" fill="var(--marker)" />
          </svg>
          0
        </span>
      </p>
      <p className="t-body soft">beers. all of us.</p>
      {!nextSeason && <p className="t-small faint starts-in__note">The admin hasn’t scheduled the next season.</p>}

      {people && (
        <section className="starts-in__people" aria-label="Who's in">
          <h2 className="t-label">Who’s in · {people.length}</h2>
          <ul>
            {people.map((person) => (
              <li key={person.id} title={person.displayName} aria-label={person.displayName}>
                <InkCircle size={40} seed={person.id} marker>
                  {person.displayName.slice(0, 1).toUpperCase()}
                </InkCircle>
              </li>
            ))}
          </ul>
        </section>
      )}

      {reminder && !props.reminderHidden && (
        <NotificationBanner kind={reminder} place="bottom" onAction={props.onReminder} onDismiss={props.onHideReminder} />
      )}
    </main>
  )
}
