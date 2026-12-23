// Which Install screen a browser tab gets (README "Screens": install first, on
// every system, with a quiet "Continue in the browser"). Worked out from the
// browser's user agent, so it's a best guess: the escape covers any miss.

export type InstallScreen =
  /** 1e: iPhone/iPad Safari: ••• → Share → Add to Home Screen. */
  | 'ios-safari'
  /** 1e2: iPhone Chrome or Edge: Share in the address bar → Add to Home Screen. */
  | 'ios-chrome-edge'
  /** 1h: Android and laptops: the browser's own install prompt, or its menu. */
  | 'browser-install'
  /** 1f: inside an app (WhatsApp, Instagram, …) or a browser that can't install. */
  | 'open-elsewhere'

export interface Device {
  userAgent: string
  /** navigator.maxTouchPoints: an iPad asking for the desktop site says "Macintosh". */
  maxTouchPoints: number
}

export function isApple(device: Device): boolean {
  return /iPhone|iPad|iPod/.test(device.userAgent) || (/Macintosh/.test(device.userAgent) && device.maxTouchPoints > 1)
}

export function installScreenFor(device: Device): InstallScreen {
  const ua = device.userAgent
  // Apps that open links in their own browser (Facebook, Messenger, Instagram, …).
  const inApp = /FBAN|FBAV|FB_IAB|Instagram|Line\/|Twitter|Snapchat|MicroMessenger|Viber|WhatsApp/i.test(ua)
  if (isApple(device)) {
    if (inApp) return 'open-elsewhere'
    if (/CriOS|EdgiOS/.test(ua)) return 'ios-chrome-edge'
    if (/FxiOS/.test(ua)) return 'open-elsewhere'
    // Real browsers say "Safari/"; an app's built-in browser usually doesn't.
    if (!/Safari\//.test(ua)) return 'open-elsewhere'
    return 'ios-safari'
  }
  // "; wv)" marks an Android app's built-in browser.
  if (inApp || /; wv\)/.test(ua)) return 'open-elsewhere'
  return 'browser-install'
}

/** Running as the installed app (home screen icon), not a browser tab: never shows the Install screen. */
export function isStandalone(): boolean {
  return window.matchMedia('(display-mode: standalone)').matches || (navigator as { standalone?: boolean }).standalone === true
}

const CONTINUED_KEY = 'happy-new-beer:install-continued'

/**
 * "Continue in the browser" on the Install screen (README "Screens"):
 * remembered on this browser so it doesn't ask again (admin and testing on a
 * laptop, anyone who prefers the tab). Cleared by nothing in the app; a
 * phone that then installs after all just gets a second, harmless icon.
 */
export function installContinued(): boolean {
  return localStorage.getItem(CONTINUED_KEY) === 'yes'
}

export function continueInBrowser(): void {
  localStorage.setItem(CONTINUED_KEY, 'yes')
}
