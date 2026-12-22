// iPhones and iPads use a manifest without start_url (vite.config.ts,
// appleManifest), so an icon added from the invite link keeps the code.
// Android and laptops keep start_url, which Chrome needs to offer the install;
// they don't need the code in the icon, because their installed app shares the
// browser's storage, where the code is remembered (src/lib/invite.ts).

import { isApple } from './lib/install'

export function selectAppleManifest() {
  if (!isApple({ userAgent: navigator.userAgent, maxTouchPoints: navigator.maxTouchPoints })) return
  const link = document.querySelector<HTMLLinkElement>('link[rel="manifest"]')
  if (link) link.href = '/manifest-apple.webmanifest'
}
