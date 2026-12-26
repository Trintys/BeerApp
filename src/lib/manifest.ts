// Which web app manifest a browser gets, linked by script (main.tsx), never
// written in the HTML: iPhones read the first manifest link a page has and
// ignore later changes, so a link in the HTML can't be swapped.
//
// iPhones and iPads get a manifest without start_url (vite.config.ts), so a
// home-screen icon opens the address it was added from: added from the invite
// link, it keeps the code. Android and laptops keep start_url, which Chrome
// needs to offer the install; they don't need the code in the icon, because
// their installed app shares the browser's storage, where the code is
// remembered (invite.ts).

import { isApple, type Device } from './install'

export function manifestHref(device: Device): string {
  return isApple(device) ? '/manifest-apple.webmanifest' : '/manifest.webmanifest'
}

export function linkManifest(): void {
  const link = document.createElement('link')
  link.rel = 'manifest'
  link.href = manifestHref({ userAgent: navigator.userAgent, maxTouchPoints: navigator.maxTouchPoints })
  document.head.append(link)
}
