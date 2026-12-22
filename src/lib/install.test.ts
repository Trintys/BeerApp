import { describe, expect, it } from 'vitest'
import { installScreenFor } from './install'

const phone = (userAgent: string) => ({ userAgent, maxTouchPoints: 5 })
const laptop = (userAgent: string) => ({ userAgent, maxTouchPoints: 0 })

const IOS_SAFARI =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 18_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Mobile/15E148 Safari/604.1'
const IOS_CHROME =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 18_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/131.0.6778.73 Mobile/15E148 Safari/604.1'
const IOS_EDGE =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 18_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 EdgiOS/131.0.2903.56 Mobile/15E148 Safari/605.1.15'
const IOS_FIREFOX =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 18_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) FxiOS/133.0 Mobile/15E148 Safari/605.1.15'
const IOS_INSTAGRAM =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 18_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Instagram 360.0.0.0 (iPhone15,2; iOS 18_6; en_US)'
const IOS_WEBVIEW =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 18_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148'
const IPAD_DESKTOP =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Safari/605.1.15'
const ANDROID_CHROME =
  'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36'
const ANDROID_SAMSUNG =
  'Mozilla/5.0 (Linux; Android 14; SM-S911B) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/26.0 Chrome/122.0.0.0 Mobile Safari/537.36'
const ANDROID_WEBVIEW =
  'Mozilla/5.0 (Linux; Android 14; Pixel 8; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/131.0.0.0 Mobile Safari/537.36'
const ANDROID_FACEBOOK = `${ANDROID_WEBVIEW} [FB_IAB/FB4A;FBAV/490.0.0.0;]`
const WINDOWS_CHROME =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'

describe('installScreenFor', () => {
  it('iPhone Safari gets the Safari steps (1e)', () => {
    expect(installScreenFor(phone(IOS_SAFARI))).toBe('ios-safari')
  })
  it('an iPad asking for the desktop site is still an Apple tablet', () => {
    expect(installScreenFor(phone(IPAD_DESKTOP))).toBe('ios-safari')
  })
  it('iPhone Chrome and Edge get their own steps (1e2)', () => {
    expect(installScreenFor(phone(IOS_CHROME))).toBe('ios-chrome-edge')
    expect(installScreenFor(phone(IOS_EDGE))).toBe('ios-chrome-edge')
  })
  it('iPhone Firefox, in-app browsers and bare web views get "open elsewhere" (1f)', () => {
    expect(installScreenFor(phone(IOS_FIREFOX))).toBe('open-elsewhere')
    expect(installScreenFor(phone(IOS_INSTAGRAM))).toBe('open-elsewhere')
    expect(installScreenFor(phone(IOS_WEBVIEW))).toBe('open-elsewhere')
  })
  it('Android browsers and laptops get the install button (1h)', () => {
    expect(installScreenFor(phone(ANDROID_CHROME))).toBe('browser-install')
    expect(installScreenFor(phone(ANDROID_SAMSUNG))).toBe('browser-install')
    expect(installScreenFor(laptop(WINDOWS_CHROME))).toBe('browser-install')
  })
  it('a Mac laptop (no touch) is not mistaken for an iPad', () => {
    expect(installScreenFor(laptop(IPAD_DESKTOP))).toBe('browser-install')
  })
  it('Android in-app browsers get "open elsewhere" (1f)', () => {
    expect(installScreenFor(phone(ANDROID_WEBVIEW))).toBe('open-elsewhere')
    expect(installScreenFor(phone(ANDROID_FACEBOOK))).toBe('open-elsewhere')
  })
})
