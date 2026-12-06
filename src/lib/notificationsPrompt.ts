// "Not now" on the Allow notifications screen (wireframe 1d), remembered on
// this phone so the screen doesn't come back.

const DISMISSED_KEY = 'happy-new-beer:notifications-not-now'

export function notificationsDismissed(): boolean {
  return localStorage.getItem(DISMISSED_KEY) === 'yes'
}

export function dismissNotifications(): void {
  localStorage.setItem(DISMISSED_KEY, 'yes')
}
