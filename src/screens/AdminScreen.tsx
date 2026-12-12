// Admin mode (README "Screens" and "Reveal & notification"), following the
// wireframes 4a to 4f (approved as a direction on 6 Dec 2026; polished once
// Billis uses it): Google sign-in, "use another Google account", the seasons
// with Reveal (confirm, "Finish Reveal" after a stop halfway, then the push
// steps), the group's invite link (4c) and who has joined. Each group has one
// admin (docs/PLAN.md section 11): only reachable from the profile menu on the
// admin's phones, and only the admin's account gets admin rights (the rules
// check the account on the group, not the name). Plain until it gets a design.

import { useState, type FormEvent } from 'react'
import { backend, useAdminView, type Member, type Person, type Season } from '../data'
import { timeLeftText } from '../lib/countdown'
import { isTestSeason, SEASON_TIME_ZONE, seasonName } from '../lib/seasons'

interface Props {
  member: Member
  seasons: Season[]
  people: Person[]
  now: number
  onBack: () => void
}

/** The text Billis sends from the Firebase console after Reveal. */
export const RECAP_NOTIFICATION_TEXT = 'Your recap is ready 🍺'

export function AdminScreen({ member, seasons, people, now, onBack }: Props) {
  const view = useAdminView(member.groupId, member.google)
  // The season whose Reveal is being confirmed (4d), if any.
  const [confirming, setConfirming] = useState<Season | null>(null)

  return (
    <main className="screen admin">
      <div className="screen__bar">
        <button className="text-button" type="button" onClick={confirming ? () => setConfirming(null) : onBack}>
          ‹ Back
        </button>
        <h1 className="title">
          Admin <span className="badge">admin</span>
        </h1>
      </div>

      {!member.google ? (
        <GoogleSignIn />
      ) : view.state === 'loading' ? (
        <p className="muted">Loading…</p>
      ) : view.state === 'not-admin' ? (
        <NotAdmin />
      ) : confirming ? (
        <ConfirmReveal groupId={member.groupId} season={confirming} onDone={() => setConfirming(null)} />
      ) : (
        <>
          <Seasons groupId={member.groupId} seasons={seasons} now={now} onReveal={setConfirming} />
          {view.inviteCode && <InviteLink code={view.inviteCode} />}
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
    <section className="admin__section admin__section--bottom">
      <p>Sign in with your Google account to use admin mode. This phone keeps its taps and name.</p>
      {error && <p className="error">{error}</p>}
      <button className="primary-button" type="button" onClick={signIn} disabled={busy}>
        {busy ? 'Signing in…' : 'Sign in with Google'}
      </button>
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
    <section className="admin__section admin__section--bottom">
      <p className="error">This Google account isn&apos;t the admin account.</p>
      {error && <p className="error">{error}</p>}
      <button className="secondary-button" type="button" onClick={switchAccount} disabled={busy}>
        {busy ? 'Switching…' : 'Use another Google account'}
      </button>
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
  const ended = now >= season.endsAt
  return (
    <div className="admin__card">
      <p>
        <strong>{seasonName(season)}</strong>
      </p>
      <p className="muted small">{seasonLine(season, now)}</p>
      {ended && season.status === 'open' && (
        <button className="primary-button" type="button" onClick={onReveal}>
          Reveal {confirmWord(season)}
        </button>
      )}
      {season.status === 'closed' && <FinishReveal groupId={groupId} season={season} />}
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
function ConfirmReveal({ groupId, season, onDone }: { groupId: string; season: Season; onDone: () => void }) {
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
      <p>
        <strong>This can&apos;t be undone:</strong>
      </p>
      <ul className="admin__bullets">
        <li>No more taps count for {seasonName(season)}, also late ones from phones that were offline.</li>
        <li>The recap is saved for good and everyone can open it.</li>
        <li>Then send the notification from the Firebase console.</li>
      </ul>
      <label className="muted small" htmlFor="reveal-confirm">
        Type &quot;{word}&quot; to confirm
      </label>
      <input
        id="reveal-confirm"
        className="text-input"
        value={typed}
        onChange={(event) => setTyped(event.target.value)}
        autoCapitalize="off"
        autoComplete="off"
      />
      {error && <p className="error">{error}</p>}
      <button className="primary-button" type="submit" disabled={busy || typed.trim().toLowerCase() !== word}>
        {busy ? 'Revealing…' : 'Reveal now'}
      </button>
      <button className="text-button" type="button" onClick={onDone} disabled={busy}>
        Cancel
      </button>
    </form>
  )
}

/** 4e: the cutoff happened but the recap wasn't saved. The same job finishes it. */
function FinishReveal({ groupId, season }: { groupId: string; season: Season }) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function finish() {
    setBusy(true)
    setError(null)
    setError(await runReveal(groupId, season.id))
    setBusy(false)
  }

  return (
    <>
      {error && <p className="error">{error}</p>}
      <button className="primary-button" type="button" onClick={finish} disabled={busy}>
        {busy ? 'Finishing…' : 'Finish Reveal'}
      </button>
    </>
  )
}

/** 4f: the one manual step left, the push from the Firebase console. */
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
      <p>
        <strong>Recap saved. Last step: send the notification.</strong>
      </p>
      <ol>
        <li>Open the Firebase console → Messaging.</li>
        <li>New campaign → Notifications.</li>
        <li>Title &quot;{RECAP_NOTIFICATION_TEXT}&quot;, target the web app, send now.</li>
        <li>It reaches every group&apos;s phones, so send it once both groups have revealed.</li>
        <li>
          Optional, so it opens the recap directly: Additional options → Custom data, key <code>recap</code>, value{' '}
          <code>{season.id}</code>.
        </li>
      </ol>
      <button className="secondary-button" type="button" onClick={() => copy('text', RECAP_NOTIFICATION_TEXT)}>
        {copied === 'text' ? 'Copied ✓' : 'Copy notification text'}
      </button>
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
      <p className="small">{link}</p>
      <button className="secondary-button" type="button" onClick={copy}>
        {copied ? 'Copied ✓' : 'Copy link'}
      </button>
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
        {sorted.map((person) => (
          <li key={person.id}>
            <span>{person.displayName}</span>
            <span className="muted small">
              {deviceCounts[person.id] ?? 0} {deviceCounts[person.id] === 1 ? 'phone' : 'phones'}
            </span>
          </li>
        ))}
      </ul>
    </section>
  )
}
