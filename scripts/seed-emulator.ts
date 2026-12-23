// Fills the local Emulator with what you need to try the app:
//   - two groups (docs/PLAN.md section 11), each with an invite code, so you
//     can join at http://localhost:5173/j/dev-invite (group "friends") or
//     http://localhost:5173/j/dev-invite-2 (group "others")
//   - in each group a "dev" season running from today for 57 days, and 2027
//
// Run it while `npm run emulators` is running:  npm run emulators:seed
// It only ever talks to the Emulator (demo project), never the live database.
// To try admin mode: join, then make that phone the group's admin with
//   npm run setup-group -- --group friends --admin <your name> --emulator --yes

import { Timestamp } from 'firebase-admin/firestore'
import { athensMidnight, calendarYearSeason } from '../src/lib/seasons'
import { connect } from './adminSdk'

const DAY_MS = 24 * 60 * 60 * 1000
const GROUPS = [
  { id: 'friends', name: 'Friends', invite: 'dev-invite' },
  { id: 'others', name: 'Others', invite: 'dev-invite-2' },
]

const { db } = connect({ emulator: true })

const today = new Date()
const devStart = athensMidnight(today.getFullYear(), today.getMonth() + 1, today.getDate())
const seasons = [
  { id: 'dev', startsAt: devStart, endsAt: devStart + 57 * DAY_MS },
  calendarYearSeason(2027),
]

for (const group of GROUPS) {
  await db.doc(`groups/${group.id}`).set({ name: group.name }, { merge: true })
  await db.doc(`groups/${group.id}/private/invite`).set({ code: group.invite })
  await db.doc(`invites/${group.invite}`).set({ groupId: group.id })
  for (const season of seasons) {
    await db.doc(`groups/${group.id}/seasons/${season.id}`).set({
      status: 'open',
      startsAt: Timestamp.fromMillis(season.startsAt),
      endsAt: Timestamp.fromMillis(season.endsAt),
      total: 0,
    })
  }
}

console.log('Seeded the Emulator. Join at:')
for (const group of GROUPS) console.log(`  ${group.name}: http://localhost:5173/j/${group.invite}`)
