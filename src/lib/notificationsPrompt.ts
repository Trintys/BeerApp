// The rules for reminding a phone that doesn't have notifications on (README
// "Notifications: never required, but hard to miss"), and the "Not now" on the
// Allow notifications screen (wireframe 1d), remembered on this phone so that
// screen doesn't come back.

import { isApple, type Device } from './install'
import type { PushStatus } from '../data/types'

/** 'turn-on': the banner and menu row. 'get-app': an iPhone tab can't get any. */
export type Reminder = 'turn-on' | 'get-app' | null

/**
 * What to remind this phone about. `push` is null while it's still being
 * checked, so a phone that has notifications on never sees a flash of anything.
 */
export function reminderFor(push: PushStatus | null, device: Device, installed: boolean): Reminder {
  if (push === null || push === 'on') return null
  if (isApple(device) && !installed) return 'get-app'
  return push === 'unsupported' ? null : 'turn-on'
}

/** Which "turn them on yourself" steps to show (Figma N5, N6, and a browser version). */
export type Steps = 'iphone' | 'android' | 'browser'

export function stepsFor(device: Device, installed: boolean): Steps {
  if (installed && isApple(device)) return 'iphone'
  if (installed && /Android/.test(device.userAgent)) return 'android'
  return 'browser'
}

const DISMISSED_KEY = 'happy-new-beer:notifications-not-now'

export function notificationsDismissed(): boolean {
  return localStorage.getItem(DISMISSED_KEY) === 'yes'
}

export function dismissNotifications(): void {
  localStorage.setItem(DISMISSED_KEY, 'yes')
}
