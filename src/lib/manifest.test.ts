import { describe, expect, it } from 'vitest'
import { manifestHref } from './manifest'

const device = (userAgent: string, maxTouchPoints = 5) => ({ userAgent, maxTouchPoints })

describe('manifestHref', () => {
  it('gives iPhones and iPads the manifest without start_url', () => {
    expect(manifestHref(device('Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) Safari/604.1'))).toBe('/manifest-apple.webmanifest')
    expect(manifestHref(device('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Safari/605.1'))).toBe('/manifest-apple.webmanifest')
  })

  it('gives Android and laptops the manifest Chrome can install from', () => {
    expect(manifestHref(device('Mozilla/5.0 (Linux; Android 14; Pixel 8) Chrome/140.0 Mobile Safari/537.36'))).toBe('/manifest.webmanifest')
    expect(manifestHref(device('Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/140.0 Safari/537.36', 0))).toBe('/manifest.webmanifest')
  })
})
