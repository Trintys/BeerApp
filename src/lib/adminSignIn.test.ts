import { describe, expect, it } from 'vitest'
import { checkAdminSignIn, type AdminSignInSteps } from './adminSignIn'

/** A Google sign-in that just happened, and what the database says about it. Records what gets done. */
function steps(facts: {
  isNew?: boolean
  codeGroup?: string | null
  adminOf?: string
  memberOf?: string | null
  checkFails?: boolean
}) {
  const done: string[] = []
  const fake: AdminSignInSteps = {
    async groupOfCode() {
      if (facts.checkFails) throw new Error('no signal')
      return facts.codeGroup === undefined ? 'gang' : facts.codeGroup
    },
    isAdminOf: async (groupId) => groupId === facts.adminOf,
    memberGroup: async () => facts.memberOf ?? null,
    createMember: async (groupId) => void done.push(`create member in ${groupId}`),
    deleteAccount: async () => void done.push('delete account'),
    signOut: async () => void done.push('sign out'),
  }
  return { done, run: () => checkAdminSignIn(fake, facts.isNew ?? false) }
}

describe('the admin signing in on the log-in page', () => {
  it("lets the group's admin back in on the member record they already have", async () => {
    const { run, done } = steps({ adminOf: 'gang', memberOf: 'gang' })
    expect(await run()).toBe('in')
    expect(done).toEqual([])
  })

  it('makes the member record if the admin has none', async () => {
    const { run, done } = steps({ adminOf: 'gang', memberOf: null })
    expect(await run()).toBe('in')
    expect(done).toEqual(['create member in gang'])
  })

  it('deletes a login Google just created, which can never be an admin', async () => {
    const { run, done } = steps({ isNew: true })
    expect(await run()).toBe('not-admin')
    expect(done).toEqual(['delete account'])
  })

  it('signs out an existing account that is not this group\'s admin, and keeps it', async () => {
    const { run, done } = steps({ adminOf: 'other-gang', memberOf: 'other-gang' })
    expect(await run()).toBe('not-admin')
    expect(done).toEqual(['sign out'])
  })

  it('refuses an admin whose member record is in another group', async () => {
    const { run, done } = steps({ adminOf: 'gang', memberOf: 'other-gang' })
    expect(await run()).toBe('not-admin')
    expect(done).toEqual(['sign out'])
  })

  it('refuses when the group code opens no group', async () => {
    const { run, done } = steps({ codeGroup: null, adminOf: 'gang' })
    expect(await run()).toBe('not-admin')
    expect(done).toEqual(['sign out'])
  })

  it('leaves nobody half signed in when the check itself fails', async () => {
    const { run, done } = steps({ checkFails: true })
    await expect(run()).rejects.toThrow('no signal')
    expect(done).toEqual(['sign out'])
  })
})
