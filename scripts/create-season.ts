// Creates the season records for the coming years ahead of time, so each new
// year starts by itself at 00:00 on 1 January Athens with nothing to press
// (README "Seasons"). Never changes or deletes an existing season.
//
// Run on Billis's laptop (the service-account key never leaves it, never goes
// in the repo; .gitignore blocks the usual key file names):
//
//   npm run create-season -- --until 2031 --key path/to/service-account.json
//       shows what it would create, writes nothing
//   npm run create-season -- --until 2031 --key path/to/service-account.json --yes
//       creates them
//
// Optional: --from 2028 (default: the year after the last calendar season,
// or next year if there's none),
// --emulator (the local Emulator instead of the live project; no key needed).
//
// The key: Firebase console → Project settings → Service accounts →
// Generate new private key.

import { parseArgs } from 'node:util'
import { applicationDefault, cert, initializeApp } from 'firebase-admin/app'
import { getFirestore, Timestamp } from 'firebase-admin/firestore'
import { EMULATOR_PORTS, EMULATOR_PROJECT_ID, firebaseConfig } from '../src/config/firebase'
import { planSeasons, type PlannedSeason } from '../src/lib/seasonPlan'

const { values } = parseArgs({
  options: {
    from: { type: 'string' },
    until: { type: 'string' },
    key: { type: 'string' },
    emulator: { type: 'boolean', default: false },
    yes: { type: 'boolean', default: false },
  },
})

const until = Number(values.until)
if (!Number.isInteger(until)) {
  console.error('Say until which year, e.g.  npm run create-season -- --until 2031 --key <key.json>')
  process.exit(1)
}

if (values.emulator) {
  process.env.FIRESTORE_EMULATOR_HOST = `127.0.0.1:${EMULATOR_PORTS.firestore}`
  initializeApp({ projectId: EMULATOR_PROJECT_ID })
} else {
  if (!values.key && !process.env.GOOGLE_APPLICATION_CREDENTIALS) {
    console.error('Pass the service-account key with --key <path>, or use --emulator.')
    process.exit(1)
  }
  initializeApp({
    credential: values.key ? cert(values.key) : applicationDefault(),
    projectId: firebaseConfig.projectId,
  })
}
const db = getFirestore()
const project = values.emulator ? `${EMULATOR_PROJECT_ID} (Emulator)` : firebaseConfig.projectId

const existing: PlannedSeason[] = (await db.collection('seasons').get()).docs.map((doc) => ({
  id: doc.id,
  startsAt: (doc.get('startsAt') as Timestamp).toMillis(),
  endsAt: (doc.get('endsAt') as Timestamp).toMillis(),
}))
// Calendar seasons are named by their year; without any, start next year.
const years = existing.map((s) => Number(s.id)).filter(Number.isInteger)
const from = values.from ? Number(values.from) : (years.length ? Math.max(...years) : new Date().getFullYear()) + 1
if (!Number.isInteger(from) || from < 2000 || from > until) {
  console.error(`Nothing to do: from ${from} until ${until}.`)
  process.exit(1)
}

const plan = planSeasons(existing, from, until)
const athens = (ms: number) => new Date(ms).toLocaleString('en-GB', { timeZone: 'Europe/Athens' })

console.log(`Project: ${project}`)
console.log(`Existing seasons: ${existing.map((s) => s.id).join(', ') || 'none'}`)
for (const skip of plan.skip) console.log(`  skip ${skip.id}: ${skip.reason}`)
for (const season of plan.create) {
  console.log(`  create ${season.id}: ${athens(season.startsAt)} until ${athens(season.endsAt)} (Athens)`)
}
if (plan.create.length === 0) {
  console.log('Nothing to create.')
  process.exit(0)
}
if (!values.yes) {
  console.log('Nothing written. Run again with --yes to create these.')
  process.exit(0)
}

for (const season of plan.create) {
  // create() fails if the record appeared in the meantime, so nothing is ever overwritten.
  await db.doc(`seasons/${season.id}`).create({
    status: 'open',
    startsAt: Timestamp.fromMillis(season.startsAt),
    endsAt: Timestamp.fromMillis(season.endsAt),
    total: 0,
  })
  console.log(`  created ${season.id}`)
}
console.log('Done.')
