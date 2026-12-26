import { describe, expect, it } from 'vitest'
import { inviteCodeFromLocation, inviteCodeFromText, inviteCodeToFill, rememberInviteCode } from './invite'

describe('inviteCodeFromLocation', () => {
  it('reads the short link', () => {
    expect(inviteCodeFromLocation('/j/Ab3-xY9kQ2', '')).toBe('Ab3-xY9kQ2')
    expect(inviteCodeFromLocation('/j/Ab3xY9kQ2z/', '')).toBe('Ab3xY9kQ2z')
  })
  it('reads the older ?code= link', () => {
    expect(inviteCodeFromLocation('/join', '?code=abc123')).toBe('abc123')
  })
  it('has nothing at the plain address', () => {
    expect(inviteCodeFromLocation('/', '')).toBeNull()
  })
})

describe('inviteCodeFromText', () => {
  it('takes a bare code, with spaces around it', () => {
    expect(inviteCodeFromText('  Ab3xY9kQ2z ')).toBe('Ab3xY9kQ2z')
  })
  it('takes a pasted link, with or without https://', () => {
    expect(inviteCodeFromText('https://happynewbeeer.web.app/j/Ab3xY9kQ2z')).toBe('Ab3xY9kQ2z')
    expect(inviteCodeFromText('happynewbeeer.web.app/j/Ab3xY9kQ2z')).toBe('Ab3xY9kQ2z')
    expect(inviteCodeFromText('https://happynewbeeer.web.app/join?code=abc')).toBe('abc')
  })
  it('refuses empty text, a link without a code and other text', () => {
    expect(inviteCodeFromText('   ')).toBeNull()
    expect(inviteCodeFromText('https://happynewbeeer.web.app/')).toBeNull()
    expect(inviteCodeFromText('my code is abc')).toBeNull()
  })
})

const memory = () => {
  const values = new Map<string, string>()
  return { getItem: (key: string) => values.get(key) ?? null, setItem: (key: string, value: string) => void values.set(key, value) }
}

describe('inviteCodeToFill', () => {
  it('uses the code in the address and remembers it', () => {
    const storage = memory()
    expect(inviteCodeToFill(storage, '/j/abc123', '')).toBe('abc123')
    expect(inviteCodeToFill(storage, '/', '')).toBe('abc123')
  })
  it('has nothing when no link was ever opened', () => {
    expect(inviteCodeToFill(memory(), '/', '')).toBeNull()
  })
  it('a newer link wins', () => {
    const storage = memory()
    inviteCodeToFill(storage, '/j/old', '')
    expect(inviteCodeToFill(storage, '/j/new', '')).toBe('new')
  })
})

describe('rememberInviteCode', () => {
  // The Install screen comes before Join, so the code has to be saved when the
  // link opens: an installed Android app then finds it at the plain address.
  it('saves the code of an invite link, for the installed app to fill in', () => {
    const storage = memory()
    rememberInviteCode(storage, '/j/abc123', '')
    expect(inviteCodeToFill(storage, '/', '')).toBe('abc123')
  })

  it('keeps the saved code when the address has none', () => {
    const storage = memory()
    rememberInviteCode(storage, '/j/abc123', '')
    rememberInviteCode(storage, '/', '')
    expect(inviteCodeToFill(storage, '/', '')).toBe('abc123')
  })
})
