// Sets up a friend group (docs/PLAN.md section 11, "Two groups in 2027"):
// the group, its invite code and its one admin. Groups are made by hand with
// this script in v1 ("Start a new group" in the app is next version).
// Safe to run again: it only adds what's missing and never changes an
// existing invite code or admin.
//
// Run on Billis's laptop with the service-account key (see scripts/adminSdk.ts):
//
//   npm run setup-group -- --group <id> --name "<group name>" --admin <name> --key <key.json>
//       shows what it would do, writes nothing
//   ... --yes
//       does it
//
// The admin is the account ID of the admin's phone (Firebase console →
// Authentication → Users), given with --admin-uid, or found by itself once
// the admin has joined the group with their name. With it, the admin's name
// is reserved in the group, so nobody can join as them.
// Typical order:
//   1. setup-group (group + invite code; prints the invite link, which is
//      never written anywhere else);
//   2. the admin joins with that link on their phone, under their name;
//   3. setup-group again: it finds the admin's phone, sets it as admin and
//      reserves the name.
// If the admin's account ID is known already (Billis's phone keeps its ID),
// pass --admin-uid and it's done in one run.
//
// Optional: --invite <code> (default: a new random 10-character code),
// --emulator (the local Emulator; no key needed).

import { randomInt } from 'node:crypto'
import { parseArgs } from 'node:util'
import { Timestamp } from 'firebase-admin/firestore'
import { toPersonId, tidyName, nameProblem } from '../src/lib/names'
import { connect } from './adminSdk'

const { values } = parseArgs({
  options: {
    group: { type: 'string' },
    name: { type: 'string' },
    admin: { type: 'string' },
    'admin-uid': { type: 'string' },
    invite: { type: 'string' },
    key: { type: 'string' },
    emulator: { type: 'boolean', default: false },
    yes: { type: 'boolean', default: false },
  },
})

const groupId = values.group
const adminName = values.admin
if (!groupId || !/^[a-z0-9-]{2,30}$/.test(groupId) || !adminName || nameProblem(adminName)) {
  console.error(
    'Usage: npm run setup-group -- --group <id: a-z, 0-9, -> --name "<group name>" --admin <admin\'s name> --key <key.json> [--admin-uid <uid>] [--yes]',
  )
  process.exit(1)
}
const adminPersonId = toPersonId(adminName)

const { db, project } = connect({ key: values.key, emulator: values.emulator })
const groupRef = db.doc(`groups/${groupId}`)
const inviteRef = db.doc(`groups/${groupId}/private/invite`)
const adminPersonRef = db.doc(`groups/${groupId}/people/${adminPersonId}`)

const group = await groupRef.get()
const savedCode = (await inviteRef.get()).get('code') as string | undefined
const code = savedCode ?? values.invite ?? newInviteCode()

// The admin: the account ID on the group, the one given, or the phone that
// joined this group under the admin's name.
let adminUid = group.get('adminUid') as string | undefined
let adminFrom = 'already set'
if (!adminUid && values['admin-uid']) {
  adminUid = values['admin-uid']
  adminFrom = 'from --admin-uid'
}
if (!adminUid) {
  const phones = await db
    .collection('members')
    .where('groupId', '==', groupId)
    .where('personId', '==', adminPersonId)
    .get()
  if (phones.size === 1) {
    adminUid = phones.docs[0].id
    adminFrom = `the phone that joined as "${adminPersonId}"`
  } else if (phones.size > 1) {
    console.error(`"${adminPersonId}" joined on ${phones.size} phones; pick one with --admin-uid.`)
    process.exit(1)
  }
}

const link = `${values.emulator ? 'http://localhost:5173' : `https://${project}.web.app`}/j/${code}`
console.log(`Project: ${project}`)
console.log(`Group "${groupId}": ${group.exists ? 'exists' : `create, name "${values.name ?? groupId}"`}`)
console.log(`Invite code: ${savedCode ? 'exists' : 'create'}. Link: ${link}`)
console.log(
  adminUid
    ? `Admin: ${adminUid} (${adminFrom}); reserve the name "${adminPersonId}"`
    : `Admin: not yet. Join the group as "${tidyName(adminName)}" with the link above, then run this again.`,
)
if (group.exists && group.get('adminUid') && values['admin-uid'] && values['admin-uid'] !== group.get('adminUid')) {
  console.error('This group already has another admin. Change it by hand in the console if that is really meant.')
  process.exit(1)
}
if (!values.yes) {
  console.log('Nothing written. Run again with --yes to do this.')
  process.exit(0)
}

const batch = db.batch()
if (!group.exists) batch.create(groupRef, { name: values.name ?? groupId })
if (!savedCode) {
  // create() fails if the code is taken by another group, so codes never clash.
  batch.create(db.doc(`invites/${code}`), { groupId })
  batch.create(inviteRef, { code })
}
if (adminUid) {
  batch.set(groupRef, { adminUid }, { merge: true })
  const person = await adminPersonRef.get()
  if (person.exists) batch.update(adminPersonRef, { reserved: true })
  else batch.create(adminPersonRef, { displayName: tidyName(adminName), joinedAt: Timestamp.now(), reserved: true })
}
await batch.commit()
console.log('Done.')

/** A random 10-character invite code, like the first one (README "Joining"). */
function newInviteCode(): string {
  const alphabet = 'abcdefghjkmnpqrstuvwxyz23456789'
  return Array.from({ length: 10 }, () => alphabet[randomInt(alphabet.length)]).join('')
}
