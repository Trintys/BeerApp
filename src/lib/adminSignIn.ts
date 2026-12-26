// The admin's way back in from the log-in page (README "Joining", DESIGN-NOTES
// "Admin log-in by name"): after a reinstall the admin's name is reserved, so
// Join offers Google sign-in. The name only decides whether that button shows.
// This is what happens once Google has signed someone in: only the group's
// admin stays signed in, and the security rules enforce the same thing.

/** Thrown by join() when the group code is right but the name is an admin's. */
export class AdminNameError extends Error {
  constructor() {
    super("That's the admin's name.")
    this.name = 'AdminNameError'
  }
}

export interface AdminSignInSteps {
  /** The group the typed code opens, or null. */
  groupOfCode(): Promise<string | null>
  isAdminOf(groupId: string): Promise<boolean>
  /** The group on this account's member record, or null if it has none. */
  memberGroup(): Promise<string | null>
  createMember(groupId: string): Promise<void>
  deleteAccount(): Promise<void>
  signOut(): Promise<void>
}

export type AdminSignInResult = 'in' | 'not-admin'

/** `isNew`: Google sign-in has just created this login. */
export async function checkAdminSignIn(steps: AdminSignInSteps, isNew: boolean): Promise<AdminSignInResult> {
  try {
    // A login that didn't exist a moment ago can't be an admin. Leaving it would
    // tie that Google account to a login that isn't one, and a later "Sign in
    // with Google" in Admin would switch the phone to it.
    if (isNew) {
      await steps.deleteAccount()
      return 'not-admin'
    }
    const groupId = await steps.groupOfCode()
    if (groupId !== null && (await steps.isAdminOf(groupId))) {
      // The old login's member record is normally still there, with the name and beers.
      const memberOf = await steps.memberGroup()
      if (memberOf === null) await steps.createMember(groupId)
      if (memberOf === null || memberOf === groupId) return 'in'
    }
    await steps.signOut()
    return 'not-admin'
  } catch (error) {
    // Never leave a phone signed in with an account that wasn't checked.
    await steps.signOut()
    throw error
  }
}
