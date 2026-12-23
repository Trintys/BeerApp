// Admin mode (README "Screens" and "Reveal & notification"), following the
// wireframes 4a to 4f (approved as a direction on 6 Dec 2026; polished once
// Billis uses it): Google sign-in, "use another Google account", the seasons
// with Reveal (confirm, "Finish Reveal" after a stop halfway, then the push
// steps), the group's invite link (4c) and who has joined. Each group has one
// admin (docs/PLAN.md section 11): only reachable from the profile menu on the
// admin's phones, and only the admin's account gets admin rights (the rules
// check the account on the group, not the name). UI v1 frames 4a to 4f (Figma
// 196:702 to 196:851): only the look changed; the sign-in flow and Reveal stay
// as they were.

import { useState, type FormEvent } from 'react'
import { InkBox } from '../components/ink/InkBox'
import { InkButton } from '../components/ink/InkButton'
import { InkField } from '../components/ink/InkField'
import { BackLink, InkCircle, InkRule } from '../components/ink/pieces'
import { backend, useAdminView, type Device, type Member, type Person, type Season } from '../data'
import { timeLeftText } from '../lib/countdown'
import { findNextSeason, isTestSeason, SEASON_TIME_ZONE, seasonName } from '../lib/seasons'

interface Props {
  member: Member
  seasons: Season[]
  people: Person[]
  now: number
  onBack: () => void
}

/** The text Billis sends from the Firebase console after Reveal. */
export const RECAP_NOTIFICATION_TITLE = 'Happy New Beer'
export const RECAP_NOTIFICATION_TEXT = 'Your recap is ready 🍺'

export function AdminScreen({ member, seasons, people, now, onBack }: Props) {
  const view = useAdminView(member.groupId, member.google)
  // The season whose Reveal is being confirmed (4d), if any.
  const [confirming, setConfirming] = useState<Season | null>(null)

  return (
    <main className="screen admin screen-fade">
      <BackLink onClick={confirming ? () => setConfirming(null) : onBack} />
      <h1 className="t-title admin__title">
        Admin{' '}
        <span className="admin__tag">
          <InkBox seed="admin-tag" fill="marker" stroke={2} radius={2} />
          <span>ADMIN</span>
        </span>
      </h1>

      {!member.google ? (
        <GoogleSignIn />
      ) : view.state === 'loading' ? (
        <p className="t-body soft">Loading…</p>
      ) : view.state === 'not-admin' ? (
        <NotAdmin />
      ) : confirming ? (
        <ConfirmReveal
          groupId={member.groupId}
          season={confirming}
          nextSeason={findNextSeason(seasons, now)}
          now={now}
          onDone={() => setConfirming(null)}
        />
      ) : (
        <>
          <Seasons groupId={member.groupId} seasons={seasons} now={now} onReveal={setConfirming} />
          {view.inviteCode && <InviteLink code={view.inviteCode} />}
          <MessageGroup devices={view.devices} people={people} />
          <Joined people={people} deviceCounts={countDevices(view.devices.map((d) => d.personId))} />
        </>
      )}
    </main>
  )
}

/** 4a: first time only, per phone. Links this phone's login to Google. */
function GoogleSignIn() {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function signIn() {
    setBusy(true)
    setError(null)
    try {
      await backend.signInWithGoogle()
    } catch (signInError) {
      console.warn('[admin] Google sign-in failed', signInError)
      setError("Couldn't sign in with Google. On an iPhone, try admin mode in a normal Safari tab.")
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="admin__section">
      <p className="t-body">Sign in with your Google account to use admin mode. This phone keeps its taps and name.</p>
      {error && <p className="error">{error}</p>}
      <InkButton onClick={signIn} disabled={busy}>
        {busy ? 'Signing in…' : 'Sign in with Google'}
      </InkButton>
    </section>
  )
}

/** 4b: signed in with a Google account that isn't this group's admin. */
function NotAdmin() {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function switchAccount() {
    setBusy(true)
    setError(null)
    try {
      await backend.switchGoogleAccount()
    } catch (switchError) {
      console.warn('[admin] switching Google account failed', switchError)
      setError("Couldn't switch accounts. Try again, or use a normal browser tab.")
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="admin__section">
      <p className="t-body admin__flag">This Google account isn&apos;t the admin account.</p>
      {error && <p className="error">{error}</p>}
      <InkButton kind="secondary" onClick={switchAccount} disabled={busy}>
        {busy ? 'Switching…' : 'Use another Google account'}
      </InkButton>
    </section>
  )
}

/** 4c: seasons first (the only action lives there). */
interface SeasonsProps {
  groupId: string
  seasons: Season[]
  now: number
  onReveal: (season: Season) => void
}

function Seasons({ groupId, seasons, now, onReveal }: SeasonsProps) {
  const sorted = [...seasons].sort((a, b) => a.startsAt - b.startsAt)
  // The push steps only matter right after a Reveal: show them on the latest revealed season.
  const latestRevealed = sorted.filter((season) => season.status === 'revealed').at(-1)
  return (
    <section className="admin__section">
      <h2 className="admin__heading">Seasons</h2>
      <ul className="admin__list">
        {sorted.map((season) => (
          <li key={season.id}>
            <SeasonCard
              groupId={groupId}
              season={season}
              now={now}
              showPushSteps={season === latestRevealed}
              onReveal={() => onReveal(season)}
            />
          </li>
        ))}
      </ul>
    </section>
  )
}

const dayFormat = new Intl.DateTimeFormat('en-GB', { timeZone: SEASON_TIME_ZONE, day: 'numeric', month: 'short' })

function seasonLine(season: Season, now: number): string {
  const beers = `${season.total.toLocaleString('en-US')} ${season.total === 1 ? 'beer' : 'beers'}`
  if (season.status === 'revealed') return `Revealed · ${beers}`
  if (season.status === 'closed') return 'Closed · recap not saved yet'
  if (now < season.startsAt) return `Starts ${dayFormat.format(season.startsAt)}`
  if (now < season.endsAt) return `Running · ${beers} · ${timeLeftText(season.endsAt - now)}`
  // The last day is the one just before endsAt (00:00 on 1 January).
  return `Ended ${dayFormat.format(season.endsAt - 1)} · ${beers} · waiting for Reveal`
}

/** What Billis types to confirm a Reveal: "test season" or the year. */
function confirmWord(season: Season): string {
  return isTestSeason(season) ? 'test season' : season.id
}

interface SeasonCardProps {
  groupId: string
  season: Season
  now: number
  showPushSteps: boolean
  onReveal: () => void
}

function SeasonCard({ groupId, season, now, showPushSteps, onReveal }: SeasonCardProps) {
  // Reveal can be pressed at any time once a season has started (22 Dec 2026):
  // on a running season it ends it right now; on an ended one it just reveals.
  const canReveal = season.status === 'open' && now >= season.startsAt
  const running = canReveal && now < season.endsAt
  const waiting = canReveal && !running
  // 4e: a Reveal that stopped halfway; its error shows in red on the card.
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function finish() {
    setBusy(true)
    setError(null)
    setError(await runReveal(groupId, season.id))
    setBusy(false)
  }

  return (
    <div className="admin__season">
      <div className="admin__card">
        {/* The season waiting for Reveal is a light marker wash, so the yellow
            Reveal button inside it still stands out (4c). */}
        <InkBox seed={`admin-${season.id}`} fill={waiting ? 'wash' : 'none'} radius={3} />
        <p className="t-heading">{seasonName(season)}</p>
        <p className="t-small soft">{seasonLine(season, now)}</p>
        {error && <p className="error">{error}</p>}
        {/* The action sits inside the season's box (Billis, 22 Dec 2026). */}
        {waiting && <InkButton onClick={onReveal}>Reveal {confirmWord(season)}</InkButton>}
        {/* A running season isn't waiting for anything, so its Reveal is the quieter button. */}
        {running && (
          <InkButton kind="secondary" onClick={onReveal}>
            Reveal {confirmWord(season)}
          </InkButton>
        )}
        {season.status === 'closed' && (
          <InkButton onClick={finish} disabled={busy}>
            {busy ? 'Finishing…' : 'Finish Reveal'}
          </InkButton>
        )}
      </div>
      {showPushSteps && <PushSteps season={season} />}
    </div>
  )
}

/** Reveal with its errors in plain words (4e: no signal, stopped halfway). */
async function runReveal(groupId: string, seasonId: string): Promise<string | null> {
  if (!navigator.onLine) return 'No signal. Reveal needs to be online.'
  try {
    await backend.reveal(groupId, seasonId)
    return null
  } catch (error) {
    console.warn('[admin] reveal failed', error)
    return error instanceof Error && error.message
      ? `Reveal stopped: ${error.message} Press it again to finish.`
      : "Reveal didn't finish. Press it again to finish."
  }
}

/** 4d: irreversible, so it says exactly what happens and needs the name typed. */
function ConfirmReveal({
  groupId,
  season,
  nextSeason,
  now,
  onDone,
}: {
  groupId: string
  season: Season
  nextSeason: Season | undefined
  now: number
  onDone: () => void
}) {
  // A running season is ended by Reveal itself, so say so first.
  const running = season.status === 'open' && now >= season.startsAt && now < season.endsAt
  const [typed, setTyped] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const word = confirmWord(season)

  async function reveal(event: FormEvent) {
    event.preventDefault()
    setBusy(true)
    setError(null)
    const problem = await runReveal(groupId, season.id)
    setBusy(false)
    // On an error, stay here with the message; Back shows the season card,
    // which offers "Finish Reveal" if the cutoff already happened (4e).
    if (problem) setError(problem)
    else onDone()
  }

  return (
    <form className="admin__section" onSubmit={reveal}>
      <h2 className="admin__heading">Reveal {seasonName(season)}</h2>
      <p className="t-heading">This can&apos;t be undone:</p>
      <ul className="admin__bullets t-body">
        {running && <li>{seasonName(season)} ends right now, not on its end date.</li>}
        <li>No more taps count for {seasonName(season)}, also late ones from phones that were offline.</li>
        {running && (
          <li>
            {nextSeason
              ? `Everyone sees "Starts in…" until ${seasonName(nextSeason)} begins on ${dayFormat.format(nextSeason.startsAt)}.`
              : 'No season is running until the next one is added.'}
          </li>
        )}
        <li>The recap is saved for good and everyone can open it.</li>
        <li>Then send the notification from the Firebase console.</li>
      </ul>
      <label className="t-label admin__confirm-label" htmlFor="reveal-confirm">
        Type &quot;{word}&quot; to confirm
      </label>
      <InkField
        id="reveal-confirm"
        value={typed}
        onChange={(event) => setTyped(event.target.value)}
        autoCapitalize="off"
        autoComplete="off"
      />
      {error && <p className="error">{error}</p>}
      {/* Faded until the typed name matches (4d). */}
      <InkButton type="submit" className="admin__reveal-now" disabled={busy || typed.trim().toLowerCase() !== word}>
        {busy ? 'Revealing…' : 'Reveal now'}
      </InkButton>
      <InkButton kind="quiet" className="admin__cancel" onClick={onDone} disabled={busy}>
        Cancel
      </InkButton>
    </form>
  )
}

/** 4f: the one manual step left, the push from the Firebase console. The steps
 *  follow the console's own campaign wizard (checked in the console, 22 Dec 2026);
 *  it reaches every group's phones at once, so send it once both groups have revealed. */
function PushSteps({ season }: { season: Season }) {
  const [copied, setCopied] = useState<string | null>(null)

  async function copy(label: string, text: string) {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(label)
    } catch {
      setCopied(null)
    }
  }

  return (
    <div className="admin__steps">
      <p className="t-heading">Recap saved. Last step: send the notification.</p>
      <ol className="t-body">
        <li>Firebase console → Messaging → Campaigns → New campaign → Notifications.</li>
        <li>It reaches every group&apos;s phones, so send it once both groups have revealed.</li>
        <li>
          Notification: title &quot;{RECAP_NOTIFICATION_TITLE}&quot;, text &quot;{RECAP_NOTIFICATION_TEXT}&quot;. Next.
        </li>
        <li>Target: stay on User segment, App &quot;Happy New Beer web&quot;. Next.</li>
        <li>Scheduling: Now. Next.</li>
        <li>
          Additional options → Custom data: key <code>recap</code>, value <code>{season.id}</code>. It makes the tap open
          the recap.
        </li>
        <li>Review and publish. It can arrive a few minutes late.</li>
      </ol>
      <InkButton kind="secondary" seed="copy-text" onClick={() => copy('text', RECAP_NOTIFICATION_TEXT)}>
        {copied === 'text' ? 'Copied ✓' : 'Copy notification text'}
      </InkButton>
      <InkButton kind="secondary" seed="copy-season" onClick={() => copy('season', season.id)}>
        {copied === 'season' ? 'Copied ✓' : 'Copy season id'}
      </InkButton>
    </div>
  )
}

/** 4c: the group's invite link to share, with Copy link (Triantafyllos, 11 Dec 2026). */
function InviteLink({ code }: { code: string }) {
  const [copied, setCopied] = useState(false)
  const link = `${location.origin}/j/${code}`

  async function copy() {
    try {
      await navigator.clipboard.writeText(link)
      setCopied(true)
    } catch {
      setCopied(false)
    }
  }

  return (
    <section className="admin__section">
      <h2 className="admin__heading">Invite link</h2>
      <p className="t-small soft">{link}</p>
      <InkButton kind="secondary" seed="copy-invite-link" onClick={copy}>
        {copied ? 'Copied ✓' : 'Copy link'}
      </InkButton>
    </section>
  )
}

/**
 * Message your group (admin only, docs/PLAN.md section 11, fix 9(b)): the
 * "recap ready" push above reaches every group's phones at once (the
 * console's campaign targets the whole app, not one group), so anything just
 * for this group goes out one phone at a time instead, pasted into the
 * Firebase console's "Send test message" with the phone's own address below.
 * This only prepares the message and copies it; nothing is sent from here.
 */
function MessageGroup({ devices, people }: { devices: Device[]; people: Person[] }) {
  const [title, setTitle] = useState('Happy New Beer')
  const [text, setText] = useState('')
  const [copied, setCopied] = useState<string | null>(null)
  const withToken = devices.filter((device) => device.fcmToken)
  const nameOf = (personId: string) => people.find((person) => person.id === personId)?.displayName ?? personId

  async function copy(label: string, value: string) {
    try {
      await navigator.clipboard.writeText(value)
      setCopied(label)
    } catch {
      setCopied(null)
    }
  }

  return (
    <section className="admin__section">
      <h2 className="admin__heading">Message your group</h2>
      <p className="t-small soft">
        Not the recap push, which reaches every group at once. For anything just for your own group, send it one phone
        at a time from the Firebase console&apos;s &quot;Send test message&quot;, with the phone&apos;s own address below.
      </p>
      <label className="t-label soft" htmlFor="message-title">
        Title
      </label>
      <InkField id="message-title" value={title} onChange={(event) => setTitle(event.target.value)} />
      <label className="t-label soft admin__message-label" htmlFor="message-text">
        Message
      </label>
      <InkField
        id="message-text"
        value={text}
        placeholder="What's up?"
        onChange={(event) => setText(event.target.value)}
      />
      <div className="admin__message-copy">
        <InkButton kind="secondary" seed="copy-message-title" onClick={() => copy('title', title)} disabled={!title}>
          {copied === 'title' ? 'Copied ✓' : 'Copy title'}
        </InkButton>
        <InkButton kind="secondary" seed="copy-message-text" onClick={() => copy('text', text)} disabled={!text}>
          {copied === 'text' ? 'Copied ✓' : 'Copy message'}
        </InkButton>
      </div>
      {withToken.length === 0 ? (
        <p className="t-small soft">Nobody in this group has notifications on yet.</p>
      ) : (
        <ul className="admin__message-tokens">
          {withToken.map((device) => (
            <li key={device.uid}>
              <span className="t-body">{nameOf(device.personId)}</span>
              <InkButton kind="secondary" seed={`copy-token-${device.uid}`} onClick={() => copy(device.uid, device.fcmToken!)}>
                {copied === device.uid ? 'Copied ✓' : 'Copy address'}
              </InkButton>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

function countDevices(personIds: string[]): Record<string, number> {
  const counts: Record<string, number> = {}
  for (const personId of personIds) counts[personId] = (counts[personId] ?? 0) + 1
  return counts
}

function Joined({ people, deviceCounts }: { people: Person[]; deviceCounts: Record<string, number> }) {
  const sorted = [...people].sort((a, b) => a.displayName.localeCompare(b.displayName))
  return (
    <section className="admin__section">
      <h2 className="admin__heading">Who has joined ({people.length})</h2>
      <ul className="admin__people">
        {sorted.map((person, i) => (
          <li key={person.id}>
            <InkCircle size={36} seed={`who-${person.id}`}>
              {person.displayName.slice(0, 1).toUpperCase()}
            </InkCircle>
            <span className="t-heading admin__person">{person.displayName}</span>
            <span className="t-small soft">
              {deviceCounts[person.id] ?? 0} {deviceCounts[person.id] === 1 ? 'phone' : 'phones'}
            </span>
            {i < sorted.length - 1 && <InkRule seed={`who-rule-${i}`} className="admin__rule" />}
          </li>
        ))}
      </ul>
    </section>
  )
}
