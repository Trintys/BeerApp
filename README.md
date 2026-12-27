# Happy New Beer 🍺

A private app for one friend group (6 people: 3 iPhone, 3 Android) to count how many beers we drink **together** over a year. Everyone has the same big **+** button; every tap adds one to a shared total. At the end of the year there's a Spotify Wrapped–style reveal with stats and leaderboards.

It will never go on an app store. It's a web app (PWA) installed to each phone's home screen.

This file is the single source of truth for what we've decided. If you want to change a decision, discuss it first and update this file. Don't just change it in code.

**Working together:** two of us (and our AI agents) build this in parallel, with no fixed owners: anyone can pick up any part. The repo keeps everyone on the same page: decisions live here, the build plan in [`docs/PLAN.md`](docs/PLAN.md) (**where things stand and what's next: "Where we are" at its top**), and for now we commit straight to `main` (branches and pull requests come later, once many things happen in parallel). **AI agents only commit locally and never push or open pull requests unless told to**; a human reviews and pushes.

**Rule for every chat and every AI (3 Dec 2026): whatever gets decided in a chat is written into the repo right away**, during that chat: decisions here, reasoning in `docs/` (e.g. `docs/DESIGN-NOTES.md`), status in "Where we are". Rejected ideas and suggestions still waiting for review are written down too (marked as such). A chat that really can't write to the repo ends each decision with a short "For the repo" block to paste into a coding session. Nothing should live only in one chat.

---

## Stack

| Part | Choice |
|---|---|
| App | React + TypeScript, built with Vite |
| Installable app | `vite-plugin-pwa` (icon, fullscreen, offline shell) |
| Database | Firebase Firestore (live total, tap log, seasons), location **`eur3` (Europe)**; can't be changed after creation |
| Identity | Firebase Anonymous Auth + a display name |
| Hosting | Firebase Hosting (free `*.web.app` address) |
| Server-side safety | Firestore security rules |
| Group messages | A free **Cloudflare Worker** (`worker/`), called by the admin's app; the only part outside Firebase (26 Dec 2026) |
| Dev tools | Firebase Emulator Suite (local Firebase for running and testing), `@firebase/rules-unit-testing` (security-rule tests), Vitest (time, season, name and stats logic), `vite-plugin-pwa` in `injectManifest` mode (one hand-written service worker for offline and push) |

Cost: €0 (Firebase Spark plan, Cloudflare Workers free plan). A Google account is needed, plus a free Cloudflare account for group messages. The Firebase project is created under **Billis's Google account**, the same one he uses as admin.

**Why not native / Expo:** getting a native app onto iPhones without the App Store means €99/year or relying on someone else's Apple developer account, plus extra install steps. A PWA installs once in about 20 seconds per phone.
**Why not Supabase:** free projects pause after a week of low activity, and this app has long quiet stretches.

---

## How it works (v1)

### Seasons
- One **season** = one calendar year, from **00:00 on 1/1 to 23:59:59 on 31/12, Greek time (Europe/Athens)** for everyone. The first real season is **all of 2027**.
- **Seasons start automatically every year.** There is no Start button: at midnight on 1 January the new season begins by itself and the counter starts again from 0. Nobody has to be online for it. (How: a local script, `create-season`, creates the season records for the coming years in advance.)
- A tap always belongs to the season whose dates contain its tap time. So there is never an overlap: a beer at 23:58 on 31/12 counts for the old year, a beer at 00:05 on 1/1 for the new one.
- The old year's results come later, when the admin presses **Reveal** (see "End of year"). Until then everyone just keeps tapping in the new year.
- **Everything before 2027 is one big test season** (decided 28 Nov 2026): `phone-tests`, from 7 Nov 2026 until **00:00 on 1 January 2027 Athens**, the exact moment 2027 starts. There's no separate December test run: the group keeps tapping in it while the app gets ready, and new builds are tested on it as they land.
  - **Its recap is the test of the recap**, so it should include **outliers and extremes** on purpose: huge nights, fast bursts, long streaks, someone with a single tap, taps made offline that sync late, taps right before midnight. Testers are welcome to create them.
  - Test taps never mix with 2027 (a tap belongs to the season whose dates contain it). ~~Test data gets cleaned up with a local script (`wipe`, see "Reveal & notification") once the test recap is done.~~ **Changed 12 Dec 2026 (Billis):** the test season is revealed in mid December, not January (its recap visible to everyone in it), then retired before the real users join their groups. Its data stays in the database for stats; the groups' apps never show it ("Out of scope", two groups).

### Joining
- Joining requires a **secret invite link** (`happynewbeeer.web.app/j/<code>`, a random 10-character code). Without the code you can't join. The **server checks the code** (via security rules), not just the UI.
  - **Each group has its own invite code, and the code decides which group you join** (12 Dec 2026, two groups). One group per phone: a phone that joined a group stays in it.
- On join you type your name. Nothing else.
  - **The log-in page** (built on `main` 22 Dec 2026, Billis; Figma 1a, 1b, 1c): the **invite code and your name**, and that's the whole log-in: there is no separate password, the invite code is the group's shared secret, checked by the server. Opened from the invite link, or from an icon that kept it, the code is already filled and the page says "✓ Filled from your link" (1a). Opened without a link (an iPhone icon added from the plain address, a phone that got logged out), the code field is empty: paste the link or the code once (1c). The code is remembered on the phone and filled in from there next time. A wrong code turns the field editable again with "That group code doesn't work. Paste the link you were sent."
- **The home-screen icon keeps the invite link** (Billis, 12 Dec 2026): the manifest has no fixed `start_url`, *(found 13 Dec while building: Chrome on Android only offers to install with a `start_url`, so the build keeps it for Android and laptops and gives only Apple devices a manifest without it; the invite code is also remembered on the phone and filled in from there. **Agreed by Billis on 13 Dec**, see DESIGN-NOTES "Building the log-in and install screens")* so an app added to the home screen from `/j/<code>` opens there, with the code filled in on the log-in page, and an iPhone friend only types their name. Once joined, the phone remembers the person, so reopening it at that address just shows the counter. An app added from the plain address opens the log-in page with an empty code field (paste the link or code once).
  - **Fixed and deployed 26 Dec 2026:** the code didn't reach the installed app. An iPhone keeps the first manifest link a page has, so the link is no longer in the HTML and a script adds the right one. The code is saved as soon as a link opens, because the Install screen comes before the log-in page. Not yet checked on a real iPhone.
  - **Group code with copy and paste (Billis, 26 Dec 2026; screens approved and built the same day, deployed 26 Dec with the new icon, commit `fc91b80`; not yet tried on a real phone):** "group code" instead of "invite code" on screen, **Copy code** on the Install screens (iPhone, Android, laptops) and next to **Copy link** in Admin, **Paste the code** on the log-in page. Details in `docs/DESIGN-NOTES.md`, "Joining with the group code".
- **Rejoining / new phone:** open the invite link again and type the same name, and you're logged in as your existing user, so your stats don't split.
  - **Names use Latin letters only** (the Join screen refuses Greek or other scripts), so "Nikos" and "Νίκος" can't become two people.
  - Names are normalised before comparing (trimmed, case-insensitive), so "Nikos", "nikos" and "Nikos " are the same person.
  - Known trade-off: anyone with the link who types an existing name becomes that person. That's acceptable for a private group of friends.
- The group's admin can see who has joined their group (in admin mode).
- **Removing a person is not an app feature.** In the rare case it's needed (e.g. a stranger got the link), the admin does it by hand in the Firebase console and **removes everything that comes with them**: the person, their devices and all their taps, and lowers the total to match. If they still have the invite link, change the invite code too.
- The admin (Billis) signs in with Google in admin mode; his account can't be reclaimed by typing his name. *(Since the 12 Dec group build: each group's admin, Billis in his group and Triantafyllos in his; the admin's name is reserved inside their own group.)*
  - **Admin works on any device** (decided 27 Nov 2026): Android, iPhone or a laptop. Google sign-in is known to be unreliable inside an installed iPhone app (test C); if it fails there, admin on an iPhone is done in a normal Safari tab instead. *(Test C passed: it worked inside the installed app on Triantafyllos's iPhone, 26 Dec 2026.)*
  - **The admin's way back in** (Billis, 26 Dec 2026; built and deployed 26 Dec 2026; not yet tried on a real phone): on a new phone or after a reinstall, the admin types their name on the log-in page and presses Join. With the right group code, that offers **Sign in with Google**, and the admin's Google account gets them straight back in. Friends never see Google. Details in `docs/DESIGN-NOTES.md`, "Admin log-in by name".
- No real auth (passwords/accounts) for now.

### Tapping
- Tap **+** and the shared total goes up by one. Other people's taps show up live.
- **Personal counts are hidden** until the end-of-year reveal, so the reveal stays a surprise. The one exception is **Today** (below).
- **No undo.** If someone really insists on fixing a misclick, the admin removes it from the database by hand. That's a rare exception, not a feature.
- **Sound: ideally a "cling" (a glass clink) on every tap** (Billis, 3 Dec 2026). **It's the "ching" of two beer glasses in a cheers, from a real recording** (decided 6 Dec 2026, replacing the synthesized clink that sounded like "nail on glass"): the last clink of ["Glasses Clank" by HogantheLogan](https://freesound.org/s/466776/) on Freesound, **CC0** (public domain, no credit needed), picked by Billis by ear. It has to be tried on every phone (test F in `docs/PLAN.md`), because iPhone can mute it (see "Phone limitations"). The visual pop must still feel complete without it.
- **Every tap is logged** with who tapped and **when**, because the Wrapped stats depend on it.
- **The "+1" pop sometimes says "γεια μας!"** (Billis, 22 Dec 2026, "just for fun"): on each tap there is a **1 in 3 chance** that the pop above the bottle says "γεια μας!" instead of "+1". Display only: the tap still counts as exactly one beer, and the pop moves, lasts and clings exactly like the "+1". Hand-lettered in ink like the "+1" (Figma component `Beer pop / Ink · γεια μας!`, 214:22), because the app's font has no Greek letters. Details in [`docs/DESIGN-NOTES.md`](docs/DESIGN-NOTES.md).

### Today
Added to v1 on 27 Nov 2026 (was a future idea from 13 Nov). The counter screen shows **who has drunk beers today and how many each**, so people open the app to check the day, not only to tap.
- **Only people with at least one beer today, ranked by beers** (most first); nobody is shown with 0 (decided 28 Nov 2026).
- Only today, and it resets at **midnight Athens time**, like the season (one timezone for everyone in v1).
- One day of numbers out of 365 doesn't give the recap away.
- **Hidden at the server too, not just in the UI:** each day has its own small record with that day's per-person counts, updated in the same write as every tap. Members can read **only the current day's record**; once the day is over, it's admin-only like the tap log. So nobody can piece together past days from outside the app either. (Details in `docs/PLAN.md`, sections 3 and 4.)
- Where it sits on the counter screen: **behind a ranking button on the right of the big number** (Billis, 26 Dec 2026; live since 27 Dec 2026, not tried on a real phone; replaces the list that stood beside the number from 3 Dec, wireframe 2a). The button shows no count. It opens a drawer titled "Today" that slides down from under the number; its edge is the bottom of a spilled-beer puddle. While it's open everything below it is greyed, and **a tap there closes it and counts no beer**: the + gets no taps until the drawer is closed. The same button closes it too. Details in `docs/DESIGN-NOTES.md`, "Today behind a ranking button".

### Offline / bad signal
- Taps work without signal: the number goes up immediately on the phone, and the tap is saved in the phone's storage (not just in memory), then synced silently when the app is open and has signal again.
- **No "waiting to sync" hint.** If people see that a tap hasn't synced, they might tap again.
- **Everything counts by the tap's time: the moment it was tapped on the phone, not when it reached the server.** That keeps the stats correct, and a beer tapped offline at 23:58 on 31/12 still counts for that year even if it syncs after midnight.
  - We also store the server time the tap arrived, as a sanity check.

### Corrected time (used for the lock and the countdown)
- Whenever the app is online, it measures the **offset between the phone's clock and server time** and saves it on the phone.
- All time logic (tap times, the midnight lock, the countdown) uses `phone clock + last saved offset`, so it keeps working offline and a wrong or changed phone clock doesn't matter.
  - Accepted gap: someone who changes their clock while offline could still fake tap times. We trust users in v1, so we don't guard against it.

### Countdown
- The counter screen shows a small countdown to the end of the season under the total ("57 days left"), so it doesn't clutter the screen.
- **On the last day it turns into a live countdown** (hours:minutes:seconds, e.g. "05:42:17 left") for drama (decided 3 Dec 2026). Before that it stays "57 days left", and "1 day left" with 1 to 2 days to go. (The older in-between steps, "47 hours left" and "90 minutes left", are gone.)
- Ideas for more drama, not designed yet: a bigger ticking clock in the final hour, a takeover at midnight.

### End of year
1. **23:59:59 on 31/12 (Athens):** the season ends and the next one starts automatically. Even offline, the app switches at midnight (using corrected time): the total starts again from 0 for the new year. Taps after midnight count for the new year. There's no way to add a tap to the old year after midnight.
   - **A season is either live or ended, never both** (Billis, 3 Dec 2026). A live season has the + button. An ended season has no + (there's nothing left to tap); **its recap goes where the + was**: "recap coming soon" until the reveal, then a way into the recap. The live counter shows nothing about the old year; ended seasons are reached through **My seasons**. (Replaces the earlier "recap coming soon" note on the live counter.)
   - **Opening a season in My seasons just swaps which season the app shows** (Billis, 3 Dec 2026). An older season isn't anything more sophisticated: different buttons (no +) and no more taps going to it. No "‹ back" link on the ended season; you switch back the same way, through the 👤 menu.
   - **A dot on the 👤 icon means you have a revealed recap you haven't opened yet** (decided 3 Dec 2026). Together with the push, that's how people notice it.
2. **Grace period:** offline phones that come back online sync their pre-midnight taps to the old season.
3. **Reveal:** once everyone has synced (e.g. the morning of 1 January), Billis presses **Reveal** in admin mode (see "Reveal & notification" below). **Reveal also works on a season that is still running** (Billis, 22 Dec 2026): it ends the season right then (its end date becomes that moment, instead of editing `endsAt` in the console first), closes it and saves the recap in one go. It never touches a season that hasn't started (2027) or one that has already ended, and the next season still starts by itself at its own start. It:
   - marks the season as revealed, which is the **hard cutoff**: from then on the server rejects every tap for that season, including late-syncing ones. If your phone was off for that long, too bad.
   - calculates the recap once from the tap log and saves it, so the recap is a **frozen snapshot** that never changes after people have seen it.
   - **What gets frozen (decided 28 Nov 2026): every tap of the season, who and when**, plus the total and everyone's names. The stats themselves (leaderboard, biggest night, streaks, …) are worked out on the phones from that snapshot, so the recap's stats and design can still change during 2027 without touching the frozen data.
   - **Days and nights in the stats are calendar days ending at 00:00 Athens**, like the year and Today (Billis, 3 Dec 2026). No "night runs until 06:00" rule; we go by the plain logic and only revisit it if the test year brings complaints.
   - is followed by a **push notification** to everyone saying the recap is ready (sent from the Firebase console for now).
4. The app shows the **Wrapped-style reveal**: final total, leaderboards (always **everyone**, full ranking: no point hiding stats from the group) and personal stats (e.g. biggest night, most active hour, longest streak, first beer of the year).
   - **Card order (decided 6 Dec 2026, first version):** the total first (everyone knows it), then **your** cards, then **all group cards, with the leaderboard last**. 1 Together (season total) · 2 Your year (your count, no rank) · 3 Your stats (biggest day, most active hour, longest streak, first beer of the year) · 4 **Your beer twin** (the person you drank on the most same days with, e.g. "You and Nikos drank on the same 47 days") · 5 The group's biggest day (date, total, who was there) · 6 **Around the clock** (who opened the year, the latest beer of any day by plain clock time (23:59 is the latest; Billis, 6 Dec 2026), the busiest month, the group's favourite hour) · 7 Leaderboard · 8 Summary (one card to screenshot, no share button in v1).
   - Someone with 0 beers skips the cards that need beers; someone with 1 beer gets simpler wording.
   - More stats (timestamps etc.) can be added during 2027: everything is worked out from the frozen tap log, so the data doesn't change.
5. Afterwards, every past season's recap stays available under **My seasons** (see "Screens"). The counter always shows the current year, so for everyone except the admin there is no overlap between seasons.

Notification permission is granted during the initial phone setup, and each phone's notification subscription is saved so the sender can reach it.

**Notifications: never required, but hard to miss** (Billis, 26 Dec 2026; **built and deployed the same day, not tried on a real phone**). **A phone that already has notifications on never sees any of it.** While a phone doesn't have them on:
- The ask after joining, as before.
- A banner on the counter **in place of the "days left" line** (so the + never moves), and at the bottom of Starts in…. **×** hides it until the app is next opened, and so does "Not now" on the ask. On the last day the live countdown shows instead. Not on an ended season, My seasons, the recap or Admin.
- A "Notifications: off" row in the 👤 menu, which stays until they're on.
- **Turn on** shows the phone's own question. Once a phone has been told no, the app can't ask again, so it shows the steps to do it by hand. An iPhone still in a browser tab gets "Get the app" (the Install screen) instead.
- Checked at every launch and every time the app is brought back to the front.

Details: `docs/DESIGN-NOTES.md`, "Notifications: hard to miss"

### Server rules for taps
The Firestore security rules accept a tap only if:
- the user has joined (valid invite) and the tap is under their own ID
- it's exactly one beer (+1)
- the tap time is **within the season it's filed under** (00:00 1/1 ≤ tap time ≤ 23:59:59 31/12 Athens)
- the tap time is **not in the future** compared to server time (small allowance for clock drift)
- the season is **not yet revealed**

### Reveal & notification: TEMPORARY CHOICE (to be revisited)
What's needed: `reveal` (hard cutoff + recap + "recap ready" push to everyone) and `wipe` (delete test-run data). Only Billis triggers them. Billis's goal is **one click**, without needing a laptop.

**Current temporary choice: Firebase only, no paid plan.**
- **Prep / `wipe`:** a script Billis runs locally (Firebase Admin SDK) before the real season. A laptop is fine here, since it's not needed on holiday. The service-account key stays on his laptop only and is never committed (`.gitignore`).
- **Reveal:** a **button in the app's admin mode**. It marks the season revealed (hard cutoff) and saves the recap. Allowed only for the admin by the security rules, so no key is needed. **Pressable at any time once the season has started** (22 Dec 2026): on a running season it also moves the season's end date to that moment, in the same step (one small rule: the admin may set `endsAt` to the server's time while closing a season that has started and not ended). Typed-name confirmation, "Finish Reveal" and "No signal" work as before.
- **Notification:** Billis sends "Your recap is ready 🍺" by hand from the **Firebase console's notification composer** right after pressing Reveal. This means the app uses **Firebase Cloud Messaging (FCM)** for push subscriptions (not plain Web Push).
- **Admin identity:** Billis signs in with Google in admin mode only, and the rules check his account ID, so nobody can become admin by typing "Billis".
- Trade-off accepted for now: the notification is a second manual step outside the app.

Facts established so far:
- Cutoff and recap **don't need any secret key**. They can be an admin-only action protected by security rules.
- **Sending a push always needs a secret key on a server.** All major push services block requests sent directly from a web page (CORS), so the app itself can never send it. A key put inside the app is readable by anyone.
- Firebase Cloud Functions (the in-Firebase server) **require the Blaze plan**, which needs a payment card. Billis doesn't want to use his main card.

Alternatives kept for the later discussion:
1. **Blaze + Cloud Function** behind an in-app admin button. One click, all in Firebase. Needs a payment method Google accepts (a Revolut virtual card is untested: test on a throwaway project first). Protect with a Firebase **spend cap budget** (pauses the service when exceeded; not instant) and a low card limit.
2. **Free Cloudflare Worker** that only sends the push, called by the in-app admin button. One click, no card, one extra account.
3. **Automatic:** fixed release time stored in the database (rules use server time for the cutoff), recap computed by each phone from the frozen log, and the notification scheduled in advance in the Firebase console. Zero clicks, Firebase only.
4. **GitHub Actions** workflow holding the key, started from the GitHub mobile app (or from the app via a repo-scoped GitHub token).

Whatever is chosen: **no secret key ever goes in the app or the repo.**

---

## Screens (v1)

1. **Log in** (was Join): the group code and a name field, plus a button (and **Paste the code** when the code isn't filled in). The code is filled from the invite link or pasted once; see "Joining".
2. **Starts in…**: shown only when no season is running (e.g. if one season ends before the next begins; the test season runs right up to 2027, so in practice it won't show before then). A countdown to the start plus who has joined. No Start button: the season starts on its own. **It has the same 👤 menu as the counter, in the same spot** (Billis, 22 Dec 2026): it can show for weeks or months (the gap between the test season and 2027), and My seasons (the ended test season and its recap) and, for Billis, Admin (Reveal) are reached from that menu, with the recap dot when a recap is waiting.
3. **Counter**: the main screen, always the live season. Big shared total, a big + button, a small countdown and the **Today** ranking button on the right of the total. This is 95% of the app.
   - **Ended season** (same layout, opened from My seasons): the final total, no Today, "2026 · ended" where the countdown was, and the recap at the bottom: "recap coming soon" before the reveal, then a **normal button** into the recap, near the bottom with comfortable padding (decided 3 Dec 2026, wireframe R8a; not as big as the +, which keeps all the character). Maybe a warm picture roughly where the + was: pending.
4. **Recap**: the Wrapped-style reveal, shown when a season is revealed.
5. **My seasons**: the seasons to switch between (the live one and every ended one); picking one swaps the season the app shows. **Each row is two short lines so it never wraps, even on a 320 px phone** (22 Dec 2026): the season's name alone on top ("2027", "2026 · test season"), and underneath its state and beers ("live · 1,284 beers so far", "ended · 214 beers", "recap ready · 214 beers"). The season showing now sits on the yellow marker, with no "showing now" text. **While no season is running, the coming season is the first row** ("2027", with "starts in 21 days" underneath; not started, no beers), so there's a way back from an ended season to Starts in…; picking it shows Starts in… again (Billis, 22 Dec 2026; shown only when an ended season exists and no season is live). Opened from a menu behind a **profile icon (👤)** on the counter (decided 28 Nov 2026: clearer than ☰). Menu vs. tab is to be iterated in Figma; the menu is the working choice.

**Admin mode** (not a screen of its own for others): an "Admin" item in the same menu, **shown only on phones joined as Billis** (decided 28 Nov 2026; the name is reserved, so friends never see it). *(Group build, 12 Dec 2026: shown only on the group admin's phone, the account set on the group by `setup-group`; the Admin screen also has the group's **Group code** with Copy code and Copy link, wireframe 4c.)* Opening it asks for Google sign-in the first time; only Billis's Google account gets admin rights (the rules check the account, not the name). It holds who has joined and Reveal. Billis may be signed in as admin on more than one device. How admins work with multiple groups is decided when that version comes (see "Out of scope").

**Send a message to your group (Billis, 26 Dec 2026; built; live since 26 Dec; a real send not yet tested):** each group's admin (Billis and Triantafyllos, the same role, no difference between them) gets an Admin sub-screen: type, tap, and it goes as a push notification to the people of their own group only. It's free: a small **Cloudflare Worker** sends it (the key stays in Cloudflare, never in the app or the repo). It replaces the "Message your group" copy buttons. The Allow notifications screen's line becomes "The recap on 1 January, and now and then a message from your group's admin." Details in `docs/DESIGN-NOTES.md`, "Send a message to your group".

~~No install-guide screen: Billis installs the PWA on everyone's phone himself.~~ **Changed 12 Dec 2026 (Billis): install first, on every system.** Opened in a browser tab (not the installed app), the invite link shows an **Install screen first, with no Join on it**, so friends install before joining (on iPhone the installed app starts with empty storage, so joining in the browser first is wasted). **iPhone in Safari, Chrome or Edge gets the same steps, 1e2** (Share in the address bar → Add to Home Screen; Triantafyllos, 24 Dec 2026: Safari's own 1e steps via ••• don't match a real iPhone, where Safari works like Chrome and Edge; Firefox on iPhone keeps 1f, "open in Safari"); Android and laptops: an "Install app" button that opens the browser's install prompt, or the menu steps where there's none (1h). Opened inside an app (WhatsApp, Viber, Instagram, …) or a browser that can't install: "Open this link in Safari / Chrome" with a Copy link button (1f). **Every Install screen has a small, quiet "Continue in the browser"** that leads to Join in the tab, so nobody gets stuck (in-app browsers, browsers that report "installed" unreliably, admin and testing on a laptop); once someone has joined in the tab, it skips the Install screen. The installed app never shows it. Why: iPhone has no install prompt at all, and a mandatory install with no way out could lock people out (details in `docs/PLAN.md` section 10, idea 5, and `docs/DESIGN-NOTES.md`). **Built 23 Dec 2026** (`src/screens/InstallScreen.tsx`, `src/lib/install.ts`, `src/lib/installPrompt.ts`), on `main`, local commit only, not deployed: not checked against the Figma frames pixel for pixel (no Figma access that session), but every piece of wording and the four screens follow what's written here and in `docs/DESIGN-NOTES.md`.

Wireframes of every screen, admin included (layout only, no style), are on the Figma page **"Wireframes – v1 (layout only)"**; what's on it and the open questions are in [`docs/DESIGN-NOTES.md`](docs/DESIGN-NOTES.md).

### Look & feel
- **Subtle, minimal visuals; the fun is in the tap.** Clean screens, one accent colour, lots of space. The entertainment comes from the interactions, not decoration.
- **Tactile, slightly 3D elements.** The + button presses down into its base, and small things (a "+1", bubbles, a sticker) pop out on tap.
- **Light mode only**, on a white base. ~~With a bit of glass (frosted, light-catching surfaces like newer iOS).~~ **Changed 12 Dec 2026 (Billis): the bottle's ink-and-marker style replaces the glass.** No frosted glass, blur or soft 3D shadows; depth comes from the yellow marker printed off the ink line, hatching and the press-down motion. Every screen follows the bottle's style (UI v1 in Figma, **look approved by Billis 12 Dec 2026**: "i like the ui style"; `docs/DESIGN-NOTES.md`, "UI v1"). It's a personal app with its own character, not a copy of Apple's apps.
- Follows Apple-style design principles: feedback on touch-down, spring motion, and a calmer version for phones with reduced motion turned on.
- **Every interactive thing moves in the bottle's way** (Billis, 12 Dec 2026): press (sink 2 px, marker slides under the line), the total bumps on every beer, Today rows slide and re-rank, the 👤 menu drops like a paper card, **recap cards can be swiped** as well as tapped, fields draw a marker line on focus and shake on a refused name, screens crossfade, the recap dot pops in once. All under about 300 ms, only the bottle pops and clings, reduced motion gets fades. Details in `docs/DESIGN-NOTES.md`, "UI v1 motion".
- **Figma first, then the app** (Billis, 13 Dec 2026): every screen is styled in Figma (page "UI v1 · style & screens"); Billis approves the whole design there before any of it is built into the app, so changes happen in Figma, not in code. **Approved by Billis on 18 Dec 2026; built into the app and deployed on 21 Dec 2026** (Triantafyllos; the differences from Figma are in `docs/DESIGN-NOTES.md`, "UI v1 built into the app") (map, order of work and what stays untouched: [`docs/UI-V1-HANDOFF.md`](docs/UI-V1-HANDOFF.md)). Order (Billis, 18 Dec): the new design on `main` first, then the test season's recap (Reveal), then a review of how it all looks, and only then the two-groups build with the log-in and Install screens. Figma and the app stay aligned: if building shows a frame can't be built as drawn, ask Billis and update Figma too.
- Mockups: [Figma file](https://www.figma.com/design/NAijoLEYKs1I2LcChjM8Pg).
- Details get decided screen by screen in Figma. **Development doesn't wait for the designs:** we build an MVP with plain screens first and apply each design when it's picked.

#### Counter screen: where the design stands (Nov 2026)
Each Figma page is one round of exploration (`Counter – v2` … `Counter – v9`).
- **Top half: settled (v6).** The countdown ("● 57 days left", amber dot), the big shared total in Bricolage Grotesque ExtraBold, and "beers. all of us." underneath. It's a Figma component (`Counter / Top half (v6)`) that every later version reuses unchanged.
  - **Changes from the wireframe review (3 Dec 2026):** Today sits on the right of the number. The number may get smaller for it, but it is **responsive**: its size follows the digit count inside a fixed max width (the space left of Today) and a max height, so "47" is bigger than "284", and "1284" shrinks instead of crowding Today. **The top of the number lines up with the top of the Today list**, so the two read as a grid. The list shows everyone who drank today, no cap: 6 names is the extreme and still looks fine (it means a busy day). **"beers. all of us." is left out for now** to see how the screen looks with only the important parts; keep it or drop it after that. Examples use 3-digit totals, the realistic size for now.
  - **Since 26 Dec 2026 the Today list is behind a ranking button** (see "Today" above), so the list no longer lines up with the number's top; the number keeps the size it had.
- **The + button: being explored, not decided yet.**
  - Requirements we've agreed on: minimal (one object, nothing fancy), **yellow/amber in the bottom half**, and it has to feel logical (a big obvious target, feedback on touch-down, the action on release). On release there's a **"cling" sound (a glass clink) together with a beer "+1" pop** (was "clack"; Billis's wish since 3 Dec 2026, tested on every phone in test F). The sound is optional on iPhone (see "Phone limitations"), so the visual pop alone must feel complete. Slide your finger off to cancel, and a calmer version for reduced motion.
  - v7 tried 8 abstract buttons (keycap, tally clicker, cheers, beer tap, coaster, cap jar, stamp, glass pill). Conclusion: the button should be **the product itself**.
  - v8 tried 8 product buttons (2 each: glass face down, draft tap/lever, glass, can). Favourite: **the beer mug** (v8 Press 6).
  - **v9 (current): 20 variations of the mug**, each a clickable Figma prototype. Press makes the mug sink and squash a little. Release makes it **wiggle left and right, beer drops and foam spill out on both sides onto the ground**, the "+1 🍺" pops up, and it resets. The variations change one or two things each: mug shape, foam, how the + looks, beer colour, what it stands on, how far it wiggles, how many drops spill.
  - **v10: 11 graphic styles of the same mug** (flat, clay 3D, liquid glass, ink sketch, pixel art, retro cartoon, neo-brutalist, low-poly, soft focus, paper cut, real glass). Same interaction in all: press, then a "clink" (tips left, rebounds right), foam flies out on both sides, "+1" pops, reset. Learning: changing only the surface keeps them looking alike (same front-on, emoji-like silhouette).
  - **v11: viewpoint and silhouette.** 6 vector variants (top-down, three-quarter with sloshing foam, hero low angle, woodcut tankard, abstract jelly, Swiss top-down) and 3 photoreal ones from AI-generated images (3/4, top-down, hero close-up). Each has its own motion; the depth press (shrinks into the screen, shadow tightens) appears in Mug 11 (v10) and the photo variants.
  - **v12: ink shapes.** The v10 ink-sketch mug (Mug 4) was the favourite style, so v12 keeps that style and motion on 8 different vessels: nonic pint, tulip, weizen, lidded stein, longneck bottle, beer boot, keg, pilsner. The "+1" is redrawn in ink too (`Beer pop / Ink`). **Rising bubbles** (from the pilsner) are liked and are on every glass vessel.
  - **v13: the longneck bottle (v12 Ink 5), reshaped** (10 Dec 2026, Triantafyllos): 8 variations of the same bottle and motion: tall & slim, big, stubby, extra-long neck, round belly, chunky, skinny, big label with a bigger +. Figma file limit (Starter plan, 3 pages max) means it's a section at the bottom of the v12 page, not its own page. **Triantafyllos's pick (10 Dec 2026): Bottle 1 · Tall & slim**, "the best, and the animations are on point". **Confirmed with Billis (10 Dec 2026): this is the + button.** Built into the counter screen on 11 Dec 2026 (`src/components/BeerButton.tsx`, the Figma paths and prototype motion); **Triantafyllos and Billis approved the build the same day**, and it's live since the night of 11–12 Dec.
  - ~~Next step: Billis runs v12 by the group, then we pick a direction.~~ Done: v13 Bottle 1 (above). States since v10: Rest, Pressed, Clink, Rebound, Spill, Settle.
  - The reasoning behind these rounds (what was liked, what was rejected and why, the rule for the button metaphor) is in [`docs/DESIGN-NOTES.md`](docs/DESIGN-NOTES.md).
- Shared pieces in Figma: the `Beer pop` component (amber "+1" with a small mug; `Beer pop / Ink` for the v12 ink style), and each button as a component set with its states (Rest, Pressed, Wiggle left, Wiggle right, Spill, Settle in v9).

---

## Phone limitations to design around

These are things a home-screen web app can and can't do. Check here before designing a feature.

| Feature | iPhone (Safari/WebKit) | Android (Chrome) | What we do |
|---|---|---|---|
| Sync while app is closed | ❌ No Background Sync | ✅ | Sync on next app open (queue in IndexedDB/local storage) |
| Live updates while open | ✅ | ✅ | Use freely |
| Animations / visual effects | ✅ | ✅ | **Main source of fun** (tap interactions) |
| Vibration | ⚠️ No `navigator.vibrate`; works via the hidden `<input type="checkbox" switch>` trick (Safari 17.4+). It's a hack and could break | ✅ `navigator.vibrate` | Use on both (e.g. `web-haptics` library), but **nothing may depend on it** |
| Sound | ⚠️ Muted by the silent switch unless `navigator.audioSession.type = 'playback'`; reported iOS 26 bug where Web Audio in home-screen apps only works on first run | ✅ | **Optional**, but wanted: a "cling" on every tap. **It follows the silent switch** (decided 3 Dec 2026): a muted iPhone stays quiet, so it never clinks at the bar while someone's phone is on silent. **Test F** checks it on every phone (installed app, after closing and reopening) |
| Push notifications | ⚠️ Only when installed to the home screen, and permission must be asked from a tap | ✅ | Grant during setup; FCM, sent from the Firebase console for now; **test early on an iPhone in the EU** |
| Sending push from the app itself | ❌ blocked by CORS | ❌ blocked by CORS | Always needs a server holding the key: group messages go through the Cloudflare Worker, the recap push is still sent from the Firebase console |
| Scheduled server jobs | n/a | n/a | Need Firebase's paid Blaze plan; not used for now |
| Home-screen widget | ❌ | ❌ (not for PWAs) | Not in v1 |

---

## Out of scope for v1 (future ideas)

- Each person's year ends at their own local midnight, with results once everyone has passed midnight
- Multiple friend groups / rooms ("clusters"); if this happens, revisit auth and how each group gets its admin *(Being reconsidered 11 Dec 2026, Triantafyllos: groups made from inside the app, with a log-in page. Decided so far: each group has one admin, the person who created it with a Google sign-in; that's the only way to become admin; members only type a name; one group per phone for 2027, multi-group next version. **Starting a group from the app is next version too** (Billis, 12 Dec 2026): in v1 only Triantafyllos and Billis are admins, set up by hand (wireframe 1g kept for later). The rest is under discussion in `docs/PLAN.md` section 11.)* **Decided 12 Dec 2026 (Billis): 2027 runs two groups**, Billis's friend group and Triantafyllos's, separate, same features, one group per person (no overlaps), each set up by hand with its own admin. The test season gets revealed in the next few days (its recap visible to everyone in it), then it's retired: it stays in the database for stats only and never shows in the groups' apps. Real users see only the Starts in… screen until 00:00 on 1 January 2027. ~~Triantafyllos becomes an admin of the test season too.~~ Dropped the same day: Billis stays the test season's only admin. How it.s built: `docs/PLAN.md` section 11, "Two groups in 2027" (agreed 12 Dec; every phone rejoins its group through the new log-in, no migration).
- Real logins
- Undo
- Home-screen widget
- Native app, if the PWA feels limiting

---

## Development

### First-time setup
1. Install **Node.js** (LTS) and **Java 21** (the Firebase Emulator needs Java).
2. In the repo: `npm install`. The Firebase CLI comes with it, so use `npx firebase …` (no global install needed).

### Everyday commands

| Command | What it does |
|---|---|
| `npm run dev:fake` | App with fake in-memory data, no Firebase at all. Friends "tap" every few seconds. Quickest way to work on screens. Open `http://localhost:5173/j/anything`. It also has last year already revealed (to try the recap and the dot on 👤; join as Eleni for 0 beers, Pavlos for 1) and a season that ended, waiting for Reveal. Add `?push=on`, `blocked` or `unsupported` to the address to try the notification states, or `?reinstall` (with `&google=wrong` or `&google=fail`) and join as Billis to try an admin getting back in. |
| `npm run emulators` | Starts a local Firebase (Auth + Firestore) on your laptop. UI at `http://localhost:4000`. Leave it running. |
| `npm run emulators:seed` | With the emulators running: adds two groups, `friends` (invite `dev-invite`) and `others` (invite `dev-invite-2`), each with a season running now and 2027. To try admin mode, join, then run `npm run setup-group -- --group friends --admin <your name> --emulator --yes`. |
| `npm run dev` | App against the local emulators. Join at `http://localhost:5173/j/dev-invite`. A phone on the same Wi-Fi can open `http://<laptop-ip>:5173/…` too. |
| `npm test` | Unit tests (names, seasons and Athens time, countdown). |
| `npm run test:rules` | Security-rule tests. Starts the Firestore emulator by itself, runs `tests/rules`, stops it. |
| `npm run build` | Type-checks and builds the installable app into `dist/` (talks to the **live** project). |
| `npm run lint` | Lint. |
| `npm run setup-group -- --group <id> --name "<name>" --admin <name> --key <key.json>` | Sets up a friend group: the group, its invite code (prints the link, which goes nowhere else) and its admin. The admin is found once they've joined with their name (or given with `--admin-uid`); their name is then reserved in the group. Add `--yes` to write. Safe to run again. |
| `npm run create-season -- --group <id> --until 2031 --key <key.json>` | Shows which yearly seasons it would create for that group (the years after its last one, up to 2031); add `--yes` to create them. Never changes an existing season. The key is the service-account key from the Firebase console (Project settings → Service accounts), kept on the laptop only. `--emulator` runs it against the local Emulator instead. |

The emulator uses a demo project (`demo-happy-new-beer`), so local work can never touch the live data.

### Deploying (live project)
1. `npx firebase login` once (with the project owner's Google account).
2. Security rules: `npx firebase deploy --only firestore:rules` (run `npm run test:rules` first). **Always deploy the rules before the app** when both changed: a new app writing something the live rules don't know yet gets its writes refused (for Today, that would refuse whole taps).
3. App: `npm run build`, then `npx firebase deploy --only hosting`. Live at **https://happynewbeeer.web.app**.

4. The group-message sender, only when `worker/` changed: `cd worker`, then `npx wrangler@4 deploy` (first time: `npx wrangler@4 login`). It lives at `https://happy-new-beer-sender.happynewbeeer.workers.dev/`, first put up on 26 Dec 2026 through Claude's Cloudflare connector. Its key is the secret `SERVICE_ACCOUNT` (Cloudflare dashboard → the Worker → Settings → Variables and Secrets, or `npx wrangler@4 secret put SERVICE_ACCOUNT`): the JSON key of a service account that has only the role "Firebase Cloud Messaging API Admin". Then put the address in `SENDER_URL` and deploy the app.

Invite codes live only in the Firebase project (`invites` collection, made by `setup-group`), never in the repo.

### Where things are
- `firestore.rules`: all security. Every rule has a test in `tests/rules/` (`groups.rules.test.ts` for groups; the season rules run for both a group's seasons and the old test season).
- `src/data/`: the data layer. Screens only talk to `backend` and the hooks (`useSession`, `useSeasons`, `usePeople`, `useNow`). `firebaseBackend.ts` is the real one, `fakeBackend.ts` the fake one, `backend.ts` picks one.
- `src/lib/`: plain logic with unit tests: `names.ts`, `seasons.ts` (Athens time, which season a moment belongs to, season names), `countdown.ts`, `clock.ts` (corrected time), `days.ts` (Athens days, for Today), `recap.ts` (the snapshot Reveal freezes), `recapStats.ts` (the Wrapped stats, worked out from the snapshot), `recapSeen.ts` (which recaps this phone has opened, for the dot on 👤), `invite.ts` (reads the invite code from the address or a pasted link, remembers it on the phone), `install.ts` (which Install screen a browser gets), `manifest.ts` (adds the manifest link by script: the Apple one has no `start_url`).
- The two manifests (`manifest.webmanifest` and `manifest-apple.webmanifest`, without `start_url`) are made in `vite.config.ts`; the HTML links neither.
- `src/screens/`: one file per screen. `src/App.tsx` picks the screen from the state.
- `src/components/NotificationBanner.tsx`, `src/screens/NotificationStepsScreen.tsx`, rules in `src/lib/notificationsPrompt.ts`: the reminders while notifications are off.
- `src/components/TodayDrawer.tsx`: the ranking button and Today's drawer; the ranking itself is `src/lib/today.ts` (unit tested).
- `src/components/GroupCode.tsx`: the group code in its box, the copy buttons and Admin's Group code card.
- `src/components/BeerButton.tsx`: the + button, the ink beer bottle (Figma v13 Bottle 1) with its press, clink, spill and "+1" motion, the cling and the optional vibration.
- `worker/`: the "Message your group" sender (`sender.ts`, unit tested; `wrangler.toml`). The app calls it at `SENDER_URL` (`src/config/firebase.ts`); while that's empty the admin screen offers no messages.
- `src/sw.ts`: the service worker: offline, group messages (shown even while the app is open), and the "recap ready" push (FCM). A notification with the custom data `recap = <seasonId>` opens that recap directly.
- `src/cling.ts`: the "cling" on every tap, the recording in `src/assets/cheers.wav` (0.45 s, CC0, see "Tapping") played through Web Audio and cached for offline. Never throws, so a phone without sound taps the same.
- `scripts/`: local scripts. `seed-emulator.ts`, `setup-group.ts`, `create-season.ts` (its plan logic is `src/lib/seasonPlan.ts`, unit tested), all through `adminSdk.ts`; `wipe` waits until we decide what it deletes (see "Open decisions").
- `src/config/firebase.ts`: the live project's web config and the public web-push key (`FCM_VAPID_KEY`). Public, safe to commit. While the push key is empty, the app doesn't offer notifications.

### Firebase project
- Project ID **`happynewbeeer`** (three e's; it can't be renamed). The app's address stays **`happynewbeeer.web.app`** (decided 7 Nov 2026). The invite link is `happynewbeeer.web.app/j/<code>`; the code itself is kept only in the Firebase console, never in the repo.
- The test season's admin account ID is set in `firestore.rules` (`adminUid()`, filled in 3 Dec 2026 after Billis's first Google sign-in). Each group's admin is `adminUid` on its group document, set by `setup-group`.
- `src/updates.ts`: reloads the app when a new version has taken over, only right after opening, in the background, or when it next goes to the background, so it never interrupts a tap.
- Placeholders to fill in later: the app name in `vite.config.ts`. The icon is C4 · Cheers (26 Dec 2026): `public/icons/icon-cheers-192.png`, `icon-cheers-512.png`, `icon-cheers-maskable-512.png` (artwork shrunk to the safe zone) and `apple-touch-icon-cheers.png`, plus the small copy inside the Install screen's key (`src/assets/ui/key-icon.svg`). A new icon needs new file names, or Android keeps the old one.

---

## Open decisions

- **Reveal & notification mechanism**: a temporary choice is in place (see "Reveal & notification"). The goal of a true one-click is to be revisited later. It doesn't affect screens or data structure.
- **App name on the home screen and icon.** We'll design them with the screens. **Icon decided 26 Dec 2026 (Triantafyllos): C4 · Cheers**, two ink mugs with yellow beer and white foam clinking, on white (Figma file "Happy New Beer · app icons", board "Fresh start"). Built and deployed the same day (hosting, commit `fc91b80`; new file names `public/icons/*-cheers*`, so Android picks it up). Billis had leaned towards the tilted bottle on yellow (D): his yes is still to come. The name is still open.
- ~~**Counter + button design**~~ **Decided 10 Dec 2026: v13 Bottle 1 · Tall & slim** (the ink longneck: clink, crown cap flies off, spill, "+1"), agreed by Triantafyllos and Billis; **built 11 Dec 2026 and approved by both** (see "Counter screen: where the design stands"). Still open: the "Press the beer" hint shown above the bottle on the Figma screen (not built; add it or not).
- **Wireframes v1** (28 Nov 2026, replaces the 9 Nov ones): Figma page "Wireframes – v1 (layout only)", with every screen including admin. **Counter screens reviewed by Billis on 3 Dec 2026** (section "2 · Counter & Today" now holds the reviewed screens). **Recap, My seasons and Admin reviewed on 6 Dec 2026:** the recap gets a new card order (see "End of year"; drawn as frames 3.1 to 3.8, old 3a to 3f archived), My seasons is approved as is, and Admin is approved as a direction (simple, covering every use case, including the extras 4b "Use another Google account", 4e "Finish Reveal" and 4f push steps; polished once Billis uses it). Joining isn't reviewed yet. **Abandoned or replaced wireframes go to the "Archive" section at the bottom of the page** (each title says why), so they don't clutter the active screens. **Screens are built from components** (decided 3 Dec 2026): the counter screens are instances of `WF / Counter screen` in the section "0 · Components (wireframe)", with fixed zones so **the + stays in the same spot whatever the number or Today shows**. The styled component library comes later with the real screens, once the look and the + are picked. Details and open questions in [`docs/DESIGN-NOTES.md`](docs/DESIGN-NOTES.md).
- **Ended season's recap entry**: a normal button (R8a, decided 3 Dec 2026). Pending: a warm picture above it, or not.
- **"beers. all of us."**: keep or drop, after trying the counter without it.
- **What `wipe` deletes**: decide once testing ends. Test taps never mix with 2027 (taps belong to one season), but people and devices are shared across seasons. One idea, not decided: delete the test seasons with their taps and recaps, plus every person and device except a keep-list, so testers who aren't in the group (e.g. a co-developer) disappear without hand removal and anyone can rejoin with the link.
