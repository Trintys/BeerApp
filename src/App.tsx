// Picks the screen from the current state. There's no router: see
// docs/PLAN.md "Screen selection".

import { useState } from 'react'
import { useClockSync, useNow, usePeople, usePush, useSeasons, useSession } from './data'
import { continueInBrowser, installContinued, isStandalone } from './lib/install'
import { inviteCodeToFill } from './lib/invite'
import { notificationsDismissed } from './lib/notificationsPrompt'
import { hasSeenRecap, markRecapSeen } from './lib/recapSeen'
import { findCurrentSeason, findNextSeason } from './lib/seasons'
import { AdminScreen } from './screens/AdminScreen'
import { CounterScreen } from './screens/CounterScreen'
import { InstallScreen } from './screens/InstallScreen'
import { JoinScreen } from './screens/JoinScreen'
import { MessageScreen } from './screens/MessageScreen'
import { MySeasonsScreen } from './screens/MySeasonsScreen'
import { NotificationsScreen } from './screens/NotificationsScreen'
import { RecapScreen } from './screens/RecapScreen'
import { StartsInScreen } from './screens/StartsInScreen'

type Overlay = { kind: 'none' } | { kind: 'seasons' } | { kind: 'admin' } | { kind: 'recap'; seasonId: string }

export function App() {
  const session = useSession()
  const isMember = session.state === 'member'
  const groupId = isMember ? session.groupId : null
  const seasons = useSeasons(groupId)
  const people = usePeople(groupId)
  const now = useNow()
  useClockSync(isMember)
  const [push, setPush] = usePush(isMember ? session : null)
  // The push notification can link straight to a recap: /?recap=<seasonId>.
  const [overlay, setOverlay] = useState<Overlay>(overlayFromUrl)
  // An ended season picked in My seasons; undefined = the live season.
  const [pickedSeasonId, setPickedSeasonId] = useState<string>()
  // Bumped when a recap gets opened, so the dot on 👤 updates.
  const [, setSeenCount] = useState(0)
  // Install first (README "Screens"): shown once per browser, before Join,
  // unless already installed or "Continue in the browser" was chosen before.
  const [pastInstall, setPastInstall] = useState(() => isStandalone() || installContinued())

  if (session.state === 'loading') return <MessageScreen title="Loading…" />
  if (session.state === 'guest') {
    const inviteCode = inviteCodeToFill(localStorage, location.pathname, location.search)
    if (!pastInstall) {
      return (
        <InstallScreen
          inviteCode={inviteCode}
          onContinue={() => {
            continueInBrowser()
            setPastInstall(true)
          }}
        />
      )
    }
    return <JoinScreen inviteCode={inviteCode} />
  }
  if (!seasons) return <MessageScreen title="Loading…" />

  const close = () => setOverlay({ kind: 'none' })

  // Right after joining (and once on phones that joined before this existed):
  // ask for notifications, where this phone can get them (wireframe 1d).
  if (push === 'ask' && !notificationsDismissed()) {
    return <NotificationsScreen member={session} onDone={setPush} />
  }

  if (overlay.kind === 'admin') {
    return <AdminScreen member={session} seasons={seasons} people={people ?? []} now={now} onBack={close} />
  }

  if (overlay.kind === 'recap') {
    const season = seasons.find((s) => s.id === overlay.seasonId)
    // Only a revealed season has a recap; anything else (an old link) goes back.
    if (season?.status === 'revealed') {
      const onOpened = () => {
        markRecapSeen(season.id)
        setSeenCount((n) => n + 1)
      }
      return <RecapScreen season={season} member={session} onOpened={onOpened} onClose={close} />
    }
  }

  const current = findCurrentSeason(seasons, now)
  // A picked season that is running again (or never ended) is just the live one.
  const picked = seasons.find((s) => s.id === pickedSeasonId && s.endsAt <= now)
  const shown = picked ?? current

  if (overlay.kind === 'seasons') {
    return (
      <MySeasonsScreen
        seasons={seasons}
        shownSeasonId={shown?.id}
        now={now}
        onPick={(season) => {
          setPickedSeasonId(season.endsAt <= now ? season.id : undefined)
          close()
        }}
        onBack={close}
      />
    )
  }

  const unseenRecap = seasons.some((s) => s.status === 'revealed' && !hasSeenRecap(s.id))
  const openSeasons = () => setOverlay({ kind: 'seasons' })
  const openAdmin = () => setOverlay({ kind: 'admin' })

  if (!shown) {
    return (
      <StartsInScreen
        member={session}
        nextSeason={findNextSeason(seasons, now)}
        now={now}
        unseenRecap={unseenRecap}
        onOpenSeasons={openSeasons}
        onOpenAdmin={openAdmin}
      />
    )
  }

  return (
    <CounterScreen
      member={session}
      season={shown}
      live={shown === current}
      seasons={seasons}
      people={people ?? []}
      now={now}
      unseenRecap={unseenRecap}
      onOpenSeasons={openSeasons}
      onOpenAdmin={openAdmin}
      onOpenRecap={(seasonId) => setOverlay({ kind: 'recap', seasonId })}
    />
  )
}

/**
 * `/?recap=<seasonId>` (a link in the "recap ready" notification) opens that
 * recap. Read once when the app starts, then removed from the address.
 */
const overlayFromUrl: Overlay = (() => {
  const seasonId = new URLSearchParams(location.search).get('recap')
  if (!seasonId) return { kind: 'none' }
  history.replaceState(null, '', location.pathname)
  return { kind: 'recap', seasonId }
})()
