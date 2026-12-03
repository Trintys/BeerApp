# Phone tests: step-by-step script

How to run the phone tests from [`PLAN.md`](PLAN.md) section 2 ("Test these first") on a real phone. Written so a person with a phone and their AI agent can do it together: **the agent reads this file, walks the person through one step at a time, and writes the results into `PLAN.md`.** No code changes are needed to run these tests.

## For the AI agent helping

**How to talk to the person testing.** They may not be technical, and we don't know how they like to communicate, so find out and adapt:
- Before starting, ask which language they'd like (e.g. English or Greek) and use it for everything.
- Plain words only. Say "turn on airplane mode", not "go offline"; "swipe the app away", not "kill the process"; "the number at the top", not "the total". Never mention Firestore, the database, rules or code to them.
- One step per message, short. Say exactly where to tap (e.g. "the ✈️ icon in Control Center: swipe down from the top-right corner"), then ask what they see.
- Ask for a screenshot whenever a step says so, or whenever their answer is unclear.
- If they're unsure or something looks different from what you expected, don't guess: ask them to describe the screen or send a screenshot.
- Keep a running note of the times they tell you (to the second if they can, e.g. from the clock at the top of the screen); Billis needs them to check the database.
- Before the restart in test D, tell them clearly that the app should show the same number afterwards, and that they should **not** turn airplane mode off until you say so.

**Reference:** test D already passed on Android (session 2 in `PLAN.md`); that entry shows what a good result and a good write-up look like.

**Working rules:**
- Go one step at a time. Tell the person exactly what to tap, then ask what they see, and wait.
- Ask for a screenshot whenever the step says "screenshot".
- Write down what happened, not what should have happened. A failed step is a useful result.
- When done, add a new **"Session N"** entry under "Test sessions" in `PLAN.md` section 2 (same style as Session 1: date, time, who, which phone and iOS/Android version, results per test), and tick off the matching items in "Cases still to test". Commit locally only; **never push or open a pull request**. The person pushes.
- If something in the app looks like a bug, note it in the session entry. Don't fix code during a test session.
- Never write the invite code into the repo, a commit message or a screenshot that gets committed. The person gets it from Billis privately.

## Before you start

- **Invite link:** ask Billis for it privately. It looks like `happynewbeeer.web.app/j/<code>`.
- **Season:** the live app's test season is `phone-tests`. Taps only count while it's running; check with Billis that it's still open (he can see it in the Firebase console).
- **Names:** reuse your name from earlier tests (e.g. `Triantafyllos`) unless a step says otherwise. Rejoining with the same name logs you in as the same person.
- **Note down:** phone model and iOS/Android version (Settings → General → About on iPhone).
- **Billis checks the database:** some results can only be seen in the Firebase console (people, devices, taps). The agent lists what Billis should check at the end of each test; Billis or his agent adds those results to the same session entry.

---

## Test A: installing and joining (iPhone)

**Why:** on iPhone, Safari and the home-screen app don't share storage. The invite link opens in Safari, but the installed app starts at `happynewbeeer.web.app/` without the code. So the installed app may show "Open the invite link you were sent to join." with no way in. If that happens, test A has failed, and the plan is to add a "paste your invite link" field to the Join screen.

A1. Install and join
1. If the app is already on the home screen from earlier, delete it first (long-press → Remove App → Delete).
2. Open the invite link in **Safari**. You should see the Join screen. Screenshot.
3. Don't join yet. Tap Share → **Add to Home Screen** → Add.
4. Open the app from the **home-screen icon**. Screenshot.
   - **Join screen with a name field:** the code came along. Join with your name, tap + once, check the total goes up.
   - **"Open the invite link you were sent to join":** test A failed. Record it, then try step 5.
5. (Only if step 4 failed) Join in Safari instead, then open the home-screen icon again. Does it show the counter, or still the message? Screenshot.
6. Close the app fully (swipe it away in the app switcher) and open it from the icon again. Are you still joined (counter shows)? Screenshot.

A2. Rejoin on another browser
1. Open the invite link in another browser or a private Safari tab.
2. Join with **exactly the same name**, but different capitals (e.g. `TRIANTAFYLLOS`). Tap + once.
3. **Billis checks:** `people` still has one Triantafyllos (not two), and `devices` has a new device pointing to the same person.

A3. Small checks while you're there
1. In a private Safari tab, open the invite link with the code changed by one letter. Try to join. It should refuse. Screenshot.
2. On the Join screen, try a Greek name (e.g. `Νίκος`) with the Greek keyboard. It should refuse. Screenshot.

---

## Test D: taps survive being offline (iPhone and Android)

**Why:** taps must survive no signal, closing the app and restarting the phone. Sync only happens while the app is open (iPhone has no background sync).

Use the **installed app** (from test A). Write down the total before you start.

1. Open the app with signal. Note the total (call it **T**).
2. Turn on **Airplane mode** (and make sure Wi-Fi is off too).
3. Tap + **5 times**. The total should show **T + 5** right away. Note the time.
4. Close the app fully (swipe it away). Reopen it, still in airplane mode. Does it open? Does it show T + 5? Screenshot.
5. Tap + **2 more times** (T + 7). Note the time.
6. **Restart the phone.** Keep airplane mode on.
7. Open the app. Does it open, and does it still show T + 7? Screenshot.
8. Turn airplane mode **off**. Keep the app open on screen for about 30 seconds.
9. Does the total now match what other phones see? (Ask Billis what his phone shows.)
10. **Billis checks:** 7 new taps from you in `seasons/phone-tests/taps`, with `tappedAt` at the offline times you noted and `serverAt` later (when signal came back), and the season `total` went up by exactly 7 (not 0, not 14).

If anything gets lost (fewer than 7 taps arrive), note at which step the total dropped. The plan's fallback is a separate offline queue of our own.

---

## Test B: push notification on iPhone in the EU (when built)

**Not runnable yet:** saving each phone's notification address isn't built. Steps for when it is:
1. Installed app only (not Safari). Allow notifications when the app asks (the request must come from a tap).
2. Billis sends a test notification from the Firebase console's notification composer to all web users.
3. Lock the phone and wait 2 minutes. Did it arrive? On the lock screen? Screenshot.
4. Tap it. Does it open the app?

---

## Test F: the "cling" sound on every tap (all phones)

**Built 3 Dec 2026, runnable once that build is deployed** (ask Billis). **Why:** Billis wants a "cling" (glass clink) on every tap. iPhone can mute web sound (silent switch), and there's a reported iOS 26 bug where sound in home-screen apps only works the first time the app runs. Run it on every phone, iPhone and Android:
1. Installed app, volume up, silent switch **off** (iPhone). Tap + three times. Do you hear a cling each time?
2. iPhone only: silent switch **on**. Tap + again. **Expected: no sound** (decided: the cling follows the silent switch). A sound here is worth noting.
3. Close the app fully (swipe it away), reopen it, tap + again. Still a cling? (This checks the iOS 26 "first run only" bug.)
4. Restart the phone, open the app, tap + once more.
5. Tap fast, 5 times in a row. One cling per tap, without stutter or delay?
6. Note phone model and iOS/Android version with the results. If there's no sound, the visual "+1" must still work normally.

---

## Test C: Google sign-in in the installed iPhone app (when built)

**Not runnable yet:** admin mode isn't built. Only needed so Billis can do admin from an iPhone; on Android and laptops it's expected to work. Steps for when it is:
1. In the installed app, tap the profile icon (👤) → Admin → sign in with Google (any Google account works for the test; only Billis's is the real admin).
2. Does the sign-in open, finish, and come back to the app signed in? Screenshot each step.
3. If it fails: try the same in a normal Safari tab. If Safari works, the agreed fallback is to do admin in Safari on iPhone.
