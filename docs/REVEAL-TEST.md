# Test season Reveal: step-by-step list

Written 22 Dec 2026 for current `main` (one group, UI v1). Billis's plan: end the test season early by hand, reveal its recap, and use the whole act to confirm every part for the real 2027 seasons. Days run 00:00 to 23:59 Athens (no "nights"). Tags: **[B]** only Billis, **[2nd]** needs a second phone, **[!]** risky or irreversible.

## Before
1. [B] `npm test`, `npm run test:rules`, `npm run lint`, `npm run build` pass; the live site serves the 21 Dec build.
2. [2nd] Make extremes on purpose: one person with exactly 1 beer, one who joined and never tapped, a big burst, taps just before and after midnight on a normal day, one person on several days.
3. [2nd] Tap offline on one phone and keep it offline until after Reveal; then sync it. It must be refused (hard cutoff).
4. [B] Write down the total and each person's count to compare with the recap.
5. [B][!] Export or back up `phone-tests` taps in the console first.
6. [B][!] **No console edit any more** (22 Dec): Reveal ends the season itself. Before pressing it, check the rules are deployed (the new rule is in the live rules) and the app is the new build. Taps stop at the moment Reveal closes the season; 2027's `startsAt` stays 1 Jan.

## Reveal
7. [B] 👤 → Admin → Google sign-in (Android; iPhone in Safari is test C). Another Google account is refused.
8. [B][!] Reveal on the running test season (the secondary button), type the name. It ends the season now, closes it and saves the recap. Check afterwards: the counter on the other phones switches to Starts in…, Admin shows "Revealed", and the test season's end date in the console is the moment you pressed.
9. [B] Half-done case: lose signal during Reveal, see "No signal", press again for "Finish Reveal".
10. [B] Admin shows "Revealed · N" and the push steps.

## Push
11. [B][!] Send the push from the Firebase console, the way Admin's 4f lists it: Messaging → Campaigns → New campaign → Notifications; Notification title "Happy New Beer", text "Your recap is ready 🍺"; Target: User segment, App "Happy New Beer web"; Scheduling: Now; Additional options → Custom data `recap` = the season id (`phone-tests` for the test season); Review and publish. It can arrive a few minutes late (the first real push, 22 Dec, did).
12. [2nd] Arrives on Android and an installed iPhone, app closed, lock screen; tapping opens the recap.
13. [2nd] An iPhone not installed or without permission gets nothing and still works.

## Members
14. [2nd] Dot on 👤 and "recap ready" in My seasons; the dot clears after opening.
15. [2nd] Ended-season screen: final total, no +, no Today, "2026 · test season · ended".
16. [2nd] All 8 cards by tap, swipe and ✕ on Android and iPhone.
17. [B] Card numbers match step 4: total, leaderboard (everyone), biggest day, longest streak, beer twin; "latest beer" by plain clock time.
18. [2nd] 0-beer and 1-beer people get their simpler cards.
19. [2nd] Recap opens offline after one online open.
20. [2nd] Small phone (320 wide) and reduced motion.

## Waiting and 2027
21. [2nd] Until 1 Jan members see "Starts in…" with the countdown and who has joined; nobody can tap. The 👤 menu is on this screen since 22 Dec (My seasons, recap, Admin).
22. [B][!] At 00:00 on 1 Jan 2027 starts by itself, on a phone left open and one reopened: counter at 0, + works, countdown shows.

## After (not on `main`)
23. Two-groups build (branch `two-groups`, conflicts with UI v1 in `AdminScreen.tsx`): its own list for the log-in page, Install screens, two invite codes and admins, and rejoining fresh.
24. [B][!] `wipe` is undecided (README "Open decisions"); nothing is deleted until decided.

Results from tests A, B, C, D (iPhone) and F are not recorded anywhere yet; this list is their first run on real phones. Write results into `PLAN.md` section 2.
