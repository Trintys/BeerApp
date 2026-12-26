/// <reference lib="webworker" />
// The app's one service worker (vite-plugin-pwa, injectManifest mode):
// caches the app so it opens without signal, and receives push notifications:
// "recap ready" (FCM, sent from the Firebase console; README "Reveal &
// notification") and the admin's group messages.

import { initializeApp } from 'firebase/app'
import { getMessaging } from 'firebase/messaging/sw'
import { cleanupOutdatedCaches, createHandlerBoundToURL, precacheAndRoute } from 'workbox-precaching'
import { NavigationRoute, registerRoute } from 'workbox-routing'
import { firebaseConfig } from './config/firebase'
import { groupMessageInPush } from './lib/groupMessage'

declare const self: ServiceWorkerGlobalScope

// Replaced at build time with the list of app files to cache.
precacheAndRoute(self.__WB_MANIFEST)
cleanupOutdatedCaches()

// Any page (e.g. an invite link /j/<code>) opens the cached app when offline.
registerRoute(new NavigationRoute(createHandlerBoundToURL('index.html')))

// A new version takes over as soon as it's installed.
self.addEventListener('install', () => void self.skipWaiting())
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()))

// ---- Push

// A notification sent with the custom data `recap = <seasonId>` opens that
// recap straight away (/?recap=<seasonId>). Added before Firebase's own click
// handler, which would otherwise just open the app.
self.addEventListener('notificationclick', (event) => {
  const recap = (event.notification.data as { FCM_MSG?: { data?: { recap?: unknown } } } | null)?.FCM_MSG?.data?.recap
  if (typeof recap !== 'string' || !recap) return
  event.stopImmediatePropagation()
  event.notification.close()
  event.waitUntil(openApp(`/?recap=${encodeURIComponent(recap)}`))
})

async function openApp(path: string): Promise<void> {
  const url = new URL(path, self.location.origin).href
  const windows = await self.clients.matchAll({ type: 'window', includeUncontrolled: true })
  const open = windows.find((client) => new URL(client.url).origin === self.location.origin)
  if (open) {
    await open.focus()
    await open.navigate(url)
  } else {
    await self.clients.openWindow(url)
  }
}

// "Message your group" (worker/sender.ts): shown here even while the app is
// open, which Firebase's own handler wouldn't do. Added before Firebase's push
// handler, so it doesn't also get these.
self.addEventListener('push', (event) => {
  let payload: unknown = null
  try {
    payload = event.data?.json()
  } catch {
    return
  }
  const message = groupMessageInPush(payload)
  if (!message) return
  event.stopImmediatePropagation()
  event.waitUntil(
    self.registration.showNotification(message.title, {
      body: message.body,
      icon: '/icons/icon-cheers-192.png',
      data: { kind: 'group-message' },
    }),
  )
})

// Tapping one brings the app forward, or opens it.
self.addEventListener('notificationclick', (event) => {
  if ((event.notification.data as { kind?: unknown } | null)?.kind !== 'group-message') return
  event.stopImmediatePropagation()
  event.notification.close()
  event.waitUntil(
    self.clients
      .matchAll({ type: 'window', includeUncontrolled: true })
      .then((windows) => (windows[0] ? windows[0].focus() : self.clients.openWindow('/'))),
  )
})

// Firebase shows notifications that arrive while the app is closed or in the
// background (the Firebase console sends a title and a text).
getMessaging(initializeApp(firebaseConfig))
