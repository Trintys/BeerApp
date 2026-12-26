// The group code on the joining screens (README "Joining", Figma section 267:849).
import { createElement, type FunctionComponent } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { afterEach, describe, expect, it, vi } from 'vitest'

// The screen only needs `backend` when Join is pressed; the real one would start Firebase.
vi.mock('../data', () => ({ backend: {} }))

// Loaded by path, because the tests' TypeScript config has no JSX (the screens are .tsx).
type Component<P> = FunctionComponent<P>
const { GroupCodeCard } = await vi.importActual<{ GroupCodeCard: Component<{ code: string }> }>('../components/GroupCode')
const { InstallScreen } = await vi.importActual<{ InstallScreen: Component<{ inviteCode: string | null; onContinue: () => void }> }>(
  './InstallScreen',
)
const { JoinScreen } = await vi.importActual<{ JoinScreen: Component<{ inviteCode: string | null }> }>('./JoinScreen')

const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1'
const ANDROID = 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Mobile Safari/537.36'
const HINT = 'If the app asks for a group code, paste this one.'

afterEach(() => vi.unstubAllGlobals())

const install = (userAgent: string, inviteCode: string | null) => {
  vi.stubGlobal('navigator', { userAgent, maxTouchPoints: 5 })
  return renderToStaticMarkup(createElement(InstallScreen, { inviteCode, onContinue: () => {} }))
}

describe('Install screen', () => {
  it.each([
    ['iPhone', IPHONE],
    ['Android', ANDROID],
  ])('shows the group code with Copy code on %s', (_, userAgent) => {
    const html = install(userAgent, 'k7Qm2xPa9d')
    expect(html).toContain(HINT)
    expect(html).toContain('k7Qm2xPa9d')
    expect(html).toContain('Copy code')
    expect(html.indexOf('Copy code')).toBeLessThan(html.indexOf('Continue in the browser'))
  })

  it('shows no code block when this phone has no code', () => {
    const html = install(IPHONE, null)
    expect(html).not.toContain(HINT)
    expect(html).not.toContain('Copy code')
  })
})

describe('Log-in page', () => {
  const join = (inviteCode: string | null) => renderToStaticMarkup(createElement(JoinScreen, { inviteCode }))

  it('offers to paste the group code when opened without one', () => {
    const html = join(null)
    expect(html).toContain('Group code')
    expect(html).toContain('placeholder="Type or paste it"')
    expect(html).toContain('Paste the code')
    expect(html).not.toContain('Invite code')
  })

  it('has nothing to paste when the link already filled the code', () => {
    const html = join('k7Qm2xPa9d')
    expect(html).toContain('Group code')
    expect(html).toContain('Filled from your link')
    expect(html).not.toContain('Paste the code')
  })
})

describe('Admin group code card', () => {
  it('shows the code, then Copy code before Copy link', () => {
    const html = renderToStaticMarkup(createElement(GroupCodeCard, { code: 'k7Qm2xPa9d' }))
    expect(html).toContain('Group code')
    expect(html).toContain('k7Qm2xPa9d')
    expect(html).toContain('The link carries it. Friends can also paste the code.')
    expect(html.indexOf('Copy code')).toBeGreaterThan(-1)
    expect(html.indexOf('Copy link')).toBeGreaterThan(html.indexOf('Copy code'))
  })
})
