import { describe, expect, it } from 'vitest'
import { reminderFor, stepsFor } from './notificationsPrompt'

const phone = (userAgent: string) => ({ userAgent, maxTouchPoints: 5 })
const IPHONE = phone('Mozilla/5.0 (iPhone; CPU iPhone OS 18_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Mobile/15E148 Safari/604.1')
const ANDROID = phone('Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36')
const LAPTOP = { userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36', maxTouchPoints: 0 }

describe('reminderFor: what a phone without notifications is told', () => {
  it('says nothing while the phone is still being checked', () => {
    expect(reminderFor(null, IPHONE, false)).toBeNull()
    expect(reminderFor(null, ANDROID, true)).toBeNull()
  })

  it('says nothing to a phone that already has notifications on', () => {
    expect(reminderFor('on', IPHONE, true)).toBeNull()
    expect(reminderFor('on', ANDROID, true)).toBeNull()
    expect(reminderFor('on', LAPTOP, false)).toBeNull()
  })

  it('offers to turn them on when the app can ask, or was told no', () => {
    expect(reminderFor('ask', ANDROID, true)).toBe('turn-on')
    expect(reminderFor('blocked', ANDROID, false)).toBe('turn-on')
    expect(reminderFor('blocked', IPHONE, true)).toBe('turn-on')
  })

  it('sends an iPhone still in a browser tab to get the app', () => {
    expect(reminderFor('unsupported', IPHONE, false)).toBe('get-app')
  })

  it('says nothing where notifications cannot work at all', () => {
    expect(reminderFor('unsupported', IPHONE, true)).toBeNull()
    expect(reminderFor('unsupported', ANDROID, false)).toBeNull()
    expect(reminderFor('unsupported', LAPTOP, false)).toBeNull()
  })
})

describe('stepsFor: which "turn them on yourself" steps fit', () => {
  it('uses the phone settings steps in the installed app', () => {
    expect(stepsFor(IPHONE, true)).toBe('iphone')
    expect(stepsFor(ANDROID, true)).toBe('android')
  })

  it('uses the browser steps in a browser tab and on a laptop', () => {
    expect(stepsFor(ANDROID, false)).toBe('browser')
    expect(stepsFor(LAPTOP, false)).toBe('browser')
    expect(stepsFor(LAPTOP, true)).toBe('browser')
  })
})
