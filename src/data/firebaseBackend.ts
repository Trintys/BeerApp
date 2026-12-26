// The real backend: Firebase Auth + Firestore, either live or on the local Emulator.
// Data model and flows: docs/PLAN.md sections 3 and 4.

import { initializeApp } from 'firebase/app'
import {
  connectAuthEmulator,
  deleteUser,
  getAdditionalUserInfo,
  getAuth,
  GoogleAuthProvider,
  linkWithPopup,
  onAuthStateChanged,
  signInAnonymously,
  signInWithCredential,
  signInWithPopup,
  signOut,
  unlink,
  type User,
} from 'firebase/auth'
import {
  collection,
  connectFirestoreEmulator,
  doc,
  getDoc,
  getDocFromServer,
  getDocsFromServer,
  increment,
  initializeFirestore,
  onSnapshot,
  persistentLocalCache,
  query,
  where,
  persistentMultipleTabManager,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  waitForPendingWrites,
  writeBatch,
  type DocumentData,
  type Firestore,
  type FirestoreError,
  type Unsubscribe,
} from 'firebase/firestore'
import { EMULATOR_PORTS, EMULATOR_PROJECT_ID, FCM_VAPID_KEY, firebaseConfig, SENDER_URL } from '../config/firebase'
import { AdminNameError, checkAdminSignIn } from '../lib/adminSignIn'
import { correctedNow, offsetFromRoundTrip, saveClockOffsetMs } from '../lib/clock'
import { athensDay } from '../lib/days'
import { buildRecap, type RecapSnapshot } from '../lib/recap'
import { tidyName, toPersonId } from '../lib/names'
import type { SendReport } from '../lib/groupMessage'
import type { AdminView, Backend, DayCounts, Device, Member, Person, PushStatus, Season } from './types'

/** Reveal ends a running season by moving its end to "now" only if it has at least this long to go. */
const END_MARGIN_MS = 60_000

/** A clock measurement slower than this is too imprecise to keep. */
const MAX_CLOCK_ROUND_TRIP_MS = 5_000

export function createFirebaseBackend({ useEmulators }: { useEmulators: boolean }): Backend {
  const app = initializeApp(
    useEmulators ? { ...firebaseConfig, projectId: EMULATOR_PROJECT_ID } : firebaseConfig,
  )
  const auth = getAuth(app)
  // The persistent cache keeps taps in the phone's storage (IndexedDB) until
  // they sync, and shows them in the total immediately (README "Offline").
  const db = initializeFirestore(app, {
    localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }),
  })

  if (useEmulators) {
    // Use the page's host, so a phone on the same Wi-Fi can reach the laptop's emulator.
    const host = location.hostname
    connectAuthEmulator(auth, `http://${host}:${EMULATOR_PORTS.auth}`, { disableWarnings: true })
    connectFirestoreEmulator(db, host, EMULATOR_PORTS.firestore)
  }

  async function syncClock(): Promise<void> {
    const user = auth.currentUser
    if (!user || !navigator.onLine) return
    try {
      // Write the server's time, then read it back from the server. The
      // server stamps it somewhere between sending and the confirmation.
      const ref = doc(db, 'timeSync', user.uid)
      const sentAt = Date.now()
      await setDoc(ref, { at: serverTimestamp() })
      const confirmedAt = Date.now()
      if (confirmedAt - sentAt > MAX_CLOCK_ROUND_TRIP_MS) return
      const serverAt = ((await getDocFromServer(ref)).get('at') as Timestamp).toMillis()
      saveClockOffsetMs(offsetFromRoundTrip(sentAt, serverAt, confirmedAt))
    } catch (error) {
      // No signal or a hiccup: keep the last saved offset and try next time.
      console.warn('[clock] could not measure the offset', error)
    }
  }

  /** This phone's push address (FCM token), or null if push can't work here. */
  async function pushToken(): Promise<string | null> {
    // The messaging code is only loaded on phones that use it.
    const { getMessaging, getToken } = await import('firebase/messaging')
    const registration = await serviceWorkerReady()
    if (!registration) return null
    return getToken(getMessaging(app), { vapidKey: FCM_VAPID_KEY, serviceWorkerRegistration: registration })
  }

  /** Saves the push address on this phone's member record (the rules allow only that field). */
  async function savePushToken(member: Member, token: string): Promise<void> {
    // Includes the group, so a phone that rejoined a group saves it again on its new record.
    const saved = `${member.groupId} ${member.uid} ${token}`
    if (localStorage.getItem(PUSH_TOKEN_KEY) === saved) return
    await updateDoc(doc(db, 'members', member.uid), { fcmToken: token })
    localStorage.setItem(PUSH_TOKEN_KEY, saved)
  }

  // Linking this phone's login to Google doesn't change who is signed in, so
  // Firebase doesn't announce it; these re-check the session by hand.
  const sessionRefreshers = new Set<() => void>()
  // True while an admin's Google sign-in on the log-in page is being checked:
  // the screens mustn't log in as an account that may be refused a moment later.
  let checkingAdmin = false

  return {
    watchSession(onChange) {
      let stopMember: (() => void) | undefined
      let stopGroup: (() => void) | undefined
      const stopListeners = () => {
        stopGroup?.()
        stopGroup = undefined
        stopMember?.()
        stopMember = undefined
      }
      const handleUser = (user: User | null) => {
        stopListeners()
        if (checkingAdmin) return
        if (!user) {
          onChange({ state: 'guest' })
          return
        }
        // Signed in: we're a member as long as our member document exists (a
        // phone from before groups only has a device document, so it joins a
        // group again). Right after joining, wait until the server has
        // confirmed it; asking for members-only data before that is refused.
        stopMember = keepListening((onError) =>
          onSnapshot(
            doc(db, 'members', user.uid),
            { includeMetadataChanges: true },
            (snapshot) => {
              if (snapshot.metadata.hasPendingWrites) return
              stopGroup?.()
              stopGroup = undefined
              const personId = snapshot.get('personId')
              const groupId = snapshot.get('groupId')
              if (!snapshot.exists() || typeof personId !== 'string' || typeof groupId !== 'string') {
                onChange({ state: 'guest' })
                return
              }
              const google = user.providerData.some((provider) => provider.providerId === 'google.com')
              // The group says who its admin is (README "Admin mode").
              stopGroup = keepListening((onGroupError) =>
                onSnapshot(
                  doc(db, 'groups', groupId),
                  (group) =>
                    onChange({
                      state: 'member',
                      uid: user.uid,
                      groupId,
                      personId,
                      groupName: (group.get('name') as string | undefined) ?? 'your group',
                      admin: group.get('adminUid') === user.uid,
                      google,
                    }),
                  onGroupError,
                ),
              )
            },
            onError,
          ),
        )
      }
      const refresh = () => handleUser(auth.currentUser)
      sessionRefreshers.add(refresh)
      const stopAuth = onAuthStateChanged(auth, handleUser)
      return () => {
        sessionRefreshers.delete(refresh)
        stopListeners()
        stopAuth()
      }
    },

    watchSeasons(groupId, onChange) {
      return keepListening((onError) =>
        onSnapshot(
          collection(db, 'groups', groupId, 'seasons'),
          (snapshot) => onChange(snapshot.docs.map((d) => toSeason(d.id, d.data({ serverTimestamps: 'estimate' })))),
          onError,
        ),
      )
    },

    watchPeople(groupId, onChange) {
      return keepListening((onError) =>
        onSnapshot(
          collection(db, 'groups', groupId, 'people'),
          (snapshot) =>
            onChange(snapshot.docs.map((d): Person => ({ id: d.id, displayName: d.get('displayName') }))),
          onError,
        ),
      )
    },

    watchDay(groupId, seasonId, dayId, onChange) {
      return keepListening((onError) =>
        onSnapshot(
          doc(db, 'groups', groupId, 'seasons', seasonId, 'days', dayId),
          (snapshot) => onChange((snapshot.get('counts') as DayCounts | undefined) ?? {}),
          onError,
        ),
      )
    },

    syncClock,

    async signInWithGoogle() {
      const provider = new GoogleAuthProvider()
      provider.setCustomParameters({ prompt: 'select_account' })
      const user = auth.currentUser
      if (!user) {
        await signInWithPopup(auth, provider)
      } else {
        try {
          await linkWithPopup(user, provider)
        } catch (error) {
          const code = (error as { code?: string }).code
          if (code === 'auth/provider-already-linked') {
            // Already signed in with Google on this phone: nothing to do.
          } else if (code === 'auth/credential-already-in-use') {
            // The Google account is already linked from another phone: sign in
            // as that account here too (same admin, same person).
            const credential = GoogleAuthProvider.credentialFromError(error as never)
            if (!credential) throw error
            await signInWithCredential(auth, credential)
          } else {
            throw error
          }
        }
      }
      await auth.currentUser?.reload()
      sessionRefreshers.forEach((refresh) => refresh())
    },

    async switchGoogleAccount() {
      const user = auth.currentUser
      if (user?.providerData.some((provider) => provider.providerId === GoogleAuthProvider.PROVIDER_ID)) {
        // The phone's login stays (with its taps and name); only Google is detached.
        await unlink(user, GoogleAuthProvider.PROVIDER_ID)
        sessionRefreshers.forEach((refresh) => refresh())
      }
      await this.signInWithGoogle()
    },

    async signInAsAdmin(name, inviteCode) {
      const provider = new GoogleAuthProvider()
      provider.setCustomParameters({ prompt: 'select_account' })
      checkingAdmin = true
      try {
        // Sign in, never link to the login Join just made: a refused account
        // must not stay tied to this phone. Nothing is awaited before this.
        const result = await signInWithPopup(auth, provider)
        const { user } = result
        const personId = toPersonId(name)
        const codeGroup = async () => {
          const groupId = (await getDocFromServer(doc(db, 'invites', inviteCode))).get('groupId')
          return typeof groupId === 'string' ? groupId : null
        }
        return await checkAdminSignIn(
          {
            groupOfCode: codeGroup,
            async isAdminOf(groupId) {
              try {
                return (await getDocFromServer(doc(db, 'groups', groupId))).get('adminUid') === user.uid
              } catch (error) {
                // Only a member or the admin may read a group, so a refusal is a no.
                if ((error as { code?: string }).code === 'permission-denied') return false
                throw error
              }
            },
            async memberGroup() {
              const member = await getDocFromServer(doc(db, 'members', user.uid))
              return (member.get('groupId') as string | undefined) ?? null
            },
            async createMember(groupId) {
              await setDoc(doc(db, 'members', user.uid), { groupId, personId, inviteCode })
              await createPersonIfMissing(db, groupId, personId, tidyName(name))
            },
            deleteAccount: () => deleteUser(user),
            signOut: () => signOut(auth),
          },
          getAdditionalUserInfo(result)?.isNewUser ?? false,
        )
      } finally {
        checkingAdmin = false
        sessionRefreshers.forEach((refresh) => refresh())
      }
    },

    watchAdmin(groupId, onChange) {
      onChange({ state: 'loading' })
      let inviteCode: string | null = null
      let devices: Device[] | null = null
      let stopped = false
      const send = () => {
        if (!stopped && devices) onChange({ state: 'admin', devices, inviteCode })
      }
      // The group's invite code, for the Invite link card (4c). Admin only.
      getDoc(doc(db, 'groups', groupId, 'private', 'invite'))
        .then((snapshot) => {
          inviteCode = (snapshot.get('code') as string | undefined) ?? null
          send()
        })
        .catch(() => {})
      // Only the group's admin may list its members (firestore.rules), so a
      // refusal means this account isn't the admin.
      const stop = onSnapshot(
        query(collection(db, 'members'), where('groupId', '==', groupId)),
        (snapshot) => {
          devices = snapshot.docs.map((d): Device => ({
            uid: d.id,
            personId: d.get('personId'),
            fcmToken: (d.get('fcmToken') as string | undefined) ?? null,
          }))
          send()
        },
        (error) => {
          if (error.code !== 'permission-denied') console.warn('[admin] could not load members', error)
          onChange({ state: 'not-admin' } satisfies AdminView)
        },
      )
      return () => {
        stopped = true
        stop()
      }
    },

    // The sender reads the live database, so it can't serve the Emulator.
    canSendMessages: !useEmulators && SENDER_URL !== '',

    async sendGroupMessage(groupId, text) {
      if (!navigator.onLine) return { ok: false, reason: 'offline' }
      let response: Response
      try {
        const idToken = await auth.currentUser!.getIdToken()
        response = await fetch(SENDER_URL, {
          method: 'POST',
          headers: { Authorization: `Bearer ${idToken}`, 'Content-Type': 'application/json' },
          body: JSON.stringify({ groupId, text }),
        })
        if (response.ok) return { ok: true, ...((await response.json()) as SendReport) }
      } catch (error) {
        console.warn('[message] no answer from the sender', error)
        return { ok: false, reason: 'unknown' }
      }
      console.warn('[message] the sender refused', response.status)
      return { ok: false, reason: 'refused' }
    },

    async reveal(groupId, seasonId) {
      if (!navigator.onLine) throw new Error('No signal. Reveal needs to be online.')
      // 1. Make sure this phone's own queued taps have reached the server.
      await waitForPendingWrites(db)
      const seasonRef = doc(db, 'groups', groupId, 'seasons', seasonId)
      const season = await getDocFromServer(seasonRef)
      const status = season.get('status')
      if (status === 'revealed') return
      // 2. The hard cutoff: from now on the server refuses taps for this season.
      //    A season that's still running ends right now, in the same write
      //    (22 Dec 2026), so there's nothing to edit in the console first. One
      //    that has already ended keeps its end date. A margin keeps a tiny clock
      //    difference from asking the rules for something they'd refuse.
      if (status === 'open') {
        const endsAt = (season.get('endsAt') as Timestamp).toMillis()
        const stillRunning = endsAt - correctedNow() > END_MARGIN_MS
        await updateDoc(seasonRef, stillRunning ? { status: 'closed', endsAt: serverTimestamp() } : { status: 'closed' })
      }
      // 3. The whole tap log and everyone's names, from the server, not the cache.
      const [taps, people] = await Promise.all([
        getDocsFromServer(collection(seasonRef, 'taps')),
        getDocsFromServer(collection(db, 'groups', groupId, 'people')),
      ])
      const recap = buildRecap(
        taps.docs.map((tap) => ({
          personId: tap.get('personId') as string,
          tappedAt: (tap.get('tappedAt') as Timestamp).toMillis(),
        })),
        people.docs.map((person) => ({ id: person.id, displayName: person.get('displayName') as string })),
      )
      // 4. The frozen recap and "revealed" together; the rules require both.
      const batch = writeBatch(db)
      batch.set(doc(seasonRef, 'recap', 'final'), { ...recap, revealedAt: serverTimestamp() })
      batch.update(seasonRef, { status: 'revealed' })
      await batch.commit()
    },

    async loadRecap(groupId, seasonId) {
      // getDoc asks the server and falls back to the phone's cache offline.
      const snapshot = await getDoc(doc(db, 'groups', groupId, 'seasons', seasonId, 'recap', 'final'))
      if (!snapshot.exists()) throw new Error(`No recap saved for ${seasonId} yet.`)
      const data = snapshot.data()
      return { total: data.total, people: data.people, taps: data.taps } as RecapSnapshot
    },

    async pushStatus(): Promise<PushStatus> {
      // The Emulator's demo project has no push, and without the key nothing can subscribe.
      if (useEmulators || !FCM_VAPID_KEY || !('Notification' in window)) return 'unsupported'
      const { isSupported } = await import('firebase/messaging')
      if (!(await isSupported())) return 'unsupported'
      if (Notification.permission === 'granted') return 'on'
      if (Notification.permission === 'denied') return 'blocked'
      return 'ask'
    },

    async enablePush(member) {
      // Ask first, straight from the tap: iPhone refuses a prompt that comes later.
      const permission = await Notification.requestPermission()
      if (permission !== 'granted') return permission === 'denied' ? 'blocked' : 'ask'
      const token = await pushToken()
      if (!token) return 'unsupported'
      await savePushToken(member, token)
      return 'on'
    },

    async refreshPush(member) {
      try {
        if ((await this.pushStatus()) !== 'on') return
        const token = await pushToken()
        if (token) await savePushToken(member, token)
      } catch (error) {
        console.warn('[push] could not refresh the push address', error)
      }
    },

    async join(name, inviteCode) {
      const user = auth.currentUser ?? (await signInAnonymously(auth)).user
      // The first clock measurement happens while joining, which is always online.
      await syncClock()
      const personId = toPersonId(name)
      // 1. The invite code says which group it opens (one code per group).
      const invite = await getDocFromServer(doc(db, 'invites', inviteCode))
      const groupId = invite.get('groupId')
      if (typeof groupId !== 'string') throw new Error('Not a valid invite code.')
      // 2. The member document proves we have a valid invite for that group (checked by the rules).
      try {
        await setDoc(doc(db, 'members', user.uid), { groupId, personId, inviteCode })
      } catch (error) {
        // The code is right and the name is well formed, so the only thing the
        // rules can still refuse is a reserved name: an admin's.
        if ((error as { code?: string }).code === 'permission-denied') throw new AdminNameError()
        throw error
      }
      // 3. Rejoining with the same name reuses the existing person, so stats don't split.
      await createPersonIfMissing(db, groupId, personId, tidyName(name))
    },

    tap(member, seasonId, tappedAt) {
      // One batch: the tap document, the +1 on the season and the +1 on that
      // day's record (Today). The rules only accept the tap and the season +1
      // together, and a day +1 only with a tap. Batches queue offline;
      // transactions don't.
      const seasonRef = doc(db, 'groups', member.groupId, 'seasons', seasonId)
      const day = athensDay(tappedAt)
      const tapRef = doc(collection(seasonRef, 'taps'))
      const batch = writeBatch(db)
      batch.set(tapRef, {
        personId: member.personId,
        uid: member.uid,
        tappedAt: Timestamp.fromMillis(tappedAt),
        serverAt: serverTimestamp(),
      })
      batch.update(seasonRef, { total: increment(1), lastTapId: tapRef.id })
      // Merge, so the day's first beer creates the record and later ones add to it.
      batch.set(
        doc(seasonRef, 'days', day.id),
        {
          startsAt: Timestamp.fromMillis(day.startsAt),
          endsAt: Timestamp.fromMillis(day.endsAt),
          counts: { [member.personId]: increment(1) },
        },
        { merge: true },
      )
      batch.commit().catch((error: unknown) => {
        // Only happens if the server rejects the tap (e.g. after the hard cutoff).
        console.warn('[tap] rejected by the server', error)
      })
    },
  }
}

const LISTEN_RETRY_MS = 2000

/** The last push address saved for this phone, so it's only written when it changes. */
const PUSH_TOKEN_KEY = 'happy-new-beer:push-token'

/** The app's service worker (src/sw.ts), or null if it isn't running (e.g. `npm run dev`). */
async function serviceWorkerReady(): Promise<ServiceWorkerRegistration | null> {
  if (!('serviceWorker' in navigator)) return null
  const timeout = new Promise<null>((resolve) => setTimeout(() => resolve(null), 10_000))
  return Promise.race([navigator.serviceWorker.ready, timeout])
}

/**
 * A Firestore listener that starts again after an error instead of stopping for
 * good (Firestore ends a listener on its first error, e.g. a brief "not a member yet").
 */
function keepListening(start: (onError: (error: FirestoreError) => void) => Unsubscribe): Unsubscribe {
  let stopped = false
  let retryTimer: ReturnType<typeof setTimeout> | undefined
  let stopListener: Unsubscribe = () => {}

  const run = () => {
    stopListener = start((error) => {
      console.warn('[firestore] listener stopped, retrying', error.code)
      retryTimer = setTimeout(() => {
        if (!stopped) run()
      }, LISTEN_RETRY_MS)
    })
  }
  run()

  return () => {
    stopped = true
    clearTimeout(retryTimer)
    stopListener()
  }
}

async function createPersonIfMissing(
  db: Firestore,
  groupId: string,
  personId: string,
  displayName: string,
): Promise<void> {
  const personRef = doc(db, 'groups', groupId, 'people', personId)
  if ((await getDoc(personRef)).exists()) return
  try {
    await setDoc(personRef, { displayName, joinedAt: serverTimestamp() })
  } catch (error) {
    // Someone else with the same name joined at the same moment: same person.
    if (!(await getDoc(personRef)).exists()) throw error
  }
}

function toSeason(id: string, data: DocumentData): Season {
  return {
    id,
    status: data.status,
    startsAt: (data.startsAt as Timestamp).toMillis(),
    endsAt: (data.endsAt as Timestamp).toMillis(),
    total: data.total ?? 0,
  }
}
