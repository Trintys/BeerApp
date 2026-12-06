/// <reference lib="webworker" />
// The app's one service worker (vite-plugin-pwa, injectManifest mode):
// caches the app so it opens without signal, and receives the "recap ready"
// push notification (FCM, sent from the Firebase console; README "Reveal &
// notification").

import { initializeApp } from 'firebase/app'
import { getMessaging } from 'firebase/messaging/sw'
import { cleanupOutdatedCaches, createHandlerBoundToURL, precacheAndRoute } from 'workbox-precaching'
import { NavigationRoute, registerRoute } from 'workbox-routing'
import { firebaseConfig } from './config/firebase'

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

// Firebase shows notifications that arrive while the app is closed or in the
// background (the Firebase console sends a title and a text).
getMessaging(initializeApp(firebaseConfig))
