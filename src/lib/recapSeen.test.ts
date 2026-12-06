import { beforeEach, describe, expect, test } from 'vitest'
import { hasSeenRecap, markRecapSeen } from './recapSeen'

const store = new Map<string, string>()
globalThis.localStorage = {
  getItem: (key: string) => store.get(key) ?? null,
  setItem: (key: string, value: string) => void store.set(key, value),
} as Storage

describe('recaps seen on this phone (the dot on 👤)', () => {
  beforeEach(() => store.clear())

  test('a recap is unseen until opened', () => {
    expect(hasSeenRecap('2027')).toBe(false)
    markRecapSeen('2027')
    expect(hasSeenRecap('2027')).toBe(true)
    expect(hasSeenRecap('phone-tests')).toBe(false)
  })

  test('broken storage counts as nothing seen', () => {
    store.set('happy-new-beer:recaps-seen', 'not json')
    expect(hasSeenRecap('2027')).toBe(false)
  })
})
