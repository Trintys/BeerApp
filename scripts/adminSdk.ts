// The Firebase Admin SDK connection the local scripts share: the live project
// with Billis's service-account key, or the local Emulator. The key stays on
// the laptop and never goes in the repo (.gitignore blocks the usual names).
// The key: Firebase console → Project settings → Service accounts →
// Generate new private key.

import { applicationDefault, cert, initializeApp } from 'firebase-admin/app'
import { getFirestore, type Firestore } from 'firebase-admin/firestore'
import { EMULATOR_PORTS, EMULATOR_PROJECT_ID, firebaseConfig } from '../src/config/firebase'

export function connect(options: { key?: string; emulator?: boolean }): { db: Firestore; project: string } {
  if (options.emulator) {
    process.env.FIRESTORE_EMULATOR_HOST = `127.0.0.1:${EMULATOR_PORTS.firestore}`
    initializeApp({ projectId: EMULATOR_PROJECT_ID })
    return { db: getFirestore(), project: `${EMULATOR_PROJECT_ID} (Emulator)` }
  }
  if (!options.key && !process.env.GOOGLE_APPLICATION_CREDENTIALS) {
    console.error('Pass the service-account key with --key <path>, or use --emulator.')
    process.exit(1)
  }
  initializeApp({
    credential: options.key ? cert(options.key) : applicationDefault(),
    projectId: firebaseConfig.projectId,
  })
  return { db: getFirestore(), project: firebaseConfig.projectId }
}
