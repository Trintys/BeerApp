// Picks the screen from the current state. There's no router: see
// docs/PLAN.md "Screen selection".

import { useState } from 'react'
import { useClockSync, useNow, usePeople, useSeasons, useSession } from './data'
import { findCurrentSeason, findNextSeason, findPreviousSeason } from './lib/seasons'
import { AdminScreen } from './screens/AdminScreen'
import { CounterScreen } from './screens/CounterScreen'
import { JoinScreen } from './screens/JoinScreen'
import { MessageScreen } from './screens/MessageScreen'
import { StartsInScreen } from './screens/StartsInScreen'

export function App() {
  const session = useSession()
  const isMember = session.state === 'member'
  const seasons = useSeasons(isMember)
  const people = usePeople(isMember)
  const now = useNow()
  useClockSync(isMember)
  const [showAdmin, setShowAdmin] = useState(false)

  if (session.state === 'loading') return <MessageScreen title="Loading…" />
  if (session.state === 'guest') return <JoinScreen inviteCode={inviteCodeFromUrl()} />
  if (!seasons) return <MessageScreen title="Loading…" />

  if (showAdmin) {
    return (
      <AdminScreen member={session} seasons={seasons} people={people ?? []} now={now} onBack={() => setShowAdmin(false)} />
    )
  }

  const current = findCurrentSeason(seasons, now)
  if (!current) return <StartsInScreen nextSeason={findNextSeason(seasons, now)} now={now} />

  const previous = findPreviousSeason(seasons, now)
  const recapComing = previous && previous.status !== 'revealed' ? previous : undefined
  return (
    <CounterScreen
      member={session}
      season={current}
      seasons={seasons}
      people={people ?? []}
      recapComing={recapComing}
      now={now}
      onOpenAdmin={() => setShowAdmin(true)}
    />
  )
}

/** The invite link is `…/j/<code>` (the older `…/join?code=<code>` works too). */
function inviteCodeFromUrl(): string | null {
  const shortLink = location.pathname.match(/^\/j\/([A-Za-z0-9-]+)\/?$/)
  return shortLink?.[1] ?? new URLSearchParams(location.search).get('code')
}
