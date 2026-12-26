// Firebase web config for the live project (happynewbeeer).
//
// This is safe to commit: it only identifies the project. What anyone can read
// or write is decided by the security rules (firestore.rules), not by this.

export const firebaseConfig = {
  apiKey: 'AIzaSyCphxcm8S0Pu-JSjw0MvpFITgA1gJkj3nU',
  authDomain: 'happynewbeeer.firebaseapp.com',
  projectId: 'happynewbeeer',
  storageBucket: 'happynewbeeer.firebasestorage.app',
  messagingSenderId: '157127941311',
  appId: '1:157127941311:web:838bc364dcd3f1ac84fa0a',
}

/**
 * Public key for web push (FCM), from the Firebase console: Project settings →
 * Cloud Messaging → Web configuration → Web Push certificates → Generate key
 * pair. Public, safe to commit (the private half stays with Google). While it's
 * empty, the app doesn't offer notifications at all.
 */
export const FCM_VAPID_KEY =
  "BGTReNxYmqR8PPT8YMo1-k4bW5wkLEWo-ImUyqn0X1v3gY5DCuzOk--23rN7TNOgkUdSmwJhfvFkExxatCyWjZw";

/**
 * The "Message your group" sender (worker/sender.ts), a Cloudflare Worker.
 * Public: it only sends for a group's signed-in admin. While it's empty, the
 * admin screen doesn't offer messages.
 */
export const SENDER_URL: string = 'https://happy-new-beer-sender.happynewbeeer.workers.dev/'

/**
 * Project ID used with the local Emulator. The "demo-" prefix means Firebase
 * treats it as offline-only, so nothing can ever reach the real project.
 */
export const EMULATOR_PROJECT_ID = 'demo-happy-new-beer'

export const EMULATOR_PORTS = { auth: 9099, firestore: 8080 }
