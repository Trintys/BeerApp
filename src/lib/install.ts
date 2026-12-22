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
