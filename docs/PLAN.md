# Build plan

**Status: agreed on 7 Nov 2026** (decisions are written into the README). It covers how we build what `README.md` describes. The README stays the source of truth: if the two disagree, the README wins until we agree a change and update it.

**Goal:** the group uses the app in one big test season until 2027 (`phone-tests`, see README "Seasons"), then the real season from 1 January 2027.

**Scope:** everything here is **v1**: the 2027 season, ~~one friend group, Billis as the only admin~~ **two friend groups, each with its own admin (Billis, Triantafyllos; decided 12 Dec 2026, section 11)**, Athens time for everyone. Improvements and next versions get built during 2027 (README "Out of scope for v1").

## Where we are (start here) · updated 27 Dec 2026

This is the catch-up point for both of us and our agents. Details are in the sections below; keep this short block current whenever something changes.

**Admin lockout happened and is fixed (26 Dec 2026):** Triantafyllos reinstalled the app and couldn't log back in (their name is reserved as admin). On Billis's OK, `adminUid` on `sxolari-gang` was moved in the Firebase console to the new install's login. Confirmed in the console: they rejoined as the same person, are admin again, notifications are on, and Google sign-in is now linked. No code, rules or deploy changed. How to do it again: DESIGN-NOTES, "Reinstalling, and the app icon". Billis confirmed the Google sign-in was done inside the installed iPhone app (test C passed). **Decided by Billis:** build an easy way for an admin to get back in with Google; being sketched first. Built since, see the next entry.

**Admin log-in by name (26 Dec 2026, Billis's idea; built and deployed 26 Dec, hosting only, commit `80ac81c`; not tried on a real phone):** typing an admin's name with the right group code and pressing Join offers Google sign-in; friends see no Google anywhere. No rules change. Checked on a local Firebase with a stand-in for Google's window. DESIGN-NOTES, "Admin log-in by name".

**Not yet tested on a real phone (26 Dec 2026; no testing for now, Billis's call):**
- **Message your group:** never sent for real, so arrival, timing and whether a tap opens the app are unknown. **A test reaches real users:** everyone in the sender's group gets the notification.
- **Lost-code fix** (the code reaches the installed app, iPhone and Android): a spare phone can check it up to the log-in page without affecting anyone. Pressing Join there adds a real member to the group. An admin must not delete their app to test it (lockout).
- **Copy code and Paste the code:** same as above, harmless up to pressing Join.
- **Triantafyllos's Google sign-in in Admin:** done on 26 Dec (the console shows Google linked to their login). It was inside the installed iPhone app (Billis).
- **Notification reminders:** the banner shows on a phone with notifications off; unknown are the real permission question, turning them on from Settings (does the banner go away), and the iPhone browser tab. Only affects the phone you try it on.
- **Admin log-in by name:** unknown is whether Google's window opens from the log-in page in the installed app. An admin who tries it by deleting the app can be let back in by hand if it fails (DESIGN-NOTES, "Reinstalling, and the app icon").

**Notifications hard to miss (26 Dec 2026, Billis; built and deployed 26 Dec, hosting only, commit `cacae7a`; not tried on a real phone):** a phone without notifications gets a banner (on the counter's "days left" line, at the bottom of Starts in…), a row in the 👤 menu and steps to turn them on; a phone with them on sees nothing. Deployed on Billis's OK together with the new icon. DESIGN-NOTES, "Notifications: hard to miss".

**Joining with the group code (26 Dec 2026, Billis's report):** the code didn't reach the installed app, on iPhone or Android. **The fix is deployed** (hosting, commit 8b933b1), not checked on real phones. Billis chose option 2 (copy and paste for the group code); its screens are approved, built and **live** (26 Dec, commit 491bdf4), not yet tried on a real phone. DESIGN-NOTES, "Joining with the group code".

**App icon: C4 · Cheers (26 Dec 2026, Triantafyllos's pick; built and deployed 26 Dec, hosting only, commit `fc91b80`):** two ink mugs clinking, on white, from the 30+ options in the Figma file "Happy New Beer · app icons". New icon files (`public/icons/*-cheers*`), the manifests, the favicon, the notification icon and the Install screen's key all use it. Tests, lint and build pass. **Live since 26 Dec ~13:10 Athens** (Triantafyllos asked for the deploy; this deploy also shipped Billis's group code Copy code / Paste the code screens, which were built but not yet live). Billis's yes on the icon still to come. iPhones need the app removed and added again to see it, except Triantafyllos (admin), who shouldn't delete theirs.

**Delete and reinstall, and a new app icon (26 Dec 2026, Billis; checked in the code, app unchanged):** members keep everything (same name and the group's invite link), but an admin who loses the phone's storage (deleting the app on iPhone) is locked out: **Triantafyllos shouldn't delete theirs**. An icon with the bottle is drawn in three versions, **waiting for Billis's pick**; nothing is live. *(Same day: 10 more minimal options drawn for Triantafyllos in a separate Figma file, "Happy New Beer · app icons"; waiting for a pick. DESIGN-NOTES, same section.)* Details and a suggested fix (waiting): DESIGN-NOTES, "Reinstalling, and the app icon".

**Today is behind a ranking button (Billis: "make the new today feature", 27 Dec 2026; live since 27 Dec 2026, hosting only, not tried on a real phone):** the list no longer stands beside the number. A ranking button there opens a drawer with a spilled-beer edge; while it's open a tap on the greyed screen closes it and counts no beer. No data or rules change. Checked in a headless browser with fake data, not on a phone. Pushed and deployed on Billis's OK. The calls Claude made while building are listed in DESIGN-NOTES, "Today behind a ranking button". Figma matches (27 Dec): the counter frames on the UI and wireframe pages show the ranking button, with the drawer open on R4 and R5.

**Wireframes, UI v1 and the app in line (26 Dec 2026, Billis's ask; Figma and docs only, nothing deployed):** styled 4h, 4i, 4j drawn on the UI v1 page, Admin home 4c and 4c-2 now show Invite link and Message, stale frames (old 4c/4c-2, 1a-main, "Open the invite link", 1e) archived, 1d wording updated on both pages. Details and what is still different: DESIGN-NOTES, "Wireframes, UI v1 and the app brought in line".

**Send a message to your group (26 Dec 2026, Billis; built and deployed; a real send not yet tested):** a push from an Admin sub-screen to the admin's own group, both admins alike, sent by a free Cloudflare Worker (`worker/`). Checked: 80 unit tests, type check, build, lint (one old warning), and clicking through 4g to 4j with fake data. **Not checked: a real push to a phone.** Done 26 Dec: Billis made a free Cloudflare account and connected it to Claude; the Worker is up at `https://happy-new-beer-sender.happynewbeeer.workers.dev/` (the `happynewbeeer` subdomain was Claude's pick; it can be changed in the dashboard, then `SENDER_URL` follows). The send-only service account `message-sender` (role Firebase Cloud Messaging API Admin only) was made, Billis pasted its key into the Worker as the secret `SERVICE_ACCOUNT`, and `SENDER_URL` is set. Checked: the address answers, accepts the app's origin and reads the key; signing with it is only proven by a real send. Pushed and deployed (hosting only) on Billis's OK, 26 Dec; the live site serves the sender address. Next: send a real message to a phone. DESIGN-NOTES, "Send a message to your group".

**Triantafyllos is admin of sxolari-gang (26 Dec 2026):** set in the Firebase console on Billis's OK (`adminUid` on the group, their person `reserved`). Their Google sign-in in Admin was confirmed later the same day (see the lockout entry above). An admin's name is reserved, so a new phone or reinstall needs `adminUid` moved by hand.

**One Install screen for every iPhone browser (24 Dec 2026, Triantafyllos; deployed 24 Dec, hosting only, commit `070a114`):** Safari, Chrome and Edge on iPhone all get 1e2 (Firefox keeps "open in Safari") (Share → Add to Home Screen); 1e is retired (DESIGN-NOTES, "One Install screen for every iPhone browser"). Checked: unit tests, type check, lint, build. Not checked on a real iPhone yet. Figma 1e still to be archived.
- **Ink keys deployed** (24 Dec 2026, Triantafyllos): the Share, Add and app-icon keys next to each step, hosting only, commit `9054c75`. Tests, lint and build passed first.
- **Same evening: the ink keys next to each step** (Share, Add, the app icon, as in Figma 1e2), and the title block centred like the frame. Checked in a browser at iPhone 13 and SE sizes; tests and build pass.

**Two groups are live (23 Dec 2026, Billis: "make all u said and deploy"):** everything below (the merge, the Install screens, Message your group) is deployed. Billis revealed `phone-tests` himself first (confirmed read-only in the console: `status: "revealed"`, total 218, before anything else ran). Then, in order:
1. `setup-group` for **karthsh-gang** (Billis's group, admin set directly from his known account ID) and **sxolari-gang** (Triantafyllos's group; group and invite code made, admin not set yet — see below). Group ids were generated as asked; names are Billis's own words, unchanged.
2. `create-season --group <id> --from 2027 --until 2031` for both groups.
3. `firebase deploy --only firestore:rules`, then `firebase deploy --only hosting`. Both succeeded.
- **Install screens checked against the real Figma frames and fixed** (session ran as Remote Control on Billis's own machine, so Claude in Chrome reached his signed-in Figma and Firebase console directly): 1h's lead line and its "No button?" fallback, plain (non-bold) step text in 1e/1e2, 1e2's exact step wording, 1f's device-general copy, and the swash heading to match Join. Commit `1e7ee2c`.
- **Not done, by design:** the old top-level `2027` season and the old test-season invite code are still in the console (harmless now: nothing in the new build reads them, and `src/updates.ts` moves every open phone onto the new code within moments; cleanup is optional, not deploy-blocking).
- **Still waiting on Triantafyllos:** he needs to open `sxolari-gang`'s invite link and join as "Triantafyllos" first; then `setup-group` run again (no `--admin-uid` needed, found by name) sets him as that group's admin. He does **not** need Google sign-in before that step — only afterwards, to actually use Admin mode (the rules check the signed-in account, which is why that step waits for him specifically).
- **A service-account key now exists** (`happynewbeeer-firebase-adminsdk-fbsvc-a207104eec.json`, generated 23 Dec 2026, on Billis's own machine in `Downloads`). Its content was never printed anywhere in a chat, committed, or stored outside Downloads; only its path was passed to `setup-group`/`create-season`. Billis may want to move or delete it once the two groups are fully set up.
- Checked before deploying: 59 unit tests, 112 rule tests, lint, build. Not checked: real phones with the two new invite links (that's next, once people actually join).

**The `two-groups` branch is merged onto `main` (23 Dec 2026, local commit only, not pushed or deployed):** Billis asked to move to the two final groups for the real 2027 run. The `two-groups` branch (12 Dec 2026, section 11: `members/`/`groups/{id}/…`, per-group admin and invite codes, `setup-group`, `create-season --group`, `src/updates.ts`) was built before UI v1, the log-in page, Reveal-ends-the-season and the 👤-menu/My-seasons/γεια-μας work, so a straight merge conflicted in `src/App.tsx`, `src/main.tsx`, `src/data/firebaseBackend.ts`, `src/screens/AdminScreen.tsx`, `src/screens/StartsInScreen.tsx` and `tests/rules/firestore.rules.test.ts`; `firestore.rules`, `README.md` and `docs/PLAN.md` merged cleanly. Each conflict was resolved by keeping the current UI v1 ink screens and threading the group's data (`member.groupId`, `member.admin`, the group-scoped backend calls) through them, not by reverting to the plainer `two-groups` versions.
- **Gap found and fixed while merging:** the group season rules (`isGroupRevealStep` in `firestore.rules`) didn't carry over the 22 Dec "Reveal ends the season itself" change (`isCloseStep`), so a group's admin could only Reveal an already-ended season, not end a running one early as Billis asked for and as Admin's UI already offers for any season. Added the matching `isGroupCloseStep()` and widened `isGroupRevealStep()` to use it, mirroring the test season's rule exactly. The "closing a running season ends it now" rule tests now run for both scopes (the test season and a group season) via `describe.each(SCOPES)`, 7 tests × 2 scopes.
- **Checked after merging:** 59 unit tests, 112 rule tests (was 98 on the `two-groups` branch; +14 from running the Reveal/close-step suite over both scopes), lint (one pre-existing warning, unrelated), build. Not checked: a browser with the Emulator (no UI change was needed beyond the merge itself, since `CounterScreen`/`RecapScreen` already used `member.groupId` after merging without a conflict).
- **Not done:** nothing deployed, pushed, or changed in the live database. The go-live steps (revealing the test season, `setup-group` for both groups, `create-season --group`, deploying rules then the app, retiring the test season) are written up fresh for Billis in the project thread; see the project chat/thread for the plan and what needs his decision first.

**Install screens and "Message your group" built (23 Dec 2026, Billis's go-ahead; local commit on `main`, not pushed or deployed):**
- **Install first, on every system** (README "Screens", decided 12 Dec; wireframes 1e, 1e2, 1h, 1f): `src/screens/InstallScreen.tsx`, with `src/lib/install.ts` (already on `main` since the log-in page work) picking which of the four screens a browser gets, and the new `src/lib/installPrompt.ts` capturing Android/laptop's own install prompt so 1h's "Install app" button can trigger it, falling back to the menu steps where no prompt fires. `App.tsx` shows it before Join, skipped once installed (`display-mode: standalone` / `navigator.standalone`) or once "Continue in the browser" has been chosen on this browser before (remembered the same way as the invite code). **Not checked against the Figma frames pixel for pixel**, since Figma wasn't reachable this session: wording and steps follow the README/DESIGN-NOTES text and reuse the existing ink components (the numbered-badge list from the admin push steps); check it against Figma once it can be opened.
- **"Message your group" in Admin (Billis's ask, 23 Dec: "include the message-to-group-notif feature"):** docs/PLAN.md section 11 fix 9(b). A title and message field, Copy buttons for each, and a Copy-address button for every phone in the group that has notifications on (`Device.fcmToken`, now read by `watchAdmin` for the admin only — no rules change needed, the admin could already read its own group's whole member docs). Prepares the message only: nothing is sent from the app, since no secret key is ever put in it (README "Reveal & notification"). Not checked against the live console's exact "Send test message" steps (no console access this session).
- **Fixed along the way:** the Admin screen's Invite-link "Copy link" button was a plain unstyled `<button className="secondary-button">` left over from the `two-groups` branch (that class doesn't exist in the ink stylesheet); it's now an `InkButton`, matching every other button on the screen.
- Checked: 59 unit tests, 112 rule tests, lint, build, and the whole flow in a browser with fake data (Install → Continue in the browser → Join → counter → Admin → Invite link, Message your group, who has joined), no console errors. Not checked: real phones, the other three Install screens' exact wording on an actual iPhone/Android (only `browser-install` was seen live; the others are covered by `install.test.ts`'s user-agent matching, already passing, but not eyeballed in a real browser).
- **Scanned for other settled-but-unbuilt features (Billis's ask, 23 Dec)**: nothing else qualified. The only other item found was the "Press the beer" hint above the bottle, which the README itself leaves open ("not built; add it or not") — left alone, since it isn't decided either way.

**Log-in page on `main` (22 Dec 2026, Billis, built, pushed and deployed 22 Dec, hosting only, commit `737493c`; rules and data unchanged; the live JS, CSS, service worker and both manifests are identical to the local build; checked before the deploy: 59 unit tests, 53 rule tests, lint, build):** the join screen now asks for the **invite code and a name** (Figma 1a/1b/1c), so a phone that got logged out, or an iPhone icon added from the plain address, can log back in by pasting the link or the code once; the code is remembered on the phone, and Apple devices get a manifest without `start_url` so an iPhone icon added from the invite link keeps the code. There is no separate password: the invite code is the shared secret. Built from the `two-groups` branch's own files (`src/lib/invite.ts`, `src/lib/install.ts`, `src/appleManifest.ts`, the `vite.config.ts` manifest split) so that branch merges cleanly later; **the Install screens and the group data model are not included.** DESIGN-NOTES "Log-in page on `main`". Checked: unit tests, lint, build, browser with fake data. Not checked: real phones; Apple manifest on an iPhone (needs a deploy). Replaces, for the log-in page only, the 18 Dec order that it waits for the two-groups build. Deploy: hosting only. After deploying, phones need the app closed and reopened once.

**Live right now** (https://happynewbeeer.web.app), deployed 3 Dec 2026: join, tap, live total, offline taps, plus **Today** (day records + rules), **corrected time** (clock offset measured) and **admin mode** (👤 menu, Google sign-in, who has joined, Reveal that freezes every tap into the recap). Billis's account ID is set in `adminUid()`.
- Packages updated before the deploy (minor/patch only: firebase 13.4, firebase-tools 15.38, vite 8.4, vitest 5.1.2, oxlint 1.96, …). Checked: 24 unit tests, 46 rule tests, lint, build.
- Seasons in the console: `phone-tests` (the one big test season, 7 Nov 2026 until 00:00 1 Jan 2027 Athens) and `2027` (starts exactly when the test season ends).
- Still by hand in the console: `people/billis` → `reserved: true` (section 8, "To go live" step 5), if not done yet.
- **Deployed 3 Dec (night), app only:** slice 1 (counter layout: Today on the right of the number with tops aligned, the number sized by its digit count, no "beers. all of us."), slice 2 (last-day countdown "05:42:17 left") and slice 5 (the "cling" on every tap, `src/cling.ts`). Checked: 25 unit tests, lint, build, and in the browser with fake data (tops aligned, 2/3/4 digits all fill the same 180px box, taps work, no errors). Not checked: how the cling sounds on real phones (that's test F). The cling follows the iPhone silent switch (Billis, 3 Dec). Billis's pending fix (the Figma wireframe refactor) was done first. To see it on a phone, close the app fully and reopen it once.
- The live app still shows the "recap coming soon" note on the counter after midnight. **Changed 3 Dec:** that moves to the ended season's own screen (README "End of year"), to build with My seasons.

**Built 6 Dec 2026, deployed 6 Dec 03:22 Athens (hosting only, commit 30506c5; rules unchanged)** (details in section 8): My seasons + the ended-season screen, the Recap (8 cards) + the dot on 👤, admin mode matched to wireframes 4a to 4f, push notifications (FCM, with the Allow notifications screen 1d), and the `create-season` script. Checked: 43 unit tests, 46 rule tests, lint, build, and every screen in a browser with fake data. Next: close the app fully on each phone and reopen it, then test B (push) and test F (cling) again. Waiting for Billis's OK: small recap wordings (DESIGN-NOTES, "Building the recap and My seasons"). The Allow notifications screen (1d) is fine as built (Billis, 6 Dec). The web-push key is in `src/config/firebase.ts` (Billis, 6 Dec).

**Built 11 Dec 2026, approved by Triantafyllos and Billis the same day, deployed the night of 11–12 Dec by Triantafyllos (hosting only, commit `dd78505`; rules unchanged): the + button is the beer bottle** (v13 Bottle 1 · Tall & slim, decided 10 Dec; details in section 8, commit `ee358d8`). `src/components/BeerButton.tsx`, drawn from the Figma paths with the prototype's motion (press, clink with the cling, cap flies off, spill, "+1", settle). Checked: lint, 43 unit tests, build, and in a browser with fake data (each state against Figma, a tap counts once on release, sliding off cancels, 5 fast taps = 5 beers, keyboard, reduced motion, 390×844 and 320×568). Tried on Triantafyllos's iPhone over Wi-Fi before the deploy (fake data, Safari): it runs. Next on the phones: close the app fully and reopen it once, try the feel and rerun test F (the cling now plays 110 ms after release, when the bottle tips).
- **How Triantafyllos tries it on his iPhone** (11 Dec, he'll do it later):
  - **Quick look now, same Wi-Fi:** `npm run dev:fake` on the laptop, then Safari on the iPhone at `http://<laptop-ip>:5173/j/anything` (the dev server already accepts the network, `host: true`). Fake data, normal Safari tab, can't be installed (plain HTTP). If it doesn't load, allow Node.js through Windows Firewall on private networks.
  - **Real test, installed app:** needs a deploy. ✅ Done: Triantafyllos's Google account turned out to have access to the project already, so he logged in on his laptop (`npx firebase login`) and deployed from there. **Either of us can deploy now.**
  - **What happened on the iPhone (11 Dec):** plain `http://<laptop-ip>:5173` gave "couldn't establish a secure connection" (Safari insisted on HTTPS). What worked: the dev server over HTTPS with a self-signed certificate, which iPhone only accepts if the certificate is marked for server use (`extendedKeyUsage=serverAuth`) and lists the laptop's IP; then "Show Details → visit this website". The certificate and the HTTPS config were kept in a temporary folder, not in the repo. Over mobile data the laptop can't be reached at all: use the deployed app.
  - **Suggestion, not decided:** a Firebase preview link (`npx firebase hosting:channel:deploy bottle`, a separate HTTPS address that expires after 7 days) to install and try it without changing the live app for everyone. Uses the real database, so taps count in `phone-tests`. Same login needed.

**UI v1 deployed 21 Dec 2026 by Triantafyllos (hosting only, commit `3552862`; rules unchanged):** every screen in the bottle's ink style, with its motion (details in section 8). This is the current live build. Checked: 43 unit tests, lint, build, and that the live site serves the new build. Not checked on real phones: close the app fully and reopen it once to get it. **For Billis:** look at it live, especially the Join and message screens; the handoff asked for a screenshot of those before the deploy, and the repo has no record of that.

**Reveal ends the season itself (Billis, 22 Dec 2026, built the same day; supersedes the console edit below):** Reveal in Admin now works on a running season: one press ends it at that moment (`endsAt` = server time), closes it and saves the recap. One small rules change (`isCloseStep`, 7 new rule tests, 53 in total), so **rules are deployed before the app**. The push stays manual. The 2027 season can't be affected (it hasn't started, and the rule refuses), and it still starts by itself at 00:00 on 1 Jan. Admin shows a running season's Reveal as a quieter (secondary) button; its confirm screen adds "ends right now" and "Everyone sees Starts in… until 2027 begins on 1 Jan". **Deployed 22 Dec 2026 (Billis: "yes deploy"): rules first, then hosting, commit `d59f1d6`; the live JS and service worker are identical to the local build, and the live bundle contains the new confirm text.** Not pushed to GitHub (left to Billis). Not done by this change, by design: ending the test season, pressing Reveal, sending a push (Billis does these). Next: Billis runs [`REVEAL-TEST.md`](REVEAL-TEST.md); the rule has only been tested in the emulator, so the first real Reveal is its first live use (if it fails, the app shows "Reveal stopped: …" and pressing it again, or the console edit of `endsAt`, is the fallback). The older plan, kept for history: **Decided 22 Dec 2026 (Billis, on a card): the test season ends early, by hand.** To reveal the test recap now, Billis sets `phone-tests` `endsAt` to the current time in the Firebase console, then presses Reveal in admin mode (the app offered Reveal only after a season's end date). Real members then see only "Starts in…" until 00:00 on 1 Jan (2027's `startsAt` is unchanged), as decided on 12 Dec. **Known gap, found while writing the list:** the Starts in… screen has no 👤 menu, so until 1 Jan the recap opens only from the push link (`/?recap=phone-tests`), and Billis can't open Admin from that screen either, so Reveal must be done before the edit takes the live counter away, or from the link. **Closed the same day** by the 👤 menu on Starts in… (next paragraph). The step-by-step list is [`REVEAL-TEST.md`](REVEAL-TEST.md).

**👤 menu on Starts in… (22 Dec 2026, Billis, on `main` and deployed 22 Dec, hosting only, commit `f0dd40e`; rules unchanged):** Starts in… now has the same 👤 menu as the counter, in the same spot, so the test recap (My seasons) and Admin (Reveal) are reachable while waiting for 1 Jan; My seasons lists the coming season first while nothing is running, so there's a way back to Starts in… (Billis picked that on 22 Dec). Needs the `2027` season document in the console (it's there since 7 Nov). Figma updated (frames 2, 2 with the recap dot, 3i). Billis's wish for later, **not built, not decided**: a proper, consistent rule for where the 👤 shows across all screens (audit in DESIGN-NOTES, "👤 menu on Starts in…"). Billis ends the test season by hand soon (console edit of `phone-tests` `endsAt`, then Reveal), so everyone lands on Starts in… until 1 Jan.

**Admin: Reveal inside the season's box (22 Dec 2026, Billis; on `main`, deployed 22 Dec, hosting only, commit `ad7100a`; rules unchanged):** the Reveal and Finish Reveal buttons sit inside the season's box, which turns light yellow while it waits for Reveal (Billis chose "light box, yellow button" on a card). Also fixed the same day: the swash covering "beers. all of us." on Starts in… (see DESIGN-NOTES, "UI v1 built into the app"). Figma 4c and 4e match.

**First real push sent (22 Dec 2026, Billis):** from the Firebase console, target User segment → App "Happy New Beer web"; it arrived a few minutes late. Admin's push steps (4f), `docs/REVEAL-TEST.md` step 11 and Figma 4f now list the verified route (DESIGN-NOTES, "Admin: the push steps"). On `main`, deployed 22 Dec (hosting only, commit `ad7100a`).

**The pop says "γεια μας!" one tap in three (22 Dec 2026, Billis; on `main`, deployed 22 Dec, hosting only, commit `ad7100a`; rules unchanged):** README "Tapping", DESIGN-NOTES "The pop says γεια μας!…". Hand-lettered ink pop, display only; Figma `Beer pop / Ink · γεια μας!` (214:22). Billis hasn't seen the lettering yet.

**Figma matched to the app (22 Dec 2026, Billis's ask):** Starts in… (no "of 6", no "?" circle), recap summary 3.8, Admin season names and Reveal confirm wording, the invite card moved to 4c-g and 4c-2-g, and 1b's error line now follow the app; everything else already matched (DESIGN-NOTES, "Figma brought in line with the app"). New frames the same day: R10 (γεια μας! pop), today's Join and the message screens, 3j (My seasons, "recap ready"). Docs and Figma only, nothing deployed.

**My seasons rows made shorter (22 Dec 2026, Billis said yes; on `main` and deployed 22 Dec, hosting only, commit `558c72c`; rules unchanged; Billis picked option 1 on a card):** every row is two lines: the name alone ("2026 · test season", "2027") and underneath "recap ready · 214 beers", "ended · 214 beers", "live · 1,284 beers so far" or "starts in 21 days"; no "showing now" text (the marker shows it). One line at 390 and 320 px. Figma 3g, 3i and 3j match (DESIGN-NOTES, "My seasons row labels"). Checked before the deploy: 43 unit tests, 53 rule tests, lint, build; the live JS, CSS and service worker are identical to the local build and contain the new row wording.

**Tests on real phones** (section 2):
- ✅ Test D (offline) on Android, ✅ installs on Android and opens full screen (session 2).
- ⬜ **iPhone tests A and D: Triantafyllos**, with his agent, following [`PHONE-TESTS.md`](PHONE-TESTS.md). Results go in section 2.
- ⬜ Test B (push) once deployed. ✅ Test C (Google sign-in in the installed iPhone app) passed on Triantafyllos's iPhone, 26 Dec 2026.
- ⬜ **Test F (new, 3 Dec): the "cling" sound on every phone.** Runnable now (the 3 Dec build is deployed).
- ✅ **New cling built, not deployed (6 Dec):** the synthesized clink sounded like "nail on glass", so it's now a real CC0 recording of two glasses in a cheers that Billis picked (DESIGN-NOTES, "The cling"). Checked: 25 unit tests, lint, build (the sound is in the offline cache), and in the browser with fake data (it loads and plays on every tap, no errors). Not checked on real phones: rerun test F after deploying (app only, no rules change).

**Design** (Figma, page "Wireframes – v1 (layout only)"):
- ✅ **Counter screens reviewed by Billis (3 Dec 2026).** Today next to the number, responsive number, no "beers. all of us." (on trial), live countdown on the last day, and a season is live (+) or ended (recap where the + was). All of it is in [`DESIGN-NOTES.md`](DESIGN-NOTES.md) under "Review round 1"; drawn in the new section **"2 · Counter, review round 2"** (R1 to R9).
- ✅ **Round 2 reviewed (3 Dec):** number and Today list top-aligned as a grid, all 6 names is fine, ended season uses a normal recap button (R8a; a warm picture above it is pending), dot on 👤 for an unopened recap.
- ✅ **Wireframe structure (3 Dec):** the + now has a fixed spot on every counter screen, and the counter screens are built from components (section "0 · Components (wireframe)"), so a change follows everywhere. 2e is up to date again. Details in DESIGN-NOTES, "Wireframe structure". Open: the app pins the + near the bottom, the wireframe in the middle of the lower area; decide with the + design.
- ✅ **Unrecorded chat closed (3 Dec):** the "extra admin wireframes" from another chat were only offered, never drawn; skipped. Details in DESIGN-NOTES.
- ✅ **Recap, My seasons and Admin reviewed (6 Dec).** Recap: new order with 8 cards (total, your cards, then group cards with the leaderboard last; new "beer twin" and "around the clock" cards). My seasons approved as is. Admin approved as a direction, with 4b, 4e, 4f. Details in DESIGN-NOTES, "Review round 4"; order in README "End of year". Figma redrawn the same day (frames 3.1 to 3.8; old 3a to 3f archived).
- ⬜ Review Joining (Claude's 1c suggestion is in DESIGN-NOTES).
- ✅ + button picked (10 Dec): v13 Bottle 1 · Tall & slim. Built 11 Dec (see above).
- ⬜ **UI v1, every screen in the bottle's style (started 12 Dec, Billis's ask; due before the test season ends):** **every screen is styled in Figma (13 Dec)**, on its own page "UI v1 · style & screens": style sheet and components, counter screens, motion flows (total and Today, menu, recap dot, recap swipe), joining and install, recap and My seasons, admin. Ink replaces the README's glass; look and motion approved by Billis (12 Dec). **Billis approved the whole Figma design on 18 Dec 2026, and Triantafyllos builds it into the app on `main`.** **Built 21 Dec 2026** by a project Claude thread at Triantafyllos's ask, **on `main` since 21 Dec (Triantafyllos ran it locally, "it works perfect"), deployed the same day (hosting only)**: every screen and motion (M0 to M6), checked in a browser with fake data at 390×844 and 320×568 (DESIGN-NOTES, "UI v1 built into the app", lists the differences from Figma). Next: Billis looks at it live, then Reveal once the test season has ended. The map for that is [`UI-V1-HANDOFF.md`](UI-V1-HANDOFF.md): frames with node ids, tokens, components, motion, order of work, what stays untouched. App changes list: DESIGN-NOTES, "UI v1". **Order (Billis, 18 Dec): the new design on `main` first, then the test season's recap (Reveal), then a review of how it looks, then the two-groups build** (which carries the log-in page and Install screens, so those frames wait). This replaces the 13 Dec wish that the log-in and Install work come before the test season ends. Later, not now: consider moving Today away from the top right corner.
- Rule: new screens get a wireframe round before code (section 6).

**Building in small slices** (agreed 3 Dec 2026, so not too much code lands at once): ✅ 1 counter layout, ✅ 2 last-day countdown, ✅ 5 cling (all three deployed 3 Dec). ✅ **3 My seasons + ended-season screen** and ✅ **4 Recap screen + the dot on 👤** (built 6 Dec, not deployed; see section 8).

**Next, in order:**
1. ✅ 3 Dec build deployed. Try it on phones (incl. test F, the cling). ~~Review Recap and Admin wireframes~~ (done 6 Dec; Joining still open).
2. ✅ **+ button deployed** (night of 11–12 Dec, Triantafyllos). Now everyone closes and reopens the app, tries the bottle and reruns test F.
3. iPhone tests A and D (Triantafyllos).
4. Tests B and C (C = Google sign-in in an installed iPhone app).
5. ~~Slices 3 and 4; adjust admin mode's code to the agreed wireframes; push notifications (FCM).~~ Built 6 Dec (section 8). Push needs the web-push key from the console before it does anything; then deploy and run test B.
6. ✅ `create-season` built 6 Dec (run it once with the key). `wipe` waits for the decision on what it deletes. Install on all 6 phones (by 20 Dec).

**Found 11 Dec 2026 (Triantafyllos, iPhone): installing from the invite link doesn't work on iPhone.** Opening `/j/<code>` in Safari works, but the home-screen app opens `/` (the manifest's `start_url`), without the code, so it waits on "Open the invite link". On iPhone the installed app also has its own storage, separate from Safari, so joining in Safari first doesn't carry over (Android shares it, which is why Android installs worked). **Chosen direction (Triantafyllos, 11 Dec): a log-in landing page**, so the app works on both iPhone and Android whatever address it opens at; this is idea 2 in section 10 and gets a wireframe round before code (section 6). Options considered: (a) drop `start_url` so the app starts at the page it was installed from, the invite link; installed phones just reopen fine because members never need the code again; iPhones re-add it from the invite link; (b) let the Join screen accept a pasted invite link or code when opened without one (a Join screen change, fits idea 2 in section 10); (c) both.

**Under discussion (11 Dec 2026): log-in page and groups made from inside the app.** Decided so far (Triantafyllos): one admin per group (its creator, via Google sign-in), creating a group is the only way to become admin, one group per phone for 2027. Still open and the proposal: section 11. Nothing built yet.

**Decided 12 Dec 2026: install first on every system** (Install screens 1e, 1e2, 1h, 1f with a quiet "Continue in the browser"; README "Screens"). Started as an Install screen for iPhones opening the invite link in Safari (README "Screens", section 10 idea 5). Wireframes 1e and 1f drawn in Figma (section "1 · Joining & start"), **waiting for Billis's review**, then build. **Joining wireframes updated the same day for the log-in page** (1a/1b with the invite-code field, new 1c without a link, 1g Start a new group, deferred to the next version, invite link on Admin 4c; DESIGN-NOTES "Joining wireframes updated"). **Decided 12 Dec (Billis): drop `start_url`**, so the icon keeps the invite link (README "Joining", section 11 gap 2). Built together with the Install screen.

**Two groups in 2027 (decided 12 Dec 2026, Billis):** Billis's and Triantafyllos's friend groups, separate, same features, one group per person. The test season gets revealed in the next days (recap for everyone in it), then retired; real users only see Starts in… until 1 January. Billis stays the test season's only admin. **Group build done 12 Dec (local commit, not deployed)**: details, checks and the go-live steps are in section 11, "Two groups in 2027".

**Ideas list (11 Dec 2026):** Triantafyllos's running list of things to look into is in section 10, "Ideas to look into". Ideas only, nothing decided or built.

**Low priority, noted (3 Dec 2026):** after a deploy, the first open still shows the old version; the new one appears only after closing the app fully and reopening it (the service worker updates in the background, but the open page keeps the old code). Idea: reload automatically when a new version has taken over, only right at startup so it never reloads mid-tap. Changes how the app updates, so agree it before building.


---

## 1. Decide first

Decided on 7 Nov 2026. The README has the details.

| # | Question | Decision |
|---|---|---|
| 1 | Who owns which track? | **No fixed owners.** Either of us (or our agents) can pick up any task. The repo keeps everyone on the same page: decisions in the README, the plan here. For now we commit straight to `main`. |
| 2 | Do Figma mockups block development? | **No.** We build an MVP with plain screens now and apply the designs when they're picked. |
| 3 | When does the season start? | **Automatically, every year.** A season is a fixed calendar year (00:00 1/1 to 23:59:59 31/12, Athens). No Start button. At midnight the new season starts by itself; the old one waits for Reveal, and its recap then lives in a Results tab. |
| 4 | What happens to a removed person's taps? | **Removal isn't an app feature.** In the rare case it's needed, the admin removes the person **and everything that comes with them** (devices, taps, their share of the total) by hand in the Firebase console. |
| 5 | What dates does the test run use? | ~~December 2026~~ **Changed 28 Nov 2026:** no separate test run. Everything before 2027 is one test season (`phone-tests`, until 00:00 1 Jan 2027 Athens), and its recap is used to test outliers and extremes. |
| 6 | Which Firestore location? | **`eur3` (Europe)**. |

---

## 2. Test these first

Each of these could change the design, so test them before building on top of them. Results go in this file.

| # | Test | Why it could go wrong | If it fails |
|---|---|---|---|
| A | **Installing and joining on iPhone** | On iPhone, Safari and the home-screen app don't share storage, and an invite link opens in Safari. The app may install without the invite code, and rejoining through the link would log in to Safari rather than the app. | Add a "paste your invite link" field to the installed app's Join screen |
| B | **Push on an iPhone in the EU** | Needs the installed app, permission from a tap, and delivery from the console composer. Also check that the composer reaches all web users. | Revisit the notification choice, since the app can't send push itself |
| C | **Google sign-in in the installed iPhone app** | Popup and redirect sign-in are known to be unreliable in home-screen apps. | Try setting `authDomain` to our `*.web.app` address, then discuss other ways to identify the admin |
| D | **Offline survival on iPhone and Android** | Taps must survive closing the app and restarting the phone with no signal. | Discuss a separate queue of our own in IndexedDB |
| E | **Security rules in the emulator** | The tap and counter rules in section 3 rely on two writes checking each other. | Rethink how the total is stored |
| F | **"Cling" sound on every tap, on every phone** (added 3 Dec 2026) | iPhone mutes web sound with the silent switch unless the audio session is set to playback, and there's a reported iOS 26 bug where Web Audio in home-screen apps only works the first time the app runs. | Keep the sound where it works and rely on the visual pop (sound is optional, README "Phone limitations") |

**Results so far**
- **E: passed (7 Nov).** All 27 rule tests pass in the emulator, so the tap and the +1 checking each other works. Also tried end to end on the emulator: two browsers see each other's taps live, a wrong invite code is refused, and taps made offline show at once and sync on reconnect (desktop Chrome; real phones are test D).

Tests A to D need real phones, so do them on a bare deployed app rather than on the dev machine.

**How to run them:** step-by-step script in [`PHONE-TESTS.md`](PHONE-TESTS.md), written so a person and their AI agent can run a session together and record the results here.

### Test sessions (live app, season `phone-tests`)

Further sessions reuse the `phone-tests` season. Add each one here.

**Session 1: 7 Nov 2026, 22:42–22:48 (first official test).** 3 people: Billis (Android), Pavlos (iPhone), Triantafyllos (iPhone). Everyone opened the invite link in the browser; nobody installed it to the home screen.
- Joining from the link worked for all 3, one device each, first tap within 4 seconds of joining.
- 24 taps (Billis 20, Pavlos 1, Triantafyllos 3); the season total is 24 and the database holds exactly 24 taps. Bursts of up to 6 taps in about 2 seconds were neither dropped nor doubled.
- All taps accepted by the rules and filed under `phone-tests` with the right person.
- **Live total confirmed on all 3 phones** (each saw the others' taps arrive).
- Every tap reached the server within 1 second of being tapped, so nothing was tapped offline.
- Noticed: the name is stored exactly as typed (Billis appears as "billis"). Matching ignores case, so it works, but it shows in lowercase. Possible fix (not decided): capitalise the first letter on save.
- Noticed: "billis" isn't reserved in the live database yet (that comes with admin mode), so anyone with the link could join as Billis. Fine while only testers have the link.

**Session 2: 28 Nov 2026, 00:35 to 00:41 (test D, Android half).** Billis, Android, app installed to the home screen from Chrome ("Install app" popup). Same login as in the browser, so no rejoin was needed (same device ID as session 1).
- One normal tap online first (00:35:44), so the total before the test was 41.
- Airplane mode on (Wi-Fi off): 5 taps at 00:37:47 to 00:37:49. The app showed 46 straight away.
- Closed the app and reopened it offline: still 46. Two more taps at 00:38:31: 48.
- **Restarted the phone** with airplane mode still on and reopened the app: **still 48**. The taps survived closing the app and a restart.
- Airplane mode off with the app open: all 7 queued taps reached the server together at 00:41:22.
- Database check: exactly 7 new taps from Billis, each with its offline `tappedAt` (00:37:47 to 00:38:31) and `serverAt` 00:41:22, filed under `phone-tests`. Season total 48, matching the 48 taps in the log: nothing lost, nothing doubled.
- **Test D passed on Android.** The iPhone half is still open.

### Cases still to test

Keep adding to this list as new cases come up; tick them off in a test session.
- **A:** install to the home screen on an iPhone and join there (does the installed app keep the invite?).
- **A:** rejoin with the same name on a second phone or browser, and after clearing the browser's data; check the person isn't split in two.
- **B:** push notification on an iPhone in the EU (installed app).
- **C:** Google sign-in in the installed iPhone app (needs admin mode).
- **D:** tap offline (airplane mode), close the app, reopen with signal, also after a phone restart. ✅ Android (session 2); iPhone still open.
- **F:** the "cling" plays on every tap on all 6 phones (iPhone with the silent switch on and off, installed app, after closing and reopening the app). Needs the sound built first.
- Install on Android and check it opens fullscreen and works the same. ✅ Installs from Chrome's "Install app" popup and works the same and opens full screen (session 2).
- Two people tapping at the exact same moment (already fine in bursts from one phone; check across phones).
- Wrong or missing invite code on the live app is refused.
- A Greek or non-Latin name is refused on a real phone keyboard.
- App left open in the background for a long time, then reopened: the total catches up.
- Bad or switching signal (Wi-Fi to mobile data) mid-tapping.
- Phone with a wrong clock (set a few minutes off): taps still accepted and filed in the right season (needs corrected time).
- Season boundaries: a tap just before and after a season's end (do it on a short dedicated test season).

---

## 3. Data model

**Since the group build (12 Dec 2026, section 11):** each friend group has its own copy of the seasons and people below, under `groups/{groupId}/`, and a phone joins through `members/{uid}` instead of `devices/{uid}`:

```
invites/{code}                       groupId; a phone that has the code can look it up, never list
members/{uid}                        groupId, personId, inviteCode, fcmToken; one group per phone
groups/{groupId}                     name, adminUid (the group's one admin)
groups/{groupId}/private/invite      code (the admin's Invite link card, 4c); admin only
groups/{groupId}/people/{personId}   as people/ below; the admin's own is reserved
groups/{groupId}/seasons/{seasonId}  as seasons/ below, with taps, days and recap
```

The top-level `devices`, `people` and `seasons` below are now the **test season's** data, kept for its stats; the groups' apps never read them.


```
invites/{code}                       no client can read this; created by hand in the console

people/{personId}                    one per human; personId is the normalised name
  displayName, joinedAt
  reserved                           true for Billis, so nobody can claim the name

devices/{uid}                        one per Firebase login; only its owner and the admin can read it
  personId, inviteCode, fcmToken

seasons/{seasonId}                   e.g. "test-2026", "2027"; the one document phones listen to
  status                             open | closed | revealed
  startsAt, endsAt
  total, lastTapId

seasons/{seasonId}/taps/{tapId}      only the admin can read these
  personId, uid, tappedAt, serverAt

seasons/{seasonId}/days/{date}       one per Athens day, e.g. "2027-03-14" (for Today)
  startsAt, endsAt                   00:00 that day and 00:00 the next day, Athens time
  counts: { personId: n }            that day's beers per person

seasons/{seasonId}/recap/final       readable once revealed; written once, never changed

timeSync/{uid}                       used only to measure the clock offset
```

### Why it's shaped this way

- **`people` and `devices` are separate so rejoining works.** A new phone gets a new anonymous ID, so that ID points to the same person through `devices`, and the stats don't split.
- **The total lives on the season document** so opening the app costs a single read. Phones never load the tap log. This keeps us inside the free 50,000 reads a day.
- **Taps are only readable by the admin** so personal counts stay hidden at the server too, not just in the UI.
- **Day records are readable by members only while that day is running** (server time between `startsAt` and `endsAt`), then admin-only. Rules check that `startsAt`/`endsAt` match the date in the ID, so a phone can't stretch a day to keep it readable. This gives Today without exposing past days. Phones listen to one small document for it.
- **There's no `count` field on a tap.** One document is one beer, so a tap can't be worth more than +1.
- **`endsAt` is exclusive: 00:00:00 on 1 January, Athens time** (`2027-12-31T22:00:00Z`). Tap times have milliseconds, and this also counts a tap at 23:59:59.5.

### Name normalising

**Latin letters only** (agreed): the Join screen refuses Greek or other scripts, and the rules reject a `personId` with anything outside the allowed characters. Then trim, collapse repeated spaces and lower-case, as the README says.

---

## 4. Key flows

### Join

1. Sign in anonymously.
2. Create `devices/{uid}` with the normalised name and the invite code. The rules check that the invite exists and that the person isn't reserved.
3. If `people/{personId}` doesn't exist, create it. If someone else created it first, treat them as the same person.

This order means someone without the code can't read anything, including who has joined.

### Tap

Each tap is filed under the season whose dates contain its `tappedAt`, and is one **batched write**, because batches queue offline and transactions don't:

1. Create the tap with `tappedAt` (corrected time) and `serverAt` (`serverTimestamp()`).
2. Update the season with `total: increment(1)` and `lastTapId: <this tap's ID>`.
3. Add one to `counts.<personId>` in the day record for the tap's `tappedAt` day (Athens), creating it on the day's first tap. A tap made offline before midnight that syncs later still goes to its own day.

The rules require the tap and the season +1 together, so nobody can raise the total without logging a tap, or the reverse. A day count can only go up together with a tap of yours, tapped on that day. The reverse isn't enforced: the recap never uses day records (it counts the tap log), so a tap without a day update (e.g. from an app version older than Today) only makes Today undercount. Firestore's persistent cache (`persistentLocalCache`) stores the queue in IndexedDB and updates the number on screen immediately.

Rules sketch, to be proven in test E:

```
match /seasons/{seasonId} {
  allow update: if isMember()
    && request.resource.data.diff(resource.data).affectedKeys().hasOnly(['total', 'lastTapId'])
    && request.resource.data.total == resource.data.total + 1
    && !exists(tapPath(request.resource.data.lastTapId))
    && existsAfter(tapPath(request.resource.data.lastTapId));
}

match /seasons/{seasonId}/taps/{tapId} {
  allow read: if isAdmin();
  allow create: if isMember()
    && request.resource.data.keys().hasOnly(['personId', 'uid', 'tappedAt', 'serverAt'])
    && request.resource.data.personId == myDevice().personId
    && request.resource.data.uid == request.auth.uid
    && request.resource.data.serverAt == request.time
    && season().status == 'open'
    && request.resource.data.tappedAt >= season().startsAt
    && request.resource.data.tappedAt < season().endsAt
    && request.resource.data.tappedAt <= request.time + duration.value(5, 'm')
    && getAfter(seasonPath()).data.lastTapId == tapId;
}
```

`isMember()` means the caller has a device document (a removed person's documents are deleted by hand). `isAdmin()` compares against Billis's Google account ID, which isn't a secret and can be committed in the rules file.

### Corrected time

Whenever the app opens online:

1. Note the phone's time, write `serverTimestamp()` to `timeSync/{uid}`, and read it back from the server.
2. Save `offset = server time − midpoint of the round trip` in local storage.

All time logic uses `Date.now() + offset`. The first measurement happens during joining, which is always online.

### Screen selection

There's no router. The screen comes from the state:

| State | Screen |
|---|---|
| No device document | Join |
| No season contains the current (corrected) time | Starts in… (countdown to the next season), with the 👤 menu (My seasons, and Admin on Billis's phones) in the same spot as on the counter *(22 Dec 2026)*. In My seasons the coming season is the first row; picking it returns here. |
| A season contains the current time | Counter for that (live) season. *(Changed 3 Dec 2026: no "recap coming soon" note here any more; an ended season shows its recap state where the + was, on its own screen opened from My seasons.)* |
| A season got revealed that this phone hasn't shown yet | *(Changed 3 Dec 2026, built 6 Dec.)* The live counter as usual, with a **dot on 👤**. The recap opens from the ended season's button (My seasons) or from the notification's link (`/?recap=<seasonId>`); opening it clears the dot. |
| An ended season picked in My seasons | The same counter layout for that season: final total, no Today, "2026 · ended", and "recap coming soon" or the recap button where the + was (R7, R8a) |

### Reveal

The order matters, so a dead battery halfway through can be recovered by pressing Reveal again:

1. Wait for Billis's own queued taps to sync.
2. Set `status: closed`. This is the hard cutoff, and the server now rejects all taps. **If the season is still running** (22 Dec 2026), the same write also sets `endsAt` to the server's time, so Reveal can be pressed at any time with no console edit. The rule (`isCloseStep` in `firestore.rules`) only allows `endsAt == request.time` when the season has started and not yet ended, so a coming season (2027) or one that already ended keeps its dates. If less than a minute is left, the app closes without touching the end date.
3. Read the whole tap log **from the server, not the cache**, and calculate the stats in Europe/Athens time.
4. In one batch, create `recap/final` and set `status: revealed`.
5. Billis sends the push from the Firebase console.

The recap counts taps from the log, so it stays correct even if the live total has drifted.

### Season setup and wipe

Both are local scripts using the Admin SDK, with the key kept on Billis's laptop and out of git:

- `scripts/wipe`: deletes test-run data before the real season. **What exactly it deletes is undecided** (see README "Open decisions"); we settle it once testing ends.
- `scripts/create-season` (agreed): creates season documents ahead of time (the test season and the coming years), so each new year starts by itself at midnight with nothing to press.

Invite codes are created by hand in the console, so they never touch the repo.

---

## 5. Milestones

Dates are only there to keep track of the next big things; they move whenever needed (last shifted 27 Nov 2026).

| When | Milestone | Done when |
|---|---|---|
| 5 to 11 Nov | **Foundations:** decisions, Firebase project, app setup, deploy | ✅ Done 7 Nov (the phone tests moved to the next rows) |
| 7 Nov | **Core:** join, rejoin, security rules, counter, live total | ✅ Done 7 Nov: two phones see each other's taps live, rule tests pass |
| 28 Nov to 6 Dec | **Phone tests A and D** (iPhone with Triantafyllos, Android with Billis) using [`PHONE-TESTS.md`](PHONE-TESTS.md) | Results written in section 2 |
| 28 Nov to 6 Dec | **Today, data part** (day records, rules, tests) and **season logic:** corrected time, countdown, midnight lock | A short fake season runs to its end with one phone in airplane mode; Today resets at midnight |
| In parallel | **Design:** Today's place on the counter screen in Figma, then pick the + button | Both chosen and written in the README |
| 7 to 13 Dec | **Admin and finish line:** Google sign-in (any device), Reveal, basic recap, `create-season`, `wipe`, push setup; then tests B and C | A full fake season runs through recap and wipe |
| 14 to 20 Dec | **Install on all 6 phones**, apply the picked designs | Everyone has the app on the home screen and taps in the test season |
| 21 to 31 Dec | **Polish:** fixes from real use in the test season | The app is ready for 2027 |
| 1 Jan 2027 | **Real season starts by itself** at midnight; the test season ends at the same moment | |
| ~~Early January 2027~~ **Mid December 2026** (changed 12 Dec, Billis) | **Reveal the test season** before the real users join: tests Reveal, the recap with its outliers and extremes, and the push. Then the group build replaces it (no `wipe`: the data stays for stats) | Everyone in the test season has seen the test recap |

**If we fall behind, cut in this order:** recap extras, then animations, then countdown drama. Don't cut offline sync, corrected time or the lock, because the test season exists to prove them.

---

## 6. Splitting the work

There are no fixed owners: either of us (or our agents) can pick up any task, and the tracks below are just a way to group the work. We both agree section 3 before writing code, since everything depends on it.

| Track | Covers |
|---|---|
| **Firebase and logic** | Security rules and tests, join and tap logic, offline, corrected time, reveal and stats calculation, scripts, push setup |
| **UI and feel** | All 5 screens, admin screen, countdown, recap presentation, animations, vibration and sound, icon and name |

The split point is a small `src/data/` layer: hooks like `useSeason()` and functions like `tap()`. The UI track can build against fake data until the real versions land.

Working habits:

- For now we commit straight to `main`; branches and pull requests come once many things happen in parallel.
- AI agents only commit locally. They never push or open pull requests unless told to; a human pushes.
- Changes to `firestore.rules` get a passing test in the same commit.
- Agreed changes go into the README in the same commit.
- **New screens get a Figma wireframe round first** (agreed 28 Nov 2026): layout only, no style, to check the screen is usable and makes sense, before any code. That holds for Recap, My seasons and the notification prompt, **and for admin mode too**: it was built plain first, so it gets its wireframe round now and the code is adjusted to it. Figma keeps every interface clear, tidy and complete (admin screens in their own separate section), so it's the reference for testing and improvements.

---

## 7. Dev tools (agreed)

These are additions, not swaps, and are now listed in the README's stack.

| Addition | Why |
|---|---|
| Firebase Emulator Suite with `@firebase/rules-unit-testing` | Security is in the rules, so the rules need real tests |
| Vitest | Stats, time and name logic is easy to get subtly wrong |
| `injectManifest` mode in `vite-plugin-pwa` | Push and offline both need the service worker, and sharing one avoids two workers competing for the same scope. The trade-off is that we write a small worker file by hand. |

---

## 8. Progress

- **7 Nov 2026, Foundations part 1 (done, local commits):**
  - Project set up: Vite + React + TypeScript, `vite-plugin-pwa` (injectManifest, `src/sw.ts`), Firebase SDK, Vitest, Emulator config. Commands are in the README ("Development").
  - `firestore.rules`: joining with an invite, Latin-only names, reserved admin name, taps (+1 only, own name, inside the season's dates, not in the future, season still open), Reveal steps (admin only), recap, time sync. 27 tests in `tests/rules`, all passing (test E).
  - Data layer `src/data/` with a real (Firebase) and a fake backend; logic in `src/lib/` with unit tests (passing).
  - Plain screens: Join, Starts in…, Counter. Checked in a browser with the fake backend: joining, the Latin-only check and the live total all work.
- **7 Nov, later:** rule tests run and passing; fixed a bug found on the emulator (right after joining, the app asked for members-only data before the server had confirmed the join, and the live listeners gave up for good). Now it waits for the confirmation, and listeners retry after an error.
- **7 Nov, evening:** shorter invite link (`/j/<code>`, 10-character code). Rules and app **deployed** to the live project (https://happynewbeeer.web.app); invite created in the console.
- **7 Nov, night:** two seasons created by hand in the live console: `2027` (the real one) and `phone-tests` (7–30 Nov 2026 Athens time, a temporary season so we can test on real phones now). The December test run still gets its own season once the dates are set. *(Changed 28 Nov 2026: no separate test run; `phone-tests` runs until 2027.)*
- **7 Nov, 22:42–22:48: test session 1** on the live app (3 people, 2 iPhones and 1 Android, in the browser). Joining, tapping and the live total all worked. Results and the list of cases still to test are in section 2.
- **Next (as of 7 Nov):** more test sessions in `phone-tests`. *(Superseded: see "Where we are" at the top.)*
- **Still missing in the live build** (known, not bugs):
  - ~~**Admin mode and Google sign-in** aren't live yet~~ *(live since 3 Dec 2026, admin ID set.)*
  - **No install prompt.** Install with the browser's "Add to Home Screen". This matches the README (no install-guide screen; Billis installs it on each phone).
- **27 Nov 2026, decisions and new order of work:**
  - **Today moves into v1** (README "Today"): day records with per-person counts, readable by members only on that day; design its place in Figma before picking the + button.
  - **Admin works on any device** (Google sign-in); on iPhone, admin falls back to a Safari tab if test C fails.
  - Phone tests have a step-by-step script ([`PHONE-TESTS.md`](PHONE-TESTS.md)) so Triantafyllos and his agent can run the iPhone ones. `phone-tests` is extended to the end of 20 Dec 2026 (ends 00:00 21 Dec Athens), so it can't overlap the group test run's season.
  - **Order from here:** (1) phone tests A and D, (2) Today's data part, (3) season logic: corrected time, countdown, midnight lock, (4) admin mode, Reveal and basic recap, then `create-season`/`wipe`. Design (Today's placement, then the button) runs in parallel. Dates in section 5.
- **28 Nov 2026:** no separate December test run. **Everything before 2027 is one big test season:** `phone-tests` now ends at 00:00 1 Jan 2027 Athens, exactly when `2027` starts (checked in the console: no gap, no overlap). Its recap, revealed in early January, is the test of Reveal, the recap and the push, and should include outliers and extremes on purpose.
- **28 Nov 2026, Today's data part and corrected time (built, local only, not deployed):**
  - **Today:** day records `seasons/{season}/days/{date}` with per-person counts, written in the same batch as every tap (`src/data/firebaseBackend.ts`). Rules: members read only the current day (a missing record is readable, so Today works before the first beer), the count goes up by exactly one and only for your own tap on that day, and a day's start and end must match its date. 15 new rule tests (`tests/rules/today.rules.test.ts`); 42 in total, all passing.
  - **Days in Athens time:** `src/lib/days.ts` (which day a moment is in, 23- and 25-hour days when the clocks change), with unit tests.
  - **Corrected time is now measured:** while joining, when the app opens, when it comes back online and when it's brought to the front (`syncClock`). A measurement slower than 5 seconds is thrown away. Tap times, the countdown and the switch at midnight already used corrected time; until now the offset was always 0.
  - **Counter screen:** a plain "Today" list (names and counts, most first, "No beers yet today." otherwise). Its real place comes with the design.
  - **Already in place before this, so nothing new was needed:** the countdown (plain), switching to the new season at midnight with corrected time even offline, filing each tap under the season of its tap time, and the "recap coming soon" note.
  - **Deploy order matters:** deploy the rules **before** the app. The new app writes day records, and if the live rules don't know them yet, the whole tap batch is refused.
  - **Not checked in a real browser yet:** the sandbox this was built in can't run a browser. Checked instead: type check, lint, production build, 20 unit tests, 42 rule tests. Next check: `npm run dev:fake` or `npm run dev` on a laptop.
- **28 Nov 2026, admin mode (built, local only, not deployed):**
  - **Profile icon (👤)** at the top right of the counter, shown only on phones joined as Billis; its menu holds **Admin** (My seasons joins it later).
  - **Admin screen** (`src/screens/AdminScreen.tsx`): Google sign-in, every season with its state, **Reveal** for ended seasons (type the season's name to confirm; afterwards a reminder to send the push from the console) and who has joined, with how many phones each.
  - **Google sign-in links this phone's existing login to Google**, so it keeps its taps and name. On a second phone, signing in with the same Google account logs in as that same account.
  - **Reveal** (`backend.reveal`): waits for this phone's queued taps, closes the season (hard cutoff), reads the whole tap log and everyone's names from the server, and saves the recap snapshot (`src/lib/recap.ts`: every tap as who + when, the total counted from the taps, names) together with "revealed". Pressing it again after a stop halfway finishes the job. Needs signal.
  - No rule changes were needed: 4 new rule tests confirm the existing rules already allow exactly this (46 in total), plus 4 unit tests for the recap snapshot (24 in total).
  - **Not yet:** push notifications (FCM), the Recap and My seasons screens.
  - **To go live (in this order):**
    1. Turn on **Google** as a sign-in method in the Firebase console (Authentication → Sign-in method). It only allows signing in with Google; what anyone can do is still decided by the rules.
    2. Deploy the rules, then the app (README "Deploying").
    3. On Billis's phone: 👤 → Admin → Sign in with Google.
    4. Copy his account ID from the console (Authentication → Users) into `adminUid()` in `firestore.rules`. Because linking keeps the phone's login, it should be the phone's current ID (`2SyegCww…`, the one on his taps). Run `npm run test:rules`, then deploy the rules again. Until then, admin mode says "This Google account isn't the admin account".
    5. Mark `people/billis` as `reserved: true` in the console (the rules don't let anyone change a person afterwards), so nobody can join as Billis.
- **3 Dec 2026, deployed Today, corrected time and admin mode:** packages updated (minor/patch only), all checks passed (24 unit tests, 46 rule tests, lint, build), rules then app deployed. Billis signed in with Google on his phone; his account ID (`2SyegCww…`, the phone's existing one, as expected) is now in `adminUid()` and the rules were deployed again. This PC now has Java 21 (Temurin) for the rule tests. Step 5 above (`reserved: true`) is left for Billis to do by hand in the console.
- **3 Dec 2026, wireframe review (counter screens) by Billis:** Today next to the number (2a); the number is responsive (size follows the digit count inside a max width and height); "beers. all of us." left out on trial; live countdown (hh:mm:ss) on the last day; a season is live (+) or ended (recap where the + was, reached from My seasons), replacing the "recap coming soon" note on the live counter; stats use calendar days ending at 00:00 (the suggested 06:00 night cutoff is rejected); a "cling" sound on every tap, with a new test F. Drawn in Figma as "2 · Counter, review round 2" (R1 to R9); details in [`DESIGN-NOTES.md`](DESIGN-NOTES.md), decisions in the README. Joining, Recap and Admin are not reviewed yet.
- **3 Dec 2026, later:** rounds 2 and 3 of the counter review (grid alignment, R8a with the button at the bottom, dot on 👤, no back link: My seasons just swaps the season shown). Figma: the reviewed screens are now section "2 · Counter & Today"; replaced and rejected frames moved to a new "Archive" section. **Built slices 1, 2 and 5** (counter layout, last-day countdown, cling), not deployed; see "Where we are".
- **3 Dec 2026, night: deployed slices 1, 2 and 5.** Billis's pending fix was the Figma wireframe refactor (components, fixed + spot), done. Checks passed (25 unit tests, lint, build); rules unchanged since the last deploy, so hosting only. Next: try it on the phones (close the app fully and reopen once to get the new version) and run test F.
- **6 Dec 2026, wireframe review (Recap, My seasons, Admin) by Billis:** recap order is total, your cards, then group cards with the leaderboard last; two new cards (beer twin, around the clock); 0/1-beer versions and screenshot-only summary accepted; My seasons approved; Admin approved as a direction with 4b, 4e, 4f. Unblocks slices 3 and 4. Details in [`DESIGN-NOTES.md`](DESIGN-NOTES.md), "Review round 4".
- **6 Dec 2026, slices 3 and 4 built (local commits, not deployed):**
  - **My seasons** (`src/screens/MySeasonsScreen.tsx`, wireframes 3g/3h): in the 👤 menu for everyone (Admin stays Billis-only). Lists the live season and every ended one, newest first, with the season's name on top and its state and beers underneath ("recap ready · 214 beers"; 22 Dec: two short lines so a row never wraps). Picking a row swaps the season the app shows (README "End of year"; Billis confirmed on 6 Dec that this 3 Dec decision stands over 3g's older note). Seasons that haven't started aren't listed. With nothing ended yet it says "No recaps yet. Your first one arrives on 1 January."
  - **Ended season** (`CounterScreen`, R7/R8a): same layout, final total, no Today, "2026 · ended" (a test season shows "2026 · test season · ended"), and "2026 recap coming soon" or "Open the 2026 recap ›" where the + was. The old "recap coming soon" note is gone from the live counter.
  - **Recap** (`src/screens/RecapScreen.tsx`, 3.1 to 3.8): the 8 cards in the agreed order, tap right for next, left third for back, ✕ to close, arrow keys on a laptop. Leaderboard rows appear from the bottom up, #1 last. 0 beers: "You drank 0", then straight to the group cards. 1 beer: "Your one beer of 2026" instead of the stats card. The beer twin card is skipped when nobody drank on any of your days; a tie shows every name. Summary is screenshot-only with Done.
  - **Stats** (`src/lib/recapStats.ts`, 13 unit tests): all from the frozen snapshot, in Athens time, calendar days 00:00 to 23:59. "Latest beer of any day" is the latest plain clock time (23:50 beats 04:12); a first version shifted small hours to "late night", which Billis rejected the same day (DESIGN-NOTES).
  - **Dot on 👤** when a revealed recap hasn't been opened on this phone (`src/lib/recapSeen.ts`, kept in the phone's storage). The notification can link straight to a recap with `/?recap=<seasonId>`.
  - The recap is read once from `seasons/{id}/recap/final` and stays in the phone's cache, so it opens offline afterwards. No rule changes (members could already read a revealed recap).
  - Checked: 40 unit tests, type check, lint; in a browser with fake data (all screens, the dot clearing, 0 and 1 beer versions, no console errors).
- **6 Dec 2026, admin mode matched to the approved wireframes 4a to 4f (local commit, not deployed):**
  - 4a sign-in near the bottom; 4b "This Google account isn't the admin account" with **Use another Google account** (unlinks that Google account from this phone's login, keeping its taps and name, and asks again).
  - 4c seasons first as cards ("Ended 31 Dec · 214 beers · waiting for Reveal", "Running · 12 beers · 364 days left", "Starts 1 Jan", "Revealed · 214 beers"), then who has joined with phones per person. An "ADMIN" badge next to the title.
  - 4d confirm on its own view, with the three bullets; type "test season" (or the year) to enable **Reveal now**.
  - 4e a closed season (stopped halfway) shows **Finish Reveal**; no signal says "No signal. Reveal needs to be online."
  - 4f the latest revealed season shows the push steps for the Firebase console and **Copy notification text**. **Corrected 22 Dec:** six steps that follow the console's campaign wizard (title "Happy New Beer", text "Your recap is ready 🍺", target User segment → App "Happy New Beer web", custom data `recap`), plus **Copy season id**.
- **6 Dec 2026, push notifications (FCM) built (local commit, not deployed, needs the push key first):**
  - **Allow notifications** screen (wireframe 1d; approved as built by Billis on 6 Dec): shown once right after joining, and once on phones that joined before it existed, only where push can work (Android, the installed app on an iPhone, desktop Chrome). "Allow notifications" asks the phone straight from the tap; "Not now" hides it for good on that phone.
  - The phone's push address (FCM token) is saved as `fcmToken` on its device record (the rules already allowed exactly that) and re-saved when it changes, checked each time the app opens.
  - `src/sw.ts` now includes Firebase Messaging, so notifications show while the app is closed. Tapping one opens the app; with custom data `recap = <seasonId>` it opens that recap directly.
  - Uses `getToken` (marked deprecated in the Firebase SDK in favour of `register`/`onRegistered`, a newer ID-based flow). Chosen because the console's "Send test message" takes exactly this token, which makes test B easy to debug. Switch later if Firebase drops it.
  - **To go live:** (done by Billis 6 Dec: the key is in the code) (1) Firebase console → Project settings → Cloud Messaging → Web configuration → Web Push certificates → **Generate key pair**; (2) paste the public key into `FCM_VAPID_KEY` in `src/config/firebase.ts`; (3) build and deploy the app (no rule changes). Then test B: on each phone open the app once, allow notifications, and send a test from Messaging.
- **6 Dec 2026, `create-season` built (local commit):** `npm run create-season -- --until 2031 --key <key.json>` lists the yearly seasons it would create (from the year after the last calendar season), and `--yes` writes them. It never overwrites (it skips existing years and any year that would overlap another season, like `phone-tests`). Tried on the Emulator (dry run, create, rerun skips). Billis runs it once on his laptop with the service-account key; 2027 already exists, so the first real run creates 2028 onwards. **`wipe` is not built:** what it deletes is still an open decision (README), to settle once testing ends.
- **6 Dec 2026, 03:22 Athens: deployed** the 6 Dec build (My seasons, Recap, admin 4a to 4f, push with the web-push key, plain clock-time stats, "day" labels). Hosting only, commit `30506c5`; rules unchanged. Tests, lint and build passed on Billis's laptop first.
- **11 Dec 2026, the + button built (commit on `main`, not deployed):**
  - `src/components/BeerButton.tsx` replaces the plain round "+". The ink outline, amber fill, label with the hand-drawn +, crown cap, bubbles, foam drops, ground line and the `Beer pop / Ink` "+1" are Figma's own SVG paths (144:721 and 73:9), inline and unchanged, so the line weights are as drawn.
  - Motion from the Figma prototype with the Web Animations API, no library: touch-down → Pressed (80 ms, squash and sink), release → Clink (110 ms, tips left 9°, foam flies) → Rebound (160 ms, swings right 6°, cap flies off up and right, "+1" pops) → Spill (380 ms, ease-out-back: upright, foam and cap land on both sides, "+1" higher) → hold 450 ms → Settle (350 ms, everything fades, a new cap fades in) → Rest. Each part's position per state is worked out from the Figma frames. Bubbles rise inside the bottle all the time (CSS loop).
  - The tap counts on release (`addBeer` as before); sliding the finger off cancels; a new tap during the animation counts and restarts it; holding Enter is one beer. The cling (`playCling(delay)`, new optional delay) is scheduled for the Clink moment, 110 ms after release, still started inside the tap so iPhone allows it. A 12 ms vibration where the phone supports it (Android), never required.
  - Reduced motion: a small press and a fading "+1", nothing tips or flies, no bubble loop.
  - Placement: still the last thing on the counter, so it stays in the same spot whatever the number or Today shows; 300×300 on a 390×844 screen lands exactly where Figma's screen 144:932 has it (x 45, y 500), and it shrinks to fit narrower screens. `aria-label="Add a beer"`.
  - Not built: the "Press the beer" hint on the Figma screen (it's on the exploration frame only, not in the wireframes or README); add it if wanted.
  - **Approved the same day** by Triantafyllos (tried it in the browser with fake data, then on his iPhone over Wi-Fi) and Billis.
- **Night of 11–12 Dec 2026: deployed** the + button. Hosting only, from Triantafyllos's laptop (his Google account has project access), commit `dd78505`; rules unchanged. Lint, 43 unit tests and build passed first; checked that the live site serves the new build. Phones: close the app fully and reopen it once to get it.

- **21 Dec 2026, UI v1 built (deployed later the same day, see the next entry):** every screen in the bottle's ink style with its motion, pushed to `main` the same day after Triantafyllos tried it locally. New: `src/components/ink/` (InkBox, InkButton, InkField, profile icon, countdown, circles), `src/motion.ts`, the self-hosted Bricolage Grotesque in `src/assets/fonts/` (precached), Figma drawings in `src/assets/ui/`. Unchanged: rules, data layer, `src/lib/`, the bottle, the service worker. Checked: 43 unit tests, lint, build (fonts in the precache), and every screen in a browser with fake data at 390×844 and 320×568 (taps and swipe in the recap, menu, refused name). Rule tests not run (no rule or data change). Not checked on real phones.
- **22 Dec 2026, Reveal ends the season itself (Billis: "i wanted a button that when ending the season generates the recap"; built on `main`, see "Where we are" for the deploy state):**
  - Why: until now Reveal only appeared after a season's end date, so ending the test season early meant editing `endsAt` in the console. Billis wants the button to end the season and make the recap in one step; he sends the push himself.
  - Rules (`firestore.rules`, `isCloseStep`): closing an open season may also set `endsAt`, only to exactly the server's time, only if the season has started and not ended. Anything else about a season's dates is still refused. Closed → revealed unchanged. 7 new rule tests in `tests/rules/firestore.rules.test.ts` (set to now works; members and end-date-only writes refused; any other date, extending, shortening to the past refused; a coming season refused; an ended season keeps its date but can still be closed; nothing moves at the revealed step; no extra fields): 53 rule tests in total.
  - App: `backend.reveal` writes `{ status: 'closed', endsAt: serverTimestamp() }` when the season has more than a minute left, otherwise `{ status: 'closed' }` as before. Seasons are read with `serverTimestamps: 'estimate'` so the pending write doesn't break the screen. The fake backend does the same. Admin: the button shows for any started, open season (primary on the marker when it has already ended, secondary when running); not for a season that hasn't started. The confirm screen for a running season starts with "… ends right now, not on its end date." and says what everyone sees until the next season begins.
  - Edge cases settled: an already ended season behaves as before; a season that hasn't started (2027) has no button and the rules refuse; the next season still starts at its own `startsAt`; the half-done "Finish Reveal" and "No signal" paths are unchanged.
  - Checked: type-check, lint, 43 unit tests, 53 rule tests, and in a browser with fake data (running season: secondary button, confirm text, Reveal → Starts in… with the dot on 👤).
- **22 Dec 2026, 👤 menu on Starts in… (commit on `main`, not deployed; Billis's ask: "why is there no profile in that screen?"):**
  - Why: Starts in… shows from the moment the test season ends until 1 Jan, so the 👤 menu was the only way to My seasons (the test recap) and to Admin (Reveal), and it wasn't on that screen. The ended-season screen had the menu but no way back to Starts in…, so a person who opened it was stuck until the app was reopened.
  - Built: `ProfileMenu` moved out of `CounterScreen` into `src/components/ink/ProfileMenu.tsx` (same markup, behaviour and placement), used by the counter and by `StartsInScreen` (same top bar: countdown left, 👤 right; dot when a revealed recap is unopened; Admin only on Billis's phone). `App.tsx` passes the same handlers to both. My seasons gets the coming-season row (decided by Billis on the card, 22 Dec): first row while no season is running and an ended season exists, on the marker when Starts in… is showing, and picking it clears the picked season so Starts in… shows again.
  - Needs the `2027` season document to exist (created by hand on 7 Nov); it's the same document the Starts in… countdown reads. Nothing in `create-season` is involved.
  - **For the two-groups build (Billis asked, 22 Dec: does this create gaps before it?):** no functional gap, two things to remember when the two-groups patches are rebased onto this: (1) the textual conflicts are small and in the same three files the group build already edits (`App.tsx`, `CounterScreen.tsx`, `StartsInScreen.tsx`): where the group build swaps `ADMIN_PERSON_ID` for the per-group admin check and passes `groupId`, do the same in the shared `ProfileMenu` call on Starts in…; (2) seasons are per group there (`groups/{id}/seasons`), so each group needs its own coming season (`create-season --group`) for the Starts in… countdown and the coming-season row to show, exactly as the countdown already needs it. Read from the patch file list in `patches/2026-12-12-two-groups/`, not tried as a merge.
  - Figma: `2 · Starts in…` has the icon at the counter's spot, new frame `2 · Starts in… (a recap is waiting)` with the dot on, new frame `3i · My seasons (while waiting for the next season)`.
  - Checked: type-check, lint, and in a browser with fake data and no running season (menu on Starts in…, My seasons with the coming row on the marker, test season opens, back to Starts in…, no errors). Not checked on real phones. Rules, tests and data unchanged.
- **24 Dec 2026: deployed one Install screen for every iPhone browser** (Triantafyllos: "deploy"). Hosting only, from Triantafyllos's laptop, commit `070a114`; rules unchanged. Safari, Chrome and Edge on iPhone get 1e2, Firefox keeps 1f. Unit tests, lint and build passed first. Not checked on a real iPhone.
- **22 Dec 2026, My seasons rows made shorter (Billis: "yes" to shorter labels; commit `558c72c` on `main`, pushed and deployed 22 Dec, hosting only):** a row's name had 272 px at 390 px and 202 px at 320 px, so "2026 · test season · recap ready" and "… · ended" wrapped. Now two lines: name alone on top, "state · beers" underneath; "showing now" and "Not started yet" removed; the live dot moved to the second line (DESIGN-NOTES, "My seasons row labels"). `MySeasonsScreen.tsx` and `styles.css` only. Figma 3g, 3i, 3j updated (3j's taller row replaced). Billis picked this wording on a card. Checked: unit tests, lint, build, and in a browser with fake data at 390×844 and 320×568 (every row one line, no overflow). Also carries the audit's second docs patch (new Figma frames R10, today's Join, message screens, 3j), so skip that patch if applying this one.

- **21 Dec 2026: deployed UI v1.** Hosting only, from Triantafyllos's laptop, commit `3552862`; rules unchanged. 43 unit tests, lint and build passed first; checked that the live site serves the new build (its JS and service worker are identical to the local build). Not checked on real phones. Phones: close the app fully and reopen it once to get it.

- **18 Dec 2026, UI v1 handoff (docs only, nothing built or deployed):** `docs/UI-V1-HANDOFF.md` for Triantafyllos and his Claude: Figma frames with node ids, the "Beer UI" tokens and "Beer/*" text styles, components, motion, order of work, what stays untouched, go-live order. The UI v1 docs from 12 and 13 Dec (style, motion, app-changes list, every screen styled) went onto `main` with it. Billis approved the Figma design the same day.

---

- **22 Dec 2026, log-in page on `main` (Billis; deployed 22 Dec, hosting only):** `src/screens/JoinScreen.tsx` is the log-in page (1a code filled from the link, 1c paste a link or code, a wrong code makes the field editable again), `src/lib/invite.ts` (+ test, from the `two-groups` branch), the Apple-only manifest (`src/appleManifest.ts`, `src/lib/install.ts` for `isApple`, `vite.config.ts`, `src/main.tsx`), a "wrong" code in the fake backend to try the error. Checked: 59 unit tests, lint, build (both manifests), browser with fake data at 390×844. Rule tests not run (no rule or data change). Not checked on real phones.

- **26 Dec 2026, notification reminders:** wireframes and styled screens approved, then built (unit tests, type check, lint, build, browser check with fake data) and deployed (`cacae7a`).

- **27 Dec 2026, Today behind a ranking button** (Billis; live since 27 Dec 2026, pushed and deployed, hosting only, not tried on a real phone): `TodayDrawer.tsx` (button, drawer, puddle edge, greyed close area), `rankToday` in `src/lib/today.ts` with tests, the counter's layout and styles. 117 unit tests, type check, lint, build, headless browser at three phone sizes with fake data. Rule tests not run (no rule or data change). Not checked on a real phone.

## 9. Known risks

- **Changing the phone's clock while offline can still fool the lock.** The README says a changed clock doesn't matter, but this only holds while the app can re-measure the offset. Offline, someone could set their clock back and keep tapping after midnight, and the server would accept those taps until Reveal. Accepted: we trust users in v1, and the README notes the gap.
- **Tap times can be faked in general.** The rules only check that a time is within the season and not in the future. Same reasoning: it's a friend group.
- **iPhone can clear stored data.** If it does, queued taps are lost and the person must rejoin. Test D checks normal use, but this can't be ruled out entirely.
- **Removing a tap by hand takes two edits.** Delete the tap and lower `total` by one, both in the console.
- **Removing a person by hand takes several edits.** Delete their taps, devices and person document, and lower `total` by their number of taps. If they still have the invite link, change the invite code.
- **Billis has to sign in with Google on the device he taps from** so his taps and admin rights share one account. On Android and laptops this is expected to work. On an iPhone it depends on test C; the fallback is admin in a Safari tab (decided 27 Nov 2026).
- **Free-plan reads.** Each open phone uses one read per tap by anyone, which is nowhere near the daily limit. The recap's full read happens only at Reveal.

---

## 10. Ideas to look into

Triantafyllos's running list (started 11 Dec 2026). **These are ideas, not decisions:** each one gets discussed (and a wireframe round for anything on screen, section 6) before it's built, and anything agreed moves into the README. New ideas are added at the bottom.

1. **Today's list on the right of the number (11 Dec 2026).** It feels ugly next to the total, which is the main point of the app. Explore other UI: maybe a button that opens the list, maybe another place on the screen. (Today's current spot was decided on 3 Dec, wireframe 2a; README "Today".)
2. **Figure out the join (log in) page (11 Dec 2026).** Now also the fix for the iPhone home-screen bug ("Where we are", 11 Dec): a landing page that works when the app opens without the invite code, on both iPhone and Android. Joining hasn't had its wireframe review yet ("Where we are", Design; Claude's 1c suggestion is in DESIGN-NOTES).
3. **Change the app's style to match the icon (11 Dec 2026).** The app name and icon are still an open decision (README "Open decisions").
4. **Check whether the recap UI is in the deployed app (11 Dec 2026).** From the repo: yes. The Recap screen (`src/screens/RecapScreen.tsx`) was first deployed on 6 Dec (commit `30506c5`), and the current live build (`dd78505`, the + button) still includes it. It only appears once a season is revealed, and none is yet (the first is `phone-tests`, in early January), so on the live app nobody can open it today; `npm run dev:fake` shows it with a revealed fake season. Not checked on the live site itself (the agent's sandbox can't reach it).
5. **iPhone: guide people from the invite link to the home-screen app (12 Dec 2026, Billis).** Seen on Triantafyllos's iPhone on 11 Dec: Safari never suggests installing the site, and nothing from Safari carries into the installed app. Billis wants the whole path smoother. The second half is the log-in page (idea 2, section 11); this item is the first half. **Decided 12 Dec 2026 (Billis: "Yes, as proposed"), now in the README (Screens). Not built yet: wireframe round first.** The `start_url` part (below) is still a separate open suggestion.
   - **Facts (checked 12 Dec 2026):** iPhone has no install prompt and no way for a page to trigger one (no `beforeinstallprompt`, firt.dev "iOS PWA Compatibility"). Since iOS 26 any site added from Safari's share sheet opens as a web app ("Open as Web App" is on by default, heise.de). Path on iOS 26: ••• next to the address bar, Share, Add to Home Screen (sometimes under "View More"), keep Open as Web App on, Add. Older iOS: the Share button in the bottom bar. Installed app and Safari don't share storage (only login cookies are copied since 17.2, and our login lives in IndexedDB, so it doesn't carry). In-app browsers (Instagram, Messenger, Viber, …) can't add to the home screen at all.
   - **Clash with a decision:** the README says "No install-guide screen: Billis installs the PWA on everyone's phone himself." This proposal changes that, so it needs Billis's OK.
   - **Proposed flow:** on an iPhone, the invite link opened in Safari (not the installed app) shows an **Install** screen *before* Join, because joining in Safari first is wasted (the app starts empty). It shows the steps above with small pictures of the buttons, and a small "Continue in Safari" link that goes to Join as today (for admin in a Safari tab, the README fallback). Opened inside an in-app browser or another browser, it says "Open this link in Safari" with a **Copy link** button. Android and laptops: unchanged. The installed app never shows it.
   - **Ties to the log-in page:** if the icon keeps the invite link (gap 2 in section 11: drop `start_url`), the installed app opens straight on Join with the code filled, so friends only type their name. Without it they paste the code on the log-in page.
   - Gets a wireframe round in Figma before code (section 6).

---

## 11. Log in, groups and admins (under discussion, 11 Dec 2026)

**Status: requirements from Triantafyllos; the proposal below is Claude's and is waiting for review.** Nothing here is decided or built. Once agreed, the decisions move into the README (which still lists multiple groups as out of scope for v1).

### Why it came up
On 11 Dec Triantafyllos found that on iPhone the home-screen app opens without the invite code and can't join ("Where we are"). The chosen fix is a log-in landing page. That led to the wider question.

### Requirements (Triantafyllos, 11 Dec 2026, his words)
> "we need to decide on the apps infrastructure without increasing the complexity of the first version of the app. even tho the plan was to run the first year with only one group, it will be more flexible to make a login page. this means that we need to be able to make more admins and groups from the app without dealing with the db. that said we should be tight with the additional screens of the app so it doesnt increase the clicks someone has to make for all these new features"

In short:
- A log-in page that works on iPhone and Android, whatever address the app opens at.
- **More groups** and **more admins**, created from inside the app, with no work in the Firebase console or database.
- v1 stays simple: as few new screens and extra taps as possible. The everyday path (open app, tap the bottle) must not get longer.

### Decided (Triantafyllos, 11 Dec 2026)
- **Admin is per group, and each group has exactly one admin: the person who created it.** No "Make admin" button; there's no other way to become admin. A group can have many seasons, as now.
- **Creating a group is the only way to become an admin**, and it needs a **Google sign-in**: the admin is tied to that Google account (like Billis today). Regular members only type a name (and the invite code), no account.
- **One group per phone for this season (2027).** Being a member of one group and the admin of another, or switching between groups, is **next version**. For now, someone already in a group can't start another group on the same phone.
- His words: "in each group for now can only have the initial admin, no more so we dont need a button there … this might be too much for the first version maybe we should keep it to one group per phone for this season. and do the revisions for the next version."

- **Only Triantafyllos and Billis can start a group** (Triantafyllos, 11 Dec 2026: "only me and him just reserved names"). Both names are reserved, so nobody can join as them by typing the name. The rules check their Google account IDs (an allow-list next to `adminUid()`), not the names; Triantafyllos's account ID gets added after his first Google sign-in, like Billis's on 3 Dec.

Still open: the order of work below. Points in the proposal that clash with the decisions above (Make admin) are struck through.

### Plan from here (Triantafyllos, 11 Dec 2026) and the gaps Claude found
His words: "all we need is to make another group with me as an admin where i will be able to send invites. for now lets just fix the opening page to be able to direct to a user's group without needing a link."

Gaps (Claude, 11 Dec, waiting for review):
1. **A name alone can't find the group, and can't be the key.** On iPhone the home-screen app starts with empty storage (separate from Safari), so the app knows nothing about the person. The same name can exist in two groups, and the invite code is the only thing stopping a stranger from joining or taking over a name (README "Joining"). So the opening page needs the **invite code once** (typed, or pasted as the link), plus the name. After that the phone remembers it and never asks again.
2. **The link can travel with the home-screen icon, so nobody types the code.** *(Decided 12 Dec 2026, Billis: yes, see README "Joining".)* If the app starts at the page it was installed from (drop `start_url: '/'` in the manifest), adding it to the home screen from the invite link keeps the code in the icon. Recommended together with 1: the code field is the fallback for icons added from the plain address.
3. **A second group needs the data move first.** Today there's one set of seasons/people/taps at the top of the database and one admin hard-coded in the rules (`adminUid()`). A second group with Triantafyllos as admin means moving everything under `groups/{id}` and per-group admin rules (the proposal below). That's the big piece, not the opening page.

**Decided (Triantafyllos, 11 Dec 2026): the admin screen shows the group's invite code (and link) to share.** His words: "the only addition can be having the unique code on the admins screen to share it". Note: today no client can read `invites/`, so the rules must let a group's admin (only) read their own group's code; a small rules change with its own tests.

Suggested order: (a) the opening page (code + name, code filled from the link) and the manifest change: small, fixes the iPhone bug, no data change; (b) the move under `groups/`, then Triantafyllos's group.

### Proposal (Claude, 11 Dec 2026, waiting for review)

**Screens: one new screen, the rest are additions to existing ones.**
1. **Log in (replaces Join).** Two fields, *invite code* and *name*, and one button. Opening an invite link fills the code in, so friends still only type their name. The home-screen app on iPhone (no code in the address) shows the empty code field: paste the link or type the code. Same name = same person, as today. Under the button, a small link **"Start a new group"**.
2. **Start a new group** (from that link, no extra screen if possible): sign in with Google, type the group's name, done. You're its admin and the app shows the counter with a **Share invite link** in the 👤 menu.
3. ~~**Admin screen** (exists): each person in "who has joined" gets **Make admin**.~~ Dropped 11 Dec: one admin per group, the creator.
4. Everything else stays as it is. A phone is in **one group at a time**; switching groups (a row in the 👤 menu) waits until someone actually needs it.

Clicks for an ordinary member: unchanged after joining (open app, tap). Joining: type name (+ paste code on iPhone home-screen app).

**Data model: everything moves one level down, under the group.**
```
groups/{groupId}                     name, admins: [uid…], inviteCode (readable only by its admins)
groups/{groupId}/people/{personId}
groups/{groupId}/seasons/{seasonId}  (+ taps, days, recap as now)
invites/{code}                       groupId; can be fetched by exact code only, never listed
devices/{uid}                        groupId, personId, fcmToken
```
- The rules check "member of *this* group" and "admin of *this* group" instead of the single `adminUid()`.
- **Seasons are created by the app**, not the `create-season` script: when a group is created (and when an admin opens Admin near the year's end), the next years' seasons are written; the rules check that a season is exactly 1 Jan to 1 Jan Athens for its year, so nobody can bend the dates. Athens time stays for every group in v1.
- Reveal, Today, the recap, push: unchanged, just per group.

**What it costs and the risk.**
- It's a rewrite of `firestore.rules` and their tests, plus the data layer, plus moving the live data (`phone-tests`, `2027`, people, devices, taps) under Billis's group with a one-off script and his key.
- 2027 starts in 3 weeks and the plan is to install on all 6 phones by 20 Dec. Moving data inside a live season is riskier than before it.
- **Suggested order:** (1) now: the log-in page with the code field (fixes the iPhone bug, small, no data change); (2) before 1 Jan, only if it can be finished and tested by ~27 Dec: the move under `groups/` with one group; (3) during 2027: "Start a new group" ~~and "Make admin"~~ (dropped 11 Dec). If step 2 doesn't fit, it happens after the test recap in January, before many 2027 taps pile up.

**Questions for Triantafyllos and Billis:**
- ~~Who may start a group?~~ Only Triantafyllos and Billis (decided 11 Dec).
- ~~Is "one group per phone" enough for now?~~ Yes, for 2027 (decided 11 Dec).
- Order above, or everything before 1 January?


### Two groups in 2027 (Billis, 12 Dec 2026)

**Decided (Billis, 12 Dec 2026), his words:** "for 2027 we will run 2 groups. the rule of 1 group per user still stands so there will be no overlaps between the groups. one will be my friend group and one is tri's friend group. separate with the same features. this means that the testing season group will be hidden or even dismanteled but kept in the db for stats only. i dont want pavlos to have it affecting his user app." And: "we should make tri an admin there too" (the test season).
- 2027 runs **two groups**: Billis's friend group (Billis admin) and Triantafyllos's friend group (Triantafyllos admin). Same features in both, fully separate (total, Today, recap, leaderboard).
- **One group per person**, no overlaps.
- **The test season (`phone-tests`) is kept in the database for stats only.** It must not show up in, or affect, a member's app in 2027.
- ~~**Triantafyllos becomes an admin of the test season too.**~~ Dropped the same day (see below).
- Groups are set up by hand (no "Start a new group" in v1, see the 12 Dec 1g decision).

**Gaps in today's build and proposed fixes (Claude, 12 Dec 2026, waiting for Billis's review):**
1. **Everything is one shared pool.** `seasons`, `people` and `devices` sit at the top of the database, so both groups would tap into the same `2027` total, see each other in Today and in the recap, and share names (a "nikos" in each group would be one person). Fix: the `groups/{groupId}/…` shape from the proposal above. **New since 11 Dec: the test season doesn't need moving.** It stays where it is, as the stats-only archive, and each group starts fresh with its own `2027` under `groups/`. That removes the riskiest part of the 11 Dec estimate (moving live data mid-season).
2. **One admin, hard-coded.** `adminUid()` in the rules is Billis only, and the app shows the Admin item only to the person `billis` (`ADMIN_PERSON_ID`). Fix: each group stores its admin's account ID (`groups/{id}.adminUid`), the rules check "admin of this group", and the app shows Admin to that group's admin. The test season keeps a small allow-list of two (Billis, Triantafyllos).
3. **An invite code doesn't say which group.** `invites/{code}` only exists or not. Fix: one code per group, `invites/{code}` holds its `groupId`, and joining files the device under that group. This fits the log-in page (code + name) as already designed, no new screen. The admin's Invite link card (4c) reads its own group's code.
4. **Reserved names are global.** Only `people/billis` is reserved. Fix: each group's admin name is reserved inside that group (Billis in his, Triantafyllos in his).
5. **Seasons come from one script for one pool.** `create-season` writes top-level yearly seasons, and the top-level `2027` already exists. Fix: `create-season` takes a group (`--group <id>`) and writes `groups/{id}/seasons/2027…2031`.
6. **Phones on the old build would tap into the old top-level `2027`** after midnight, because the service worker only updates after a full close and reopen ("Where we are", low priority note from 3 Dec). Fix: delete the empty top-level `2027` before the new build goes live, and promote the "reload when a new version has taken over, only at startup" idea to required before 1 January, so every phone is on the group build by then.
7. **Existing phones have no group.** Fix (recommended): a one-off script gives each existing device and person a group from a list Billis writes (who is in which group), so nobody rejoins. Fallback: a phone without a group shows the log-in page with the code field once.
8. **Hiding the test season.** Today every member's app reads all top-level seasons, so `phone-tests` would stay in My seasons and its Reveal would put a dot on 👤 for everyone. Fix: the group build reads only its own group's seasons, so the test season disappears from members' apps by itself. Only the two admins still see it, in Admin, to reveal it and read its stats. **Open question** (clashes with the earlier plan that "everyone has seen the test recap" in early January): who sees the test recap?
9. **"Recap ready" push goes to everyone.** The Firebase console composer reaches every installed app, so two groups revealing on different days would notify the wrong group. Fix options: (a) both admins reveal the same morning and send one push (zero work); (b) Admin lists its group's push addresses to paste into the console's "Send test message" (a few lines of code, no server). Recommended: (a) for the first January, (b) only if needed. **Fix (b) built 23 Dec 2026** (Billis asked for it, "message-to-group-notif feature"): Admin has a **Message your group** section — a title and message field to compose, Copy buttons for each, and each of the group's phones that has notifications on, with its own address to copy. It only prepares the message; nothing is sent from the app, since no secret key is ever put there. Not checked on a real phone or against the live console's exact wording for "Send test message" (no console access that session) — verify the paste-in steps once used for real.
10. **`wipe`.** The test season is kept, so `wipe` no longer deletes it. What's left for `wipe`: maybe nothing; testers who aren't in either group get handled by the group list in 7.
11. **Free plan.** Two groups of about 6 stay far inside Spark's limits (one read per tap per open phone). No change.

**~~Making Triantafyllos an admin of the test season~~ (Claude, 12 Dec; dropped, Billis stays the only test-season admin):** admin is set in code plus one console step, like Billis's on 3 Dec. (1) Rules: `isAdmin()` accepts a list of two account IDs instead of one, with rule tests; (2) app: the Admin item shows for Triantafyllos too; (3) deploy rules then app; (4) on his phone, 👤 → Admin → Sign in with Google (linking keeps his phone's login, so his ID is the one on his taps); (5) add that ID to the list and deploy the rules again; (6) mark his person `reserved: true` in the console. Trade-off: as admin he can read the test season's whole tap log (everyone's personal counts) and press Reveal. Steps 3, 5 and 6 change the live project, so they wait for Billis's go.

**Decided (Billis, 12 Dec 2026): fix the gaps first, then make Triantafyllos an admin.** "i think it is better to fix these gaps first to have the infra ready. i agree with the direction on all, and honestly i dont mind ditching all old devices and having to go over the new process for all, even for pavlos." So:
- Fixes 1 to 6 and 8 to 11 above are agreed as proposed.
- **Fix 7 changes: no migration script.** Every phone, Pavlos's included, goes through the new install and log-in once and joins its group fresh. Old device records stay in the database with the test season, unused.
- **The test season ends before the real users join** (Billis, 12 Dec 2026): "there shouldnt be the test seaon no more when we start sharing the app with the actual users. so we should keep the test one for the next few days, make the test recap to see how it looks and then kill it. the test recap can be visible to anyone who is in the test season, no problem. but yeah, the actual users should see just the waiting screen till new year." So:
  - The test season keeps running on today's build for a few more days. Then Billis presses **Reveal** on it (the live app can already do this), and everyone in the test season sees the test recap. That replaces the "Reveal the test season in early January" milestone (section 5).
  - Then it's **killed**: the group build never reads the top-level test data, so it disappears from every phone that rejoins. The data stays in the database for stats.
  - **Real users see only the Starts in… screen (2) until 00:00 on 1 January 2027**: each group's first season is its `2027`, so there's nothing to tap in December. No December test season for the groups.
  - So the test season's rules stay as they are (it's revealed before the group build goes live), and fix 8's open question is answered.


- **Triantafyllos is not a test-season admin after all** (Billis, 12 Dec 2026: "no i will remain admin for the test, not related."). Billis stays the test season's only admin; Triantafyllos is the admin of his own group.

**Built 12 Dec 2026 (local commit, not deployed): the group build** (fixes 1 to 7):
- Rules: `members/`, `groups/{id}` with `adminUid`, per-group people and seasons with the same season rules as before (taps, Today, Reveal, recap), invite codes that name their group and can be looked up by exact code. The test season's rules are unchanged. 98 rule tests (the season tests now run for both a group's season and the test season, plus `tests/rules/groups.rules.test.ts`: joining a group, groups never seeing each other or the test season, one admin per group, the invite code readable by its admin only).
- App: joins the code's group, reads only its own group, shows Admin to the group's admin, and Admin has the **Invite link** card (4c) with Copy link. The "recap ready" push steps say it reaches every group, so send it once both groups have revealed (fix 9 (a), Claude's wording). A phone from before groups has no member record, so it shows Join and rejoins (no migration, as decided).
- `src/updates.ts` (fix 6): reloads when a new version has taken over, only in the first 10 s after opening or coming back to the front, while in the background, or the next time it goes to the background. Never mid-tap.
- Scripts: `setup-group` (group, invite code, admin, reserved name; safe to rerun), `create-season --group`, a two-group Emulator seed.
- Checked: 98 rule tests, 43 unit tests, lint, build; on the Emulator in a browser: two groups joined with their own codes, each sees only its own total and Today, a wrong code is refused, `setup-group` finds the admin's phone and the Admin item appears only for that phone, the admin's name is then refused on a new phone; admin screen with the Invite link card checked with fake data (Google sign-in can't open from the sandbox, so the live admin screen is untested until a real phone).
- ~~Not built: the log-in page and Install screens~~ Both built since: the log-in page on 22 Dec, the Install screens on 23 Dec ("Where we are", top of this file).

**Group ids (Billis, 23 Dec 2026: "you can generate the id"; names his own words, kept exactly):**

| Group | id (`--group`) | Admin | Status |
|---|---|---|---|
| KARTHSH GANG | `karthsh-gang` | Billis | **Live** (admin set, seasons 2027–2031 created) |
| SXOLARI GANG | `sxolari-gang` | Triantafyllos | **Live**, group and seasons created; admin set 26 Dec (moved once more the same day after a reinstall) |

**Went live 23 Dec 2026** (Billis: "make all u said and deploy"; "Where we are" at the top of this file has the full account):
1. ✅ Billis pressed Reveal on the test season (confirmed read-only in the console before anything else ran: `status: "revealed"`, total 218).
2. ✅ `setup-group` run for both groups; `create-season --from 2027 --until 2031` run for both. Invite links are in the console (`groups/{id}/private/invite`) and in each group's Admin screen, not repeated here.
3. ✅ Rules deployed, then the app. Both succeeded.
4. **Not done** (optional cleanup, not blocking): the old top-level `2027` season and the test season's old invite code are still in the console.
5. **Still open:** Triantafyllos opens `sxolari-gang`'s invite link, joins as "Triantafyllos" (no Google sign-in needed yet), then `setup-group` is run again for `sxolari-gang` (no `--admin-uid` needed) to make him that group's admin; only then does he sign in with Google to use Admin mode.

**Suggested order (12 Dec, before the build):** (a) Triantafyllos as test-season admin (small, now; dropped, see above); (b) the group build together with the log-in page and Install screens, before the 20 Dec installs, so people install and join once, straight into their group; (c) before 1 January: delete the top-level `2027`, run the group list script, `create-season` per group, check every phone has the new build.
