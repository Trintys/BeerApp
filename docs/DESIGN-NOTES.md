# Design notes: Counter screen

The reasoning and feedback behind the counter-screen design, collected while designing in Figma ([file](https://www.figma.com/design/NAijoLEYKs1I2LcChjM8Pg)). The README holds the agreed decisions ("Counter screen: where the design stands"); this file holds the why.

## Visual direction (agreed)
- **Not goofy or over-stimulating.** v1 (beer glass, arcade, sticker bomb) was too much. The visuals stay subtle and minimal; the fun lives in the tap interaction.
- **Tactile, slightly 3D tap elements** that "pop out", so the click animation feels good. v2 (flat minimal) was too far the other way.
- **Light mode only, white base, a bit of glass** (newer-iOS-style frosted, light-catching surfaces). A **glossy** finish on the button object is welcome.
- **Follow Apple's design principles, don't copy Apple's apps.** v3 looked like a stock iOS app. It's a personal app with its own character. Reference: `apple-design` skill in [emilkowalski/skills](https://github.com/emilkowalski/skills) (feedback on touch-down, springs, restraint, reduced motion).

## What's liked so far
- **Top half (v4 option "3 · Bottle cap", settled in v6):** chunky Bricolage Grotesque total, left-aligned ("1284" / "beers. all of us."), small amber dot + "57 days left" above. Reused unchanged since v6; only the button changes.
- **The can-opening *sound*** as a satisfying tap feedback.
- **The beer mug as the button** (v8 Press 6), explored further in v9–v11.
- **Ink sketch style (v10 Mug 4):** wobbly black ink, off-register yellow marker fill, hatching, doodled foam, crooked +. Liked enough to explore in v12.
- **Rising bubbles (v12 Pilsner):** small ink bubbles inside the glass that drift up and fade during the clink. Really liked; added to every glass vessel in v12 (not the lidded stein or the keg, which aren't see-through).

## Rejected and why
- **Bottle-cap button (v4):** didn't like the button itself.
- **Can opening as the button (v5):**
  1. **UX mismatch:** opening a can is a pull, not a push. The app's core action is a button press, so the metaphor must be something you *push* in real life.
  2. **Not beer-specific:** cola cans make the same sound.
- **Beer tap** (not mocked): iconic, but it's a pull, so it fails the same rule.
- **Side-view illustrations (first v6: swing-top bottle, opener, cheers mugs, table slam, mat):** understood, but they **didn't look like buttons**. They read as pictures.
- **v10 learning:** changing only the graphic style keeps the variants looking alike (same front-on, emoji-like silhouette), which led to v11 (viewpoint) and v12 (vessel shape).

## Rule for the button metaphor (from v6)
The + button is mandatory. Whatever real-world experience it represents must:
1. involve a **push / press** action, so tapping feels natural,
2. be **distinctly beer**, not shared with soft drinks, and
3. read as something pressed **into the screen** (visible depth / squash on press).

## v12 · Ink shapes (Figma page "Counter – v12 ink shapes")
- Same ink style and same motion as v10 Mug 4: press squashes; release clinks (tips left, rebounds right), foam flies out and lands on the ground, "+1" pops, reset. States: Rest, Pressed, Clink, Rebound, Spill, Settle.
- 8 vessels: Nonic pint, Tulip, Weizen, Lidded stein (lid flips open on the clink), Longneck (crown cap flies off and lands on the ground; a new one is on for the next tap), Beer boot, Keg (side tap, overflowing foam), Pilsner.
- Bubbles on all glass ones: Nonic, Tulip, Weizen, Longneck, Beer boot, Pilsner.
- The "+1" is redrawn in ink: Figma component `Beer pop / Ink` (ink "+1" on an off-register yellow marker blob with burst ticks).
- Status (8 Nov 2026): Billis is running v12 by the group before picking.

## v13 · Bottle variations (section "v13 · Bottle variations (Ink 5 longneck)" at the bottom of the v12 page)
- Triantafyllos liked Ink 5 (the longneck bottle) and asked for 8 versions with small differences: bigger, larger, thinner and other ideas (10 Dec 2026).
- Same ink style, states and motion as Ink 5 (clink, crown cap flies off, spill, +1); only the bottle's proportions change: 1 Tall & slim, 2 Big bottle (+20%), 3 Stubby, 4 Extra-long neck, 5 Round belly, 6 Chunky, 7 Skinny, 8 Big label (+ 50% bigger).
- Not its own page because the Figma file is on the Starter plan, which allows no new pages.
- **Pick (Triantafyllos, 10 Dec 2026): Bottle 1 · Tall & slim.** In their words: "i think its the best and the animations are on point". Billis agreed the same evening, so it's the final + button (10 Dec 2026).
- **Built 11 Dec 2026** (`src/components/BeerButton.tsx`): Figma's own paths (component set 144:721, `Beer pop / Ink` 73:9) and the prototype's states, timings and easings, worked out layer by layer from the frames. Two small additions the Figma prototype doesn't show: the bubbles rise all the time (a slow loop), and in Settle a new cap fades in on the bottle while the old one fades on the ground (Figma just snaps back to Rest). The cling is timed for the Clink pose (110 ms after release).
- **Approved (Triantafyllos and Billis, 11 Dec 2026):** Triantafyllos tried it in the browser: "good work i like it"; Billis wants it as well.
- **Open, waiting for review:** the "Press the beer" hint above the bottle on the Figma screen (144:932) isn't built, because it's only on that exploration frame (not in the wireframes or README). Add it or not.

## Wireframes v1 (Figma page "Wireframes – v1 (layout only)", 28 Nov 2026)
Layout only, no style: grey dashed boxes are placeholders, black boxes are buttons, every screen has a note underneath. They replace the ASCII wireframes from 9 Nov. **Counter (section 2) reviewed by Billis on 3 Dec 2026** (see "Review round 1" below); sections 1, 3 and 4 not reviewed yet.
1. **Joining & start:** 1a Join · 1b name refused · 1c no invite link · 1d allow notifications · 2 Starts in…
2. **Counter & Today:** 2a Today next to the total (Billis's idea) · 2b Today as a line of chips under the total · 2c Today folded into one line, tap to open · 2d nobody yet today · 2e profile menu open · 2f after midnight, before the reveal · 2g recap ready
3. **Recap & My seasons:** 3a to 3f, the six story cards (together, biggest night, leaderboard, your year, your stats, summary) · 3g My seasons · 3h My seasons with nothing yet
4. **Admin (Billis only)**, its own tinted section: 4a sign in · 4b not the admin account · 4c admin home · 4d Reveal confirm · 4e no signal / stopped halfway · 4f revealed, with the push steps

Questions the wireframes raised (28 Nov 2026; answers from the 3 Dec review below):
- ~~**Today:** 2a, 2b or 2c?~~ **2a** (3 Dec). With 2a, cap the list (e.g. 4 names + "and 2 more")? Not answered; R4 in round 2 shows all 6 to judge it.
- ~~**Biggest night** (3b, 3e): a "night" should probably run past midnight (e.g. 18:00 to 06:00).~~ **Rejected** (3 Dec): this was an agent's suggestion in the 28 Nov wireframe round, not a decision. Days end at 00:00 like the year.
- ~~**Recap cards:** are these the right six, in this order?~~ **Answered 6 Dec:** new order with 8 cards, see "Review round 4" below.
- **Admin, compared with the plain build:** the wireframes add "Use another Google account" (4b), "Finish Reveal" for a half-done Reveal (4e), and step-by-step push instructions with a copy button (4f). Once agreed, the code gets adjusted to match. **Accepted 6 Dec**, see "Review round 4".

### Review round 1: Billis, 3 Dec 2026 (counter only)
Billis reviewed the counter screens (section 2). Joining (1), Recap (3) and Admin (4) wait until the counter is settled. The result is drawn in a new section on the same Figma page, **"2 · Counter, review round 2"** (R1 to R9), next to the original section 2, which stays as it was for history.

What Billis said, and why:
- **Today goes next to the number (2a).** 2b (chips under the total) and 2c (folded line) are out. A smaller number is fine.
- **The number is responsive.** Its size follows the digit count: 2 digits bigger than 3, 4 digits smaller. It has a **max width it always fills** (without going past a max height), so the top never gets cluttered. Round 2: R1 (284), R2 (47), R3 (1284).
- **Use 3-digit totals in examples.** That's the realistic size for now and shows the average number size on screen.
- **Leave out "beers. all of us."** "What is its point?" It's left out to see how the space looks with only the important parts. Not decided yet whether it comes back.
- **On the last day, "days left" becomes a live countdown** (hours:minutes:seconds) for drama (R6).
- **A season is live or ended, never both.** "It doesn't make sense for a season to have both a recap button and a + main button. It's two different states." A live season has the +. An ended season has no + (what's the point of it in a dead season?), and the recap entry takes its place: "recap coming soon" before Reveal (R7), then a way into the recap (R8). You move between seasons through **My seasons** in the 👤 menu. This replaces 2f/2g, where the live counter carried a "recap coming soon" note and a "recap is ready" button.
  - **The + carries all the app's character, so the other components can be calmer.** Whether the recap entry is as big as the + (R8b) or a normal button in its space (R8a) is still to explore.
  - Open, raised by Claude: since the live counter no longer mentions the old year, how do people notice the recap is ready apart from the push? R9 sketches one idea (a dot on 👤); not discussed yet.
- **No 06:00 night cutoff.** Days and nights in the stats end at 00:00, as the year does. Go by the plain logic until the test year produces a complaint.
- **Sound (whole project, not only the wireframes):** ideally a **"cling"** (glass clink) on every tap, and it gets tested on every phone (test F in `PLAN.md`). Later the same day: **it follows the iPhone silent switch** (Claude suggested it, Billis agreed: a clink at the bar from a phone on silent would annoy). Built as a synthesized sound, no file.

### Review round 2: Billis, 3 Dec 2026 (on the R1–R9 frames)
- **Grid:** the top of the big number and the top of the Today list line up, so they read as a grid. Drawn: the list is moved down to the number's cap height in every live frame.
- **R4 (all 6 today) is fine.** It's the extreme case and means high activity, "very good". So no cap on the list (answers the 28 Nov "4 names + and 2 more" question).
- **Ended season: R8a** (a normal button in the +'s spot). R8b (as big as the +) is not chosen. **Maybe a warm picture above the button**: pending, drawn as a dashed box in R8a.
- **The dot on 👤 is in** (R9): it means you have a revealed recap you haven't opened yet.

### Review round 3: Billis, 3 Dec 2026
- **R8a layout:** the recap button goes to the bottom with comfortable padding; the (pending) warm picture goes roughly where the + was. R7's "coming soon" moved to the same bottom spot, for consistency (Claude's call, easy to undo).
- **No "‹ My seasons" back link** on ended seasons. You switch through the 👤 menu. "What clicking on a season does is swap the opened season on the app." An older season just means different buttons and nothing more arriving in the database, "shouldn't be something else for now".
- **Archive:** abandoned or replaced wireframes go into an **"Archive" section at the bottom of the page**, each with why, so the active sections stay clean. Moved there: 2a, 2b, 2c, 2d, 2f, 2g and R8b. The old section 2 was replaced by the reviewed screens (R1–R9, 2e, R7, R8a), now called "2 · Counter & Today".
- **Build in small slices** so not too much code lands at once: counter layout, last-day countdown and the cling first (built 3 Dec, see PLAN); My seasons, the ended-season screen, the Recap and the dot after the recap wireframes are reviewed.

### Review round 4: Recap, My seasons, Admin (Billis, 6 Dec 2026)
- **Recap order:** "the leaderboard should be last. actually all the group stats should be last, apart from the number which is known and shows up first." So: total first, then the personal cards, then the group cards with the leaderboard as the last one before the summary.
- **More group stats:** "like spotifys twin feature from this years wrapped, we could say 'who drank similarly to you'", and "playing with the timestamps". To settle a first version now and keep improving during the year, Claude proposed and Billis approved ("yes it works"):
  1. Together (season total)
  2. Your year (your count, no rank, so the leaderboard stays a surprise)
  3. Your stats (biggest night, most active hour, longest streak, first beer of the year)
  4. **Your beer twin (new):** the person you shared the most drinking days with ("You and Nikos drank on the same 47 days"). Chosen over a hidden similarity score because it's easy to explain and to check.
  5. The group's biggest day (date, total, who was there)
  6. **Around the clock (new):** who opened the year (first beer after 00:00 on 1/1), the latest beer of any day by plain clock time (e.g. 23:52), the busiest month, the group's favourite hour
  7. Leaderboard (everyone, full ranking)
  8. Summary (screenshot card)
  - 0 beers: skip the cards that need beers. 1 beer: simpler wording. Days are calendar days ending at 00:00 Athens (README).
  - **Redrawn in Figma (6 Dec):** section "3 · Recap & My seasons" now holds frames 3.1 to 3.8 in this order (layout only, like the rest of the page), then 3g and 3h. The old 3a to 3f moved to the Archive section, marked "replaced 6 Dec". Billis wants Figma and the app kept aligned, so either can be used for testing.
- **My seasons:** "simple, nothing crazy there, its ok". Approved as is (3g, 3h). Then Claude spotted that 3g (drawn 28 Nov) predated the 3 Dec decision, and Billis chose to update it: 3g now lists the live season first, then the ended ones, and picking one swaps the season the app shows (not "open the recap at card 1").
- **Admin:** "a bit too detaily, i have to see them in action to understand how they feel and look, but its low risk as these are to assist me... better to cover all use cases with a simple approach for now than forgetting at all smth. and we can make them better later." Approved as a direction, including 4b, 4e and 4f (he had seemed to accept those on 3 Dec too, in a chat that didn't write them down). Refine after using it.

### Building the recap and My seasons (6 Dec 2026)
- **My seasons follows the README, not 3g's older note.** 3g's note said "one row per revealed season; tapping opens that recap from card 1; the current year isn't listed". The 3 Dec decision (README "End of year") says picking a season swaps what the app shows, and the live season is listed too. Billis confirmed on 6 Dec that the 3 Dec decision stands, and 3g was redrawn to match.
- ~~**Latest beer of any night:** clock times from 00:00 to 05:59 count as later than 23:59.~~ **Rejected by Billis (6 Dec):** "there are no 'nights'. never were. a day is starting from 00:00 and ends at 23:59 as all days do… just normal dated counting." It was Claude's choice and brought back the rejected 06:00 idea in another form. Now the card says **"Latest beer of any day"**: the beer with the latest plain clock time, so 23:50 beats 04:12. Rule for every stat: days are calendar days, 00:00 to 23:59, nothing shifted.
- **Small wording choices** *(not reviewed yet)*: 0 beers says "You drank 0 · No beers from you in 2026. Next year, maybe."; 1 beer replaces the stats card with "Your one beer of 2026 · Sat 14 Mar · at 21:00"; a tied beer twin says "Your beer twins · Nikos and Maria"; the summary leaves out "biggest night" for 1 beer. The test season's recap is titled with its year ("2026 recap").

### The cling: Billis's feedback, 6 Dec 2026
- On the 3 Dec build: "is not the one i was intending. i want the ching from cheering 2 glasses of beer together, not the nail on glass cling." Everything else "works great".
- Why it sounds that way: `src/cling.ts` synthesizes thin, high sine partials (2.3 to 6.9 kHz) that ring up to 0.9 s, which is a wine glass or a struck glass, not two thick beer glasses meeting.
- **Decided by Billis (6 Dec): a real CC0 recording.** Suggested by Claude: replace the synthesized sound with a short real recording of two beer glasses clinking, licensed CC0 (no attribution, free to use), picked by Billis by ear from 2 or 3 candidates. Rejected alternative: keep synthesizing but retune it (lower, thicker, shorter); a recording is more likely to sound like real beer glasses after the synthesized one missed. - **Picked (6 Dec):** from 3 CC0 candidates on Freesound (Pint Glasses Full Clinking, beer mugs, Glasses Clank), Billis chose **the last of the 3 clinks in [Glasses Clank](https://freesound.org/s/466776/)** by HogantheLogan. Fetched as Freesound's preview MP3 (his choice over downloading the original WAV himself: the app plays a short clip, so the preview's slight loss doesn't matter), cut by Claude to one clink: 0.45 s from just before the hit, short fade-out, normalized, mono 44.1 kHz WAV (`src/assets/cheers.wav`, 40 KB; WAV so there's no MP3 start-up silence delaying the clink). Still played through Web Audio with a ±2% pitch wobble per tap, so it follows the silent switch as before.

### Wireframe structure: components and a fixed + (Billis, 3 Dec 2026)
Billis noticed two things on the wireframes page:
- **The + moved with the number.** Each phone was a stack with two flexible gaps around the +, so a bigger number or a longer Today list pushed it down (y 407 to 447 across R1–R9). "It shouldn't, it doesn't make sense for it to be affected with such a gap in the middle." Now the counter has **fixed zones**: top bar, counter head (fixed 200 high: number + Today), main slot (the +, always at the same spot, y 422 of 844), bottom slot (52 high: the recap button on ended seasons). The warm picture on R8a uses the +'s spot.
- **Nothing was reusable**, so screens drifted (2e still showed "1284 / beers. all of us." without Today). Now there's a section **"0 · Components (wireframe)"** on the page: `WF / Counter screen` (Live, Ended · coming soon, Ended · revealed) built from `WF / Top bar`, `WF / Profile icon` (recap dot on/off), `WF / Counter head` (Live/Ended), `WF / Today` (rows 1–6 on/off, "Nobody yet"), `WF / Today row`, `WF / + slot`, `WF / Warm picture (pending)`, `WF / Bottom button` and `WF / Profile menu` (Admin item on/off). R1–R9 and 2e are instances of `WF / Counter screen`; change a component and every screen follows. 2e is rebuilt on top of R1.
- **How far to go now (Claude's opinion, Billis agreed):** grey wireframe components only, so the wireframes stop drifting. The real, styled component library (colours, type, the chosen +) comes later on its own page together with the real screens, once the look and the + are picked; it should reuse `Counter / Top half (v6)`. Joining, Recap and Admin get turned into components when they're reviewed.
- **Not settled, noticed while doing this:** the app pins the + near the bottom of the screen (`.counter` is `space-between`), while the wireframe puts it at a fixed spot in the middle of the lower area. Both keep it still; which one is right gets decided with the + design.

Unrecorded chat, closed: another Claude Code chat on 3 Dec 2026 offered **extra admin wireframes** and discussed the 06:00 question without writing anything down. The 06:00 answer is recorded above (days end at 00:00). No extra admin frames were ever drawn (Figma still has only 4a–4f), and Billis isn't sure what was meant, so it's **skipped**. If extra admin screens come up again, they start as a new idea. This is why the "write every decision down right away" rule exists (CLAUDE.md, README).

Claude's other suggestions from the same conversation (recap and admin ones settled on 6 Dec, see "Review round 4"; Joining still not reviewed):
- ~~**Recap order:**~~ *(replaced by round 4)* make the leaderboard the climax (together → biggest night → your year → your stats → leaderboard → summary) and drop "#2 of 6" from "your year", so it doesn't give the ranking away. Today's order is leaderboard 3rd, then "your year" repeats the rank.
- **Recap cards need a version for 0 or 1 beers** *(accepted 6 Dec)* (someone joined but never tapped, or tapped once). The test recap is meant to include such extremes.
- **Summary card (3f): screenshot only in v1** *(accepted 6 Dec)*, no share button. Sharing an image from a web app works differently on each phone.
- **Admin additions (4b, 4e, 4f): accept all three.** *(accepted 6 Dec)* 4e matches how Reveal already works (it closes the season first and saves the recap later, and pressing it again finishes the job), so the code change is mostly the button label.
- **Joining (1c)** *(not reviewed yet)*: if iPhone test A fails, 1c ("No invite link") is where a "paste your invite link" field goes.

Decided (10 Nov 2026, now also in the README):
- **My seasons** is reached from a menu behind a profile icon (👤) on the counter (28 Nov 2026: a profile icon instead of ☰, clearer) (working choice; tab vs. menu to be iterated in Figma).
- **Admin** is an item in the same menu, only for Billis's account, on any of his devices.
- **Leaderboard** in the recap always shows everyone, full ranking.

### Install screen for iPhones (12 Dec 2026)
- **Why:** on Triantafyllos's iPhone (11 Dec) Safari never suggested installing the app, and nothing from Safari carried into the home-screen app. Billis: "id like to have all this smoother". iPhone has no install prompt a page can trigger, so the steps must be shown (facts and sources in `PLAN.md` section 10, idea 5).
- **Decided (Billis, 12 Dec, "Yes, as proposed"):** an Install screen before Join on iPhones in Safari, plus an "Open in Safari" screen for in-app and other browsers. Replaces the 9 Nov "no install-guide screen" decision.
- **Wireframes (12 Dec, waiting for Billis's review):** in section "1 · Joining & start", **1e · Install (iPhone, in Safari)**: title, "Add it to your Home Screen first, then open it from there.", numbered steps (••• next to the address bar, Share, Add to Home Screen then Add, open it from the Home Screen), each with a placeholder for a picture of the button, and a small "Continue in Safari" link that goes to 1a. **1f · Open in Safari**: "Open this link in Safari to install the app. This browser can't add it to your Home Screen.", a **Copy link** button, and "Then open Safari and paste it in the address bar." **Can it be automated? (Billis asked, 12 Dec):** no. Checked the same day: iPhone has no install API at all (no `beforeinstallprompt`, no `navigator.install`, openpwa.net tested iOS 18.6 in Oct 2026); the share sheet a page can open (`navigator.share`) is the system one and has **no Add to Home Screen** (only Safari's own Share button has it); App Clips need a native app and Apple's €99/year account, which the README already rules out. What did shorten it: on iOS 26 "Open as Web App" is on by default, so 1e now has **4 steps** (Add to Home Screen and Add merged into one). Claude's calls, easy to change: 1f has no "continue here" link (nothing to do in an in-app browser), and 1e shows the iOS 26 steps only (older iOS just skips step 1).

### Joining wireframes updated for the log-in page (12 Dec 2026)
Billis noticed the joining wireframes didn't show what was decided on 11 Dec (the log-in page as the alternative to needing the link). Section "1 · Joining & start" now runs in flow order: 1e Install, 1f Open in Safari, 1a, 1b, 1c, 1g, 1d, 2.
- **1a · Log in (from the invite link)** (was 1a Join): an **Invite code** field above the name, already filled ("✓ Filled from your link"), so friends still only type their name. **1b** gets the same field.
- **1c · Log in (opened without a link)** (new; the old 1c "No invite link" dead end is archived): the code field is empty, "Paste the invite link or code". Shown at the plain address, or in the iPhone home-screen app if its icon doesn't keep the invite link.
- **1g · Start a new group (proposal):** Sign in with Google, group name, Create group, with the line "Only Triantafyllos and Billis can start a group." What's decided (11 Dec): Google sign-in, one admin = the creator, only those two. Open: where the way in lives (Claude's 11 Dec "Start a new group" link under the log-in button, or somewhere less visible since only two people can use it).
- **4c · Admin home:** an **Invite link** card with the group's link and **Copy link**, above "Who has joined" (decided 11 Dec, Triantafyllos).
- Archived (Archive section, new row): old 1a "Join (name only)" and old 1c "No invite link", each titled with why.
- Still waiting for review: the two-field log-in (PLAN section 11, gap 1) and whether the home-screen icon keeps the invite link (gap 2, drop `start_url`). Gap 2 decides whether an iPhone friend lands on 1a (code filled) or 1c (paste the code) after installing. **Gap 2 decided 12 Dec (Billis): the icon keeps the link**, so after 1e an iPhone friend lands on 1a.
- **The link comes first (Billis asked, 12 Dec, "isnt usually the link the first way ppl will find the app?"): yes.** The section's subtitle now spells out the iPhone flow: invite link in WhatsApp/Viber → 1f only if it opened inside that app → 1e in Safari, add to Home Screen → tap the new icon, which opens the same link → 1a with the code already filled → 1d → counter. 1c is the rare case without the link.
- **1g deferred to the next version (Billis, 12 Dec):** "keep 1g for the next version with more groups. for now only us 2 will be admins … dont make it possible for now." No entry point and nothing built in v1; the frame stays, faded and titled NEXT VERSION. Billis will explain the admin setup for him and Triantafyllos separately.
- **The Install screen never blocks Safari** (Billis asked, 12 Dec): "Continue in Safari" always leads to the normal app in the tab, and once someone has joined in Safari, the tab skips 1e (Claude's call, so the guide doesn't nag a Safari user every time).
- ~~**How 1g opens**~~ (moot after the deferral above). Claude's options: (A) a hidden address only Triantafyllos and Billis know, e.g. `/new`, nothing on any screen (recommended: only two people can use it); (B) a small "Start a new group" link under the log-in button on 1a/1c, seen by everyone. Ruled out: an item in the 👤 menu, because one group per phone for 2027 means someone already in a group can't start another on that phone.

### Install first on every system (Billis, 12 Dec 2026)
- Billis asked whether the install could be mandatory. The answer given (by the coordinator Claude): it can, but fully mandatory risks softlocks (unreliable "installed" detection on some Android browsers and older iPhones, in-app browsers that can't install, laptops for admin and testing). Recommendation: install as the strong default (Install screen first, no Join on it) with a small quiet "continue in browser" escape. Billis: "ok lets do your suggestion for all systems. change the wireframes".
- **Wireframes (12 Dec, waiting for review):** 1e iPhone Safari (4 steps), **1e2 iPhone Chrome or Edge** (3 steps: Share in the address bar, Add to Home Screen then Add, open it; Chrome added this in 2023), **1h Android and laptops** ("Install app" button for the browser's own prompt, plus "No button? Open the browser menu (⋮) and tap Install app or Add to Home screen."), **1f Open in a real browser** (in-app browsers and Firefox on iPhone; now also has the escape). Every one ends with "Continue in the browser".
- Replaces the earlier rule that Android and laptops never see an Install screen.

## UI v1: every screen in the bottle's style (12 Dec 2026; all screens styled 13 Dec, waiting for Billis's review of the whole design)
- **Ask (Billis, 12 Dec):** "move the design from wireframes to actual UIs based on the button's style and design. fonts, colors, lines and shades. all possible things should be in this style."
- **Where (since 13 Dec):** its own Figma page **"UI v1 · style & screens"**, one section "UI v1 · style from the bottle" with rows: style sheet and components, counter screens, motion flows, joining and install, recap and My seasons, admin. (The file moved to a team with a full seat on 13 Dec, so new pages work again; before that it was a section on the wireframes page.) Earlier: Figma page "Wireframes – v1 (layout only)", new section **"UI v1 · style from the bottle (draft, waiting for review)"** on the right (x 7300). It can't have its own page: the file is on the Starter plan, which refuses new pages (checked 12 Dec). The section holds the style sheet, the shared pieces as components (`Beer / Button`, `Beer / Field`, `Beer / Profile icon`, `Beer / Countdown`) and the first two styled screens, **R1 · Live counter** and **1a · Log in**. The other screens follow once the look is OK'd.
- **The style, taken from the bottle** (Claude's draft, all waiting for review):
  - **Colour** (Figma variables, collection "Beer UI"): Ink `#141414` (lines, main text; the bottle's outline), Ink soft `#6E675E`, Ink faint `#A39B90`, Marker `#FFD43B` (the beer; main action and highlights, never text), Marker wash `#FFF3C4` (filled/selected), Amber `#F2A516` (signal dots), Paper `#FFFFFF`, Error `#D6452B` (new, not on the bottle). The settled top half used `#1B1712` for the number; the draft moves it to the bottle's `#141414` (barely visible).
  - **Type:** Bricolage Grotesque only (as the top half). Text styles `Beer/Total` ExtraBold 112 (still sized by digit count), `Beer/Title` ExtraBold 34, `Beer/Heading` Bold 22, `Beer/Button` Bold 18, `Beer/Body` Medium 17, `Beer/Label` SemiBold 15, `Beer/Small` Medium 13.
  - **Lines:** hand-drawn, slightly wobbly, round caps and joins, outlines overlapping a little where the pen starts and ends. Weights from the bottle: 3 hero, 2.5 buttons/icons/cards, 2 fields, 1.6 hatching and dots, 1.2 scribbled underlines.
  - **Shading:** only what the bottle does: the yellow marker printed about 5 px off the ink line (main action only), short hatch ticks, a loose marker swash behind one word or the big number (at most one per screen), and the bottle's broken ground line as a divider. **No glass, no blur, no soft shadows.**
  - **Feel:** every pressable thing behaves like a small version of the bottle: touch-down sinks it 2 px and slides the marker under the line, release springs back, slide off cancels, reduced motion only fades. The "+1" pop and the cling stay the bottle's own.
- **Clash with the README, asked (12 Dec):** README "Look & feel" says "a bit of glass (frosted, light-catching surfaces)" and "tactile, slightly 3D". The bottle is flat ink and marker, so the draft drops the glass (Claude's recommendation: glass next to the ink drawing would look like two apps). **Decided (Billis, 12 Dec, on the card): ink replaces glass.** Rejected: keeping frosted glass on menus and sheets (two styles that would fight). README "Look & feel" updated. **The look is approved (Billis, 12 Dec): "i like the ui style".** No comments on the marker swashes or the "Today" underline, so they stay. Next: the remaining screens in this style. He also asked: "are we also considering animations for anything interactable like touches or slides?" Claude proposed a small motion language (below in "UI v1 motion"), approved the same day.
- **Kept from earlier decisions:** light mode, white base, calm screens with the fun in the tap (not goofy, see "Visual direction"), Today on the right of the number with tops aligned, no "beers. all of us.", the + at its fixed spot. The "Press the beer" hint is still not added (open, see v13).
- **New in the draft, Claude's calls (easy to drop):** a marker swash behind the big total and under "Beer" in the title; "Today" with a scribbled underline; the 👤 icon redrawn in ink, its recap dot an amber marker dot with an ink ring; the countdown dot the same.
- **UI v1 motion (Claude's proposal, 12 Dec; approved by Billis the same day: "yes these are good make them", recap swiping included).** Drawn as clickable Figma prototypes in the UI v1 section ("Motion"). Same rules as the bottle: feedback on touch-down, action on release, springs with a small overshoot, everything under about 300 ms, nothing loops except the bottle's bubbles, and only the bottle pops and clings. Reduced motion: quick fades only.
  1. **Press, on every button, row and icon:** sinks 2 px and the marker slides under the ink line (80 ms); springs back on release; sliding off cancels.
  2. **The total going up** (your tap or a friend's): the number gives a small bump and the marker swash under it jiggles once.
  3. **Today:** a new name slides in, and rows swap places with a short spring when the ranking changes.
  4. **👤 menu:** opens like a paper card dropping from the icon (scale and fade, about 160 ms), closes faster.
  5. **Recap cards:** tap right or left as now, plus **swipe** (new: the card follows the finger and snaps on release); the next card slides in like a sheet of paper and settles with a tiny tilt.
  6. **Fields:** focus draws the marker line under the text from left to right; a refused name gives the outline a small shake.
  7. **Moving between screens** (install, log in, notifications, counter): a short crossfade, no sliding.
  8. **The recap dot on 👤:** pops in once.
- **Paused 12 Dec (Billis):** the Figma Starter plan's monthly limit on AI edits was reached after the counter screens. **Resumed 13 Dec** (Billis: both the UI and the install work "need to be done before we end the test season").
- **App changes UI v1 needs** (look and motion approved 12 Dec; list by Claude, 13 Dec, not built yet). Plain screens first, the style applied after, as the README says; the log-in and install screens are being built plain in the "smooth the iPhone install" work, with one CSS class per element so this drops in.
  1. **Font:** self-host Bricolage Grotesque (woff2 for weights 500, 600, 700, 800) in the app and add it to the offline cache, so it works without signal. Today the app uses the system font.
  2. **Tokens in `src/styles.css`:** `--ink #141414` (was `#1a1714`), `--ink-soft #6E675E`, `--muted #A39B90` (same), `--marker #FFD43B`, `--marker-wash #FFF3C4`, `--amber #F2A516` (was `#f2a900`, now only for small dots), `--paper #FFFFFF`, `--error #D6452B` (was `#c0392b`); line weights 3 / 2.5 / 2 / 1.6 / 1.2; spacing 4 to 40, screen padding 28 as now.
  3. **Text styles:** Total ExtraBold (sized by digit count as now), Title ExtraBold 34, Heading Bold 22, Button Bold 18, Body Medium 17, Label SemiBold 15, Small Medium 13; numbers tabular.
  4. **One small `InkBox` component** drawing the wobbly hand-drawn outline as SVG behind any button, field, menu card or recap card (CSS borders can't wobble), with an optional off-register marker fill. Buttons: primary (marker), secondary (white + hatch ticks), quiet link (scribbled underline). Fields: empty, typing (marker line), filled from link (wash + tick), error (red outline).
  5. **Ink icons:** the 👤 icon (circle, head, shoulders) with the amber recap dot; the countdown's amber dot with an ink ring. Replaces the emoji.
  6. **Counter:** marker swash behind the total, "Today" with a scribbled underline, counts in ExtraBold. Ended season: "coming soon" as a faint dashed box, the recap button as a primary button, the pending warm picture left out until decided.
  7. **Motion** (README "Look & feel", 8 items): press on every control (sink 2 px, marker under the line, 80 ms, cancel on slide-off); total bump with a swash jiggle; Today rows slide and re-rank (FLIP); menu drops from 👤 with a white wash behind (no blur); **recap swipe** (pointer drag with snap, on top of the existing taps); field focus line and refused-name shake; crossfade between screens; the recap dot pops in once. Reduced motion: fades only. Web Animations API like the bottle, no library.
  8. ~~**Screens still to style in Figma first:** joining and install, recap and My seasons, admin.~~ All styled 13 Dec (below).
- **Every screen styled (13 Dec, Claude; waiting for Billis's review).** Billis (13 Dec): *"perhaps i can approve the figma design first in case it needs changes before it goes in?"* So **nothing of UI v1 goes into the app until he has approved the whole Figma design**; the list above waits for that.
  - **Motion flows** (prototypes, page "UI v1 · style & screens"): Motion 1 total bump and Today re-rank, Motion 2 menu drop, Motion 3 recap dot, **Motion 4 recap swipe** (tap the right or left half, or drag anywhere for the next card; ✕ and Done go back to the ended season R8a).
  - **Joining and install:** 1e, 1e2, 1h, 1f, 1b, 1c, 1d, 2 Starts in. Install steps are numbered marker badges with a small ink key for each browser button; 1d gets an ink bell with the marker off the line; Starts in shows joined friends as ink circles on marker, a missing one as a faint dashed circle.
  - **Recap 3.1 to 3.8:** an ink progress line of 8 segments at the top (done ones heavier), "2026 recap" and an ink ✕. The big numbers sit on one marker swash; "Your stats" and "Around the clock" are four ink boxes each (the first on the marker); beer twin is two overlapping ink circles (you on the marker); the group's biggest day has beers per hour as ink bars (busiest hour on the marker) on the ground line; the leaderboard puts #1 on a marker band; the summary is one ink card on marker wash (softer than full marker, so it doesn't compete with the Done button).
  - **My seasons 3g and 3h:** the live season row on the marker with an ink dot, ended seasons as plain ink rows with a chevron; empty state is an ink "1 Jan" calendar leaf.
  - **Admin 4a to 4f:** a small marker "ADMIN" tag next to the title; seasons as ink boxes, the one waiting for Reveal on the marker with the primary button under it; the invite link in an ink box with a secondary Copy button; who has joined as ink initial circles; Reveal confirm with ink dashes as bullets and a faded "Reveal now" until the name matches; the stopped Reveal shows its red line on white (not on the marker, for contrast); the push steps as numbered marker badges like the install screens.
  - **Claude's calls in these screens (easy to change):** the ink bell, the app-icon stand-in on install step 4 (until the icon is designed), the avatar circles, the calendar leaf, the "swipe or tap right: next · tap left: back" hint on every recap card, "beers. all of us." kept on Starts in as in its wireframe.

### UI v1 approved; Triantafyllos builds it on `main` (Billis, 18 Dec 2026)
- **Billis approved the whole Figma design** (page "UI v1 · style & screens"). Triantafyllos implements it in code with his own Claude; no Claude thread from the project builds the UI. The guide for that is [`UI-V1-HANDOFF.md`](UI-V1-HANDOFF.md). Figma and the app stay aligned (Billis, 6 and 13 Dec): anything that can't be built as drawn goes back to Billis first, then Figma is updated too.
- **Order (Billis, 18 Dec, on where the work lands):** "The docs get into main. Two groups is purely only for the new approach that will be implemented afterwards… what has to be done now, then the recap, then we see how all this looks, and then we deploy the two groups." So: new design on `main`, then the test recap, then a look at the result, then the two-groups build. The log-in and Install frames (1a with the code field, 1c, 1e, 1e2, 1h, 1f) are approved but wait for that build; the 13 Dec note that they must come before the test season ends is replaced.
- **For later, not important now (Billis, 18 Dec):** consider moving **Today** away from the top right corner. Not decided, nothing to change: run with the approved design (Today on the right of the number, tops aligned, 3 Dec) first. Ideas for where it could go belong here, marked as suggestions waiting for review.
- **Not covered by a frame:** how the plain Join screen on `main` looks without the invite-code field, and the one-line message screens. The handoff says to take 1a and 1b's look and show Billis a screenshot before deploying.

### UI v1 built into the app (21 Dec 2026, Triantafyllos asked Claude to build it; not deployed)
Triantafyllos asked a project Claude thread to build the approved Figma design and motion into the app (this replaces the 18 Dec note that no cloud thread builds it). Built on branch `claude/project-thread-wq1ebt`; Triantafyllos ran it locally ("it works perfect") and had it pushed to `main` the same day (not deployed). Every screen on `main` follows its frame; behaviour, data, rules and the bottle are untouched.
- **How the drawings are made:** Figma draws each outline at one fixed size, so the app generates the same construction in code at any size (`src/components/ink/`: `InkBox` for buttons, fields, cards and the menu; wobbly ink circles; the marker printed 5 px off the line). Fixed drawings (bell, calendar, chevrons, countdown dot, Today scribble, quiet underline) are the Figma SVGs, in `src/assets/ui/`. The font is self-hosted and in the offline cache.
- **Motion:** M0 press on every control (CSS), M1 total bump + swash jiggle + Today FLIP, M2 menu drop with white wash, M3 dot pop, M4 recap drag with snap and paper slide-in (taps and arrows still work), M5 field marker line and shake, M6 crossfade. Reduced motion: fades only.
- **Differences from Figma, waiting for Billis's look (suggestions, nothing decided):**
  - Starts in…: shows "Who's in · N" without "of 6" and without the dashed "?" circle, because the app doesn't know the group's size. The old line "The counter opens by itself at midnight." is gone (not in the frame).
  - My seasons: the state word follows 3g ("live" instead of "now"); with no ended season it shows 3h (calendar, "No recaps yet.") instead of a one-row list.
  - Recap summary: title "Your 2026" and the "Happy New Beer" footer as in 3.8, but the lines keep the app's wording ("#4 of 6", "Your beer twin: Kostas" without the days).
  - Admin: season names stay the app's ("2026 · test season", not "Test season"); 4f's push steps were corrected on 22 Dec (six steps, see "Admin: the push steps" at the end). The invite link card is left out (two-groups build).
  - Join: the help line under Join is replaced by the red error line when a name is refused (as 1b).
  - **Fixed 22 Dec (Billis's screenshot):** on Starts in… the marker swash covered the caption "beers. all of us." (only "…s." showed), because the number's line was trimmed to the digit's height while its box kept the full line height, so the swash (anchored to that box) landed below it. Now the number keeps its full box and the swash sits inside it (bottom 0.12em), as in frames 2 and 2 with the recap dot (191:819, 210:747: box y126 to 268, swash y210 to 250, caption 6 px under the box). Checked against both frames at 390×844 and 320×568.
- **Not checked yet:** real phones (iPhone and Android), and Billis's look at Join and the message screens (handoff: screenshot before deploying).

## Next on the counter screen: Today (27 Nov 2026)
**Today** (who has drunk beers today and how many each, resets at midnight Athens time) is now part of v1; see README "Today". Before picking the + button, design **where Today sits on the counter screen** without making it feel busy. **Decided 3 Dec 2026: on the right of the number (2a)**, see "Review round 1" above. Then pick the button with Today in place.
- **Billis's first idea (28 Nov 2026, to try in the wireframes, not decided):** Today in the **same row as the big number, on its right**, so the bottom half holds only the + button. (Seen in the plain build: Today under the + button feels like an afterthought.)

## Reveal ends the season itself (Billis, 22 Dec 2026)
- **Ask (Billis):** "well i wanted a button that when ending the season generates the recap, im ok with sending the notif on my own". Then, on whether to build it before the test Reveal: "ok yes i want to test it for this reveal so put it". So the test Reveal is also the first real use of it.
- **Decided:** Reveal is pressable at any time once a season has started. On a running season it ends the season at that moment and saves the recap in one go; the push stays a manual step in the Firebase console. This replaces the 22 Dec plan of editing `endsAt` in the console first.
- **Admin screen:** the season card of a running season gets a **secondary** "Reveal test season" button (the primary marker button stays for a season that has ended and waits for Reveal, since only that one is "waiting"). A coming season has no button. The confirm screen (4d) for a running season adds two lines: "2026 · test season ends right now, not on its end date." and "Everyone sees "Starts in…" until 2027 begins on 1 Jan." Typed-name confirmation unchanged.
- **Figma (page "UI v1 · style & screens", under the admin row):** `4c-2 · Admin home (a season is running)` (212:814: the season card without the marker, "Running · … · 11 days left", the Reveal button as the secondary kind) and `4d-2 · Reveal: confirm (a season is running)` (212:884: the two extra lines). The existing 4c, 4d and the rest are unchanged.
- Claude's calls (easy to change): secondary rather than primary button for a running season; the two extra lines on the confirm screen.

## 👤 menu on Starts in… (Billis, 22 Dec 2026)
- **Ask:** "why is there no profile in that screen?" Starts in… (frame 2) had no 👤. Billis, on the idea of showing it only briefly: it's shown for any length of time before the season starts, "weeks or months", and it is a screen like the others. So the menu belongs on it.
- **Why it matters now:** Billis ends the test season by hand soon (console edit of `phone-tests` `endsAt`, then Reveal), so everyone sits on Starts in… until 1 Jan. The test recap (My seasons) and Reveal (Admin) both live behind the 👤 menu.
- **Decided:** the same 👤 menu, same placement as on the counter (top right, on the countdown's line), same items (My seasons; Admin on Billis's phones), same dot when a revealed recap is unopened. Built from one shared component, `ProfileMenu`.
- **A dead end this exposed, decided by Billis on a card (22 Dec):** with no live season, My seasons had nothing to switch back to, so someone who opened the ended test season couldn't return to Starts in… (a back link on the ended season is ruled out by the 3 Dec decision). **Chosen: a coming-season row** as the first row of My seasons ("2027", underneath "starts in 21 days"; before 22 Dec it read "2027 · starts in 21 days" / "Not started yet"), shown only while no season is running and an ended season exists. Picking it shows Starts in… again, like picking any season swaps the screen. Rejected: leaving it (reopen the app to return), and a "‹ Starts in" link on the ended season.
- **Figma:** `2 · Starts in…` (191:819) has the icon at the counter's spot; `2 · Starts in… (a recap is waiting)` (210:747) shows the dot; `3i · My seasons (while waiting for the next season)` (211:752) shows the coming row on the marker above the ended test season.
- **Audit: which screens have the 👤 menu today** (input for a later consistency pass; nothing here is decided):

| Screen | 👤 menu | What it has instead |
|---|---|---|
| Join / log-in (not a member yet) | no | nobody to show a menu for |
| Loading, "Open the invite link" message screens | no | nothing to do there |
| Allow notifications (1d, once after joining) | no | its own Allow / Not now |
| Starts in… | **yes (since 22 Dec)** | |
| Counter, live season | yes | |
| Counter, ended season (R7, R8a) | yes | |
| My seasons (3g, 3h, 3i) | no | "‹ Back" |
| Recap (3.1 to 3.8) | no | ✕ close and Done (full-screen story) |
| Admin (4a to 4f) | no | "‹ Back" |
| Install and log-in screens (two-groups build, not on `main`) | no | before joining |

- **For later, not now (Billis, 22 Dec):** "shouldn't there be a standard for the icon that is accessible from all screens like it exists above them? or are there some screens that it shouldn't be? anyway for now i think just filling the gaps is enough but it should have a proper professional UI approach later." So: only the gap is filled now. A consistent rule for the 👤 across every screen (and which screens should deliberately not have it, e.g. the full-screen recap, the pre-join screens) is a later UI pass, to be drawn in Figma first. Suggestion, not decided: the audit above, where the screens without a 👤 all have their own way out (Back, ✕).

## Admin: Reveal inside the season's box (Billis, 22 Dec 2026)
- **Ask:** "i think it should be inside the season's box not under it", then "fix the other things i mentioned with it since it is a quick fix". The Reveal button (and "Finish Reveal" after a stopped Reveal, the same case) sat under the season's box; it now sits **inside** it, under the name and the status line.
- **Decided on a card (Billis, 22 Dec): light box, yellow button.** A yellow Reveal button on the full-yellow box (the 3 Dec "waiting for Reveal" look) would disappear, so the waiting season's box turns **marker wash** (the light yellow) and the button keeps the marker fill. Rejected: keeping the yellow box with a white button.
- **Figma (22 Dec):** 4c (196:736) and 4e (196:829) redrawn: the box is taller, the wash fill (4c), the button inside it, everything below moved up. The two buttons were detached from the `Beer / Button` component to fit the box width (instances can't move their inner parts); they look the same.

## Admin: the push steps (22 Dec 2026)
- **Why:** the first real push was sent on 22 Dec and the old 4f steps were wrong: they put the sentence in the notification's title. Billis asked Claude to open the Firebase console and find the correct steps; the route below was checked in his console (project `happynewbeeer`).
- **The steps (4f, and `PushSteps` in `AdminScreen.tsx`), following the console's own campaign wizard:** 1 Messaging (left sidebar) → Campaigns → New campaign → Notifications. 2 Notification: title "Happy New Beer", text "Your recap is ready 🍺", Next. 3 Target: stay on the User segment tab, App row "Happy New Beer web", Next. 4 Scheduling: Now, Next. 5 Additional options → Custom data: key `recap`, value the season id (it makes the tap open the recap; kept). 6 Review and publish. Delivery can take a few minutes: the first real push arrived a few minutes late.
- **Copy buttons:** "Copy notification text" (the Notification text field) and a new "Copy season id" (the custom data value).
- **Left out:** "Send test message", because it needs a device token the app doesn't show. The Review dialog's labels weren't verified.
- **Figma:** 4f (196:851) redrawn with six steps and the two copy buttons (the frame is taller). The push mechanism itself (FCM, sent by hand from the console) is unchanged.

## The pop says "γεια μας!" one tap in three (Billis, 22 Dec 2026)
- **Ask (Billis, 22 Dec):** "i want it randomly in 1/3 chance to say 'γεια μας!' instead of +1 just for fun." Later: "fix the other things i mentioned with it since it is a quick fix."
- **Decided by Billis:** the 1 in 3 chance and the words. **Claude's calls, not asked, easy to change (waiting for Billis's look):**
  - The chance is rolled on every tap, on release, independently (so two in a row is possible). `GREEK_POP_CHANCE` in `BeerButton.tsx`.
  - Display only. The beer counts as one, the cling, the vibration, the bottle's motion and the pop's timing and rise are exactly those of the "+1" (same states, same 700 ms fade with reduced motion).
  - **Hand-lettered ink, not a font:** Bricolage Grotesque (self-hosted, Latin only) has no Greek letters, and a system fallback font would break the ink style. The letters are drawn as round-capped ink strokes like the "+1" (weight 4), on the same marker blob stretched to 213 × 64 (the "+1" is 80 × 46), with the three little burst ticks at the corners. Same centre as the "+1".
  - Not read out by screen readers (the whole bottle drawing is hidden from them; the button says "Add a beer").
- **Figma:** component `Beer pop / Ink · γεια μας!` (214:22), next to `Beer pop / Ink` (73:9) on the page "Counter – v12 ink shapes". The letterforms are a first draft; if Billis wants them redrawn, change the component and the paths in `BeerPopGreek` together.
- **Billis redrew the final ς in Figma (22 Dec) and the app now matches.** Claude read every stroke of 214:22 back from Figma and compared it with the app: all 14 letter strokes, the blob and the three ticks were identical except the tail of the final ς, which now curls to the left (the app had it curling right). The app uses Figma's paths. From here the Figma component is the source for the lettering.
- **Not built:** a different sound for it, or other phrases. Ideas only.


## Figma brought in line with the app (22 Dec 2026, audit by a project Claude thread)
- **Why:** Billis (22 Dec): many UI screens were no longer accurate after the day's changes, and Figma and the app must stay aligned so either can be used for testing (6 and 13 Dec). Every frame of the page "UI v1 · style & screens" was compared with the app on `main` (1f613f2), reading the live file's text and layout. Most frames already matched.
- **Changed in Figma, to follow the app as built** (the app's wording is the source here, because it is deployed; these were the "differences waiting for Billis's look" listed under "UI v1 built into the app"):
  - **2 · Starts in…** (191:819) and **2 · Starts in… (a recap is waiting)** (210:747): "Who's in · 5" without "of 6", and the dashed "?" circle is gone (the app doesn't know the group's size).
  - **3.8 · Recap 8/8: summary** (194:818): "Your biggest day", "642 beers · #2 of 6", "Your beer twin: Nikos" (no days).
  - **Admin 4c, 4c-2, 4e, 4f** (196:736, 212:814, 196:829, 196:851): the season is "2026 · test season", as in the app.
  - **4d and 4d-2** (196:800, 212:884): "REVEAL 2026 · TEST SEASON", "No more taps count for 2026 · test season, …" and "2026 · test season ends right now, not on its end date." The order of the bullets in 4d-2 already matched the app.
  - **1b · Log in: name refused** (191:760): the red line is the app's "Use Latin letters only (a–z), no numbers or symbols."
- **Invite link card:** 4c and 4c-2 no longer show it, because it isn't on `main`'s Admin screen. The earlier versions are kept as **4c-g** and **4c-2-g** (to the right of 4d-2, with a note) for the two-groups build.
- **Checked and unchanged:** R1 to R9, 2e, the motion flows, 1d, 3.1 to 3.7, 3g (already "live"), 3h, 3i, 4a, 4b. R8a keeps its dashed "warm picture" box on purpose (pending, left out of the app). The install and log-in frames 1a, 1c, 1e, 1e2, 1h, 1f belong to the two-groups build and were not touched.
- **New frames, drawn after Billis said yes (22 Dec), all on the UI v1 page and matching the app on `main`:**
  - **R10 · Tap pop: γεια μας!** (223:899, counter row, after R8a): the counter at the moment of a tap (285, Billis now 2) with the bottle in its Spill state and the Greek pop (`Beer pop / Ink · γεια μας!`, 214:22, Billis's vector, untouched) at the same centre as the "+1". The bottle copy is detached from its component set, because an instance can't move or resize a nested pop; if the bottle changes, redo this frame.
  - **1a-main · Join (today's app)** (223:1040): the look of 1a without the invite-code field, positions measured from the running app. **Message · Open the invite link** (223:1061) and **Message · Loading…** (223:1082): the one-line screens (title and text, centred), which had no frame. These close the handoff's open point about how the plain Join and message screens look; Billis hasn't commented on them yet.
  - **3j · My seasons (the test recap is ready)** (223:1106): the season row after Reveal says "recap ready", while Starts in… is the live screen.
- **Found while measuring the running app (22 Dec), fixed the same day:** in My seasons the row name had 272 px of room at 390 px (202 px at 320 px). "2026 · test season · recap ready" wrapped to two lines (drawn so in 3j) and "2026 · test season · ended" wrapped in Chromium although 3g and 3i drew it on one line. See "My seasons row labels" below.
- **Still not drawn:** the Starts in… variant "No season yet" ("The admin hasn't scheduled the next season.").

## My seasons row labels (22 Dec 2026, Billis said yes to shorter labels)
- **Problem:** the row name had about 272 px at 390 px wide and only **202 px at 320 px** (22 px bold type; the row's padding, chevron and gap take the rest). "2026 · test season · recap ready" is 340 px, "… · ended" 278 px, "2027 · starts in 21 days" 240 px: all wrapped on a 320 px phone, and the first two on a 390 px phone.
- **Options put to Billis on a card (22 Dec):**
  1. **Name on top, status underneath** (recommended, **chosen**, built). Top line: the season's name only ("2026 · test season" is 195 px, "2027" 52 px). Underneath, small: "recap ready · 214 beers", "ended · 214 beers", "live · 1,284 beers so far", and for the coming row "starts in 21 days". The longest second line is 141 px of 202. "showing now" is gone (the yellow marker already shows it, and the row keeps `aria-current`), and so is "Not started yet" ("starts in" says it). The live dot moves from the name to the front of the second line (9 px), because "2026 · test season" plus the old 12 px dot is 217 px and would wrap at 320 px while the test season is still running.
  2. **Drop "test season", keep the rest:** "2026 · recap ready" (200 px), "2026 · ended", "2027 · live", "2027 · in 21 days", second line unchanged. Fits 320 px by 2 px only, and the rows would stop saying "test". Rejected.
- **Status: Billis picked option 1 on the card (22 Dec 2026). Built in the app and drawn in Figma.** Option 2 is rejected.
- **Why a status word beside the name can't work:** the longest state word, "recap ready", is 129 px wide, so even "Test season" (127 px) plus it overflows 202 px.
- **Figma:** 3g (195:701), 3i (211:752) and 3j (223:1106) follow option 1. In 3j the old taller Row 2026 (110 px, for the wrapped name) was replaced by a copy of the 96 px row from 3i. 3h (empty state) has no rows and is unchanged. The app and Figma match at 390 px; the app was also checked at 320 px.
- **App:** `src/screens/MySeasonsScreen.tsx` and `.season-row__name` / `.season-row__status` in `src/styles.css` (both lines `white-space: nowrap`).

### Log-in page on `main` (22 Dec 2026, Billis)
Billis wanted only the log-in part of the 13 Dec `two-groups` work on the running test season, "so he can log in properly and test the season" (the iPhone friend who got logged out needed the invite link again). Chosen on a card: the log-in page plus the iPhone icon fix, **not** the Install screens (1e, 1e2, 1h, 1f stay with the two-groups build).
- **What the log-in is:** the invite code plus a name. There is no separate password: the invite code is the group's shared secret, and the rules already check it when the device document is created. So **no rules or data change**: people, devices and the `invites` collection stay as they are. Logging in again with the same name on a new phone creates a new device document for the same person, as joining always did.
- **`src/lib/invite.ts` and `src/lib/install.ts` (isApple only), `src/appleManifest.ts` and the `vite.config.ts` manifest split are the 13 Dec `two-groups` files, unchanged**, so the later merge sees identical content. The screen is the same logic restyled in the ink look: 1a (Figma 177:411) shows the code as a light yellow box, "✓ Filled from your link"; 1c (191:780) is an empty ink field, "Paste the invite link or code". Checked against the Figma screenshots at 390×844.
- **Differences from the branch's Join screen, on purpose:** (1) any refusal by the rules (`permission-denied`) turns the code field editable again, not only the branch's own "Not a valid invite code." message, because on `main` the rules refuse a wrong code and a reserved name the same way and a remembered code may be out of date; (2) the failure line for other errors says "Couldn't join. Check the signal, or try another name."; (3) an empty code or an empty name shakes its own field.
- **Remembered code:** opening any invite link saves its code on the phone (`localStorage`); the log-in page fills it from there at the plain address. On Android and laptops the installed app shares that storage, so it opens on 1a. On an iPhone the installed app has its own storage, so only an icon added from the invite link (Apple-only manifest without `start_url`, agreed 13 Dec) keeps the code; other iPhone icons show 1c and the code is pasted once. Icons already on home screens keep their old manifest, so those phones paste the code once.
- **Known gap:** the page is vertically a little higher than the frames (the UI v1 Join screen keeps its bottom padding; with the extra field the block is taller). Not changed; Billis to look.
- Checked: unit tests, lint, build (both manifests generated, the link swap selector matches `index.html`), and in a browser with fake data at 390×844: 1a from a link, the remembered code at the plain address, 1c, empty code and name, a wrong code (pasted as a link), a right one. Not checked: real phones, the Apple manifest on an actual iPhone (needs a deploy), the live rules with the page (no rules change).

## One Install screen for every iPhone browser (Triantafyllos, 24 Dec 2026)

Triantafyllos opened the invite link on a real iPhone: "the left one [1e] does not work in safari iphone like that, it works like in the right side chrome or edge. I want in iphone to have the same popup for all browsers (chrome, edge, safari..) like the one on the right the 1e2." So iPhone/iPad Safari, Chrome and Edge now get **1e2** (Share in the address bar → Add to Home Screen, then Add → open it). **1e (Safari via •••) is retired**: its four steps described a Safari layout the phone doesn't show. Firefox keeps 1f "open in Safari" (Triantafyllos, asked the same evening: "keep it as it was"). In-app browsers (WhatsApp, Instagram, …) and bare web views still get 1f. Code: `src/lib/install.ts` (`'ios'` replaces `'ios-safari'` and `'ios-chrome-edge'`). Figma: 1e should move to the Archive section with "retired 24 Dec: every iPhone browser gets 1e2" (not done yet).
- **Ink keys added (24 Dec 2026, Triantafyllos asked "why there are no illustrations next to the text just like in the figma?"):** the 23 Dec build left out 1e2's small ink key on each step (Share 191:709, Add 191:716, the app-icon stand-in 191:723). Now drawn from the Figma SVGs (`src/assets/ui/key-*.svg`) on the right of each step. Also matched to the frame: the title block sits mid-screen instead of at the top, and the lead line is soft ink (applies to every Install screen).

## Send a message to your group (26 Dec 2026)

**Billis's ask (voice call), their words:** "I want to have a text field in my admin side in a sub screen. I don't care. It doesn't have to be in the main admin screen. That I can go and type stuff and click, and it fires, and it goes to my group's people only." It should be free. The worry behind it: people will drink and forget to add beers once the season starts.

**Today:** Admin has "Message your group" (23 Dec), which only copies the text and each phone's push address for the Firebase console's test message, one phone at a time. Nothing is sent from the app.

**Approved by Billis (26 Dec, "Yes to all three."):** the screens 4g to 4j with a free Cloudflare Worker, the same screen for Triantafyllos's group, and the new wording on 1d. On the roles, their words: "don't treat Triadaphylos' group as different from mine. Just separate it from mine... the features that are like for admin, yes, he's also an admin. There is no separation to the roles." (voice call).

**The proposal that was approved:**
- **Sender (recommended): a free Cloudflare Worker.** The app calls it with the admin's signed-in Firebase login. The Worker reads the group and its members with that same login, so the existing security rules decide who is the admin, then sends to those phones through FCM. Its key can only send messages (role "Firebase Cloud Messaging API Admin"), lives as a Cloudflare secret, and is never in the app or the repo. Free limits checked 26 Dec: 100,000 requests a day, 10 ms CPU each, 50 outgoing requests per call. Needs one new account (Cloudflare), so README "only a Google account is needed" would change. Not tried yet: whether signing fits the 10 ms.
- **Alternative: a Google Apps Script web app** under Billis's Google account. No new account and no key file, but the setup is fiddlier (linking it to the Firebase project, browser cross-origin quirks). Not verified in practice.
- **Ruled out: a Firebase Cloud Function.** Deploying one needs the Blaze plan with a payment card (README "Reveal & notification").
- **Wireframes (layout only):** Figma "Wireframes – v1 (layout only)", section 4 Admin: **4g** Admin home with one "Message your group" button (replaces the fields and copy-address buttons), **4h** write (one field, title always "Happy New Beer", 140 characters, who won't get it), **4i** confirm with a preview (a push can't be taken back), **4j** sent (how many it reached, who it missed).
- **Claude's defaults, easy to change:** the sender's own phone gets it too; show it even when the app is open (today a push arriving then shows nothing).

**Answered 26 Dec:** both questions that were open (Triantafyllos gets the screen; the 1d line becomes "The recap on 1 January, and now and then a message from your group's admin.").

**Built and deployed (26 Dec; a real send not yet tested):** `src/screens/GroupMessageScreen.tsx`, `worker/sender.ts`, the push handler in `src/sw.ts`, new wording on 1d. Small calls made while building, on top of the wireframes:
- A third error, "Lost the connection while sending. Check your phone before trying again.", for when the answer never comes back: "Nothing went out" could be false then, and sending again would double the message.
- Send is off while nobody in the group has notifications on.
- "yours included" only shows when the admin's own phone has notifications on.
- "Not reached" says "(didn't go through)" for a phone that has notifications on but couldn't be reached.

## Wireframes, UI v1 and the app brought in line (26 Dec 2026, Billis's ask)
- **Why:** Billis (26 Dec, voice): the wireframes, the UI screens and the app must show the same things, so nothing gets made in one place and left out of the others. A project Claude thread compared frame names and notes on both Figma pages with `main` (724fd41); Billis said yes to fixing the gaps.
- **Drawn on the UI v1 page (new row at the bottom of the section):** **4h** Message your group: write (`244:839`), **4i** Send: confirm (`244:878`), **4j** Sent (`244:917`), styled from the 4d/4c pieces (ink field, primary and secondary buttons). 4h's field is a detached copy of `Beer / Field` with a plain ink rectangle, because the field's ink outline vector wouldn't stretch taller.
- **Updated:** Admin home is now **4c** (`220:778`) and **4c-2** (`220:834`), the former "-g" frames: they carry the Invite link card and a **Message** card (label, one line, "Message your group" button), as the app does. The wireframe's 4g is this frame.
- **Archived** (UI page, section "Archive · replaced or retired (26 Dec 2026)", each name says why): the old 4c and 4c-2 without invite link or message, **1a-main** (the app asks for the invite code now), **Message · Open the invite link** (the app no longer shows it), **1e** (retired 24 Dec). On the wireframe page 1e moved to its Archive section.
- **1d wording** on both pages: "The recap on 1 January, and now and then a message from your group's admin."
- **Still different on purpose / still open:** Starts in… variant "No season yet" is built but not drawn; R8a's dashed warm-picture box and the "Press the beer" hint are in Figma and not in the app. 4h to 4j use sample names and counts (KARTHSH GANG, 5 of 6); not checked pixel for pixel against the running screen.
- **Rule going forward:** a feature isn't done until it exists as a wireframe, a styled frame and in the app (or this section says why not).

## Today behind a ranking button (Billis, 26 Dec 2026; live since 27 Dec 2026, not tried on a real phone)
- **Why:** next to the number the Today list feels cluttered, but it should stay reachable from the counter. (Voice calls; speech recognition may have changed single words.)
- **Sketches:** Figma page "Sketches · Today list placement" (`245:1166`), layout only, counter frames without the list. Each shows in grey how far the tap animation reaches.
- **Billis's direction:** a **ranking button** (podium symbol) **beside the number** (frame A), with **no count** on it: "it doesn't give away the number of the day". Tapping it shows the ranking, titled "Today", with the people. "Let's go with that for now."
- **Rejected:** C, a "Today" chip in the top bar ("it doesn't make sense at all"; it isn't part of the number, and it's unclear where the list would open).
- **Also tried, not chosen:** a "Today 6" chip with the day's total, under the number (it felt asymmetrical; since replaced on the page) or beside it. Claude's other ideas, neither picked: a handle at the bottom edge sliding up a sheet, and tapping the big number itself (rejected: nothing links that number to today's ranking).
- **Room:** between the number and the tap animation there are about 220 px at 390 × 844 and about 70 px on an iPhone SE (worked out from the layout code, not tried on a phone).
- **Open state (second frame, Billis asked):** the list drops down from the button, titled "Today"; drawn with all 6 people it still ends above the tap animation. The drop-down is Claude's drawing of Billis's earlier words ("it drops down the list"); not reviewed yet.
- **Button spot, under discussion:** Billis: "I don't like very much the location of the ranking symbol." Claude's suggestion, not reviewed: line its right edge up with the profile icon.
- **Right side (same day):** Billis leans to the button "anchored on the right side". Drawn in a column under the profile icon, same size (Claude's call), as wireframes and in the UI style (ink circle, podium; the open list as an ink card with the profile menu's white wash).
- **Open list feels cluttered:** Billis asked whether the pop-up is "too cluttered between the number and the space that the button is using". Claude agrees and suggests a sheet sliding up over a dimmed screen instead; not drawn, waiting for Billis.
- **Billis's drawer idea (drawn next, wireframe and UI style):** the list is "a drawer coming from the top down, like from the number", with no arrow, "closing up again when it's done". Drawn full width under the number with all 6 people; it ends above the tap animation at 390 × 844 and would cover part of the bottle on an SE. Claude's view: better than the pop-up; suggested closing (not reviewed): a second tap on the button or a tap anywhere else. The bottom-sheet idea was not drawn.
- **Greyed bottom (Billis):** "What if it would gray out the bottom part?... only the bottom part, not the whole screen." Drawn as a second drawer version: everything below the drawer is faded (the profile menu's white wash in the UI style), number and top clear. Claude's suggestion, not reviewed: prefer this one, and a tap on the faded area closes the drawer without counting a beer.
- **Ranking button without its border (Billis):** with a black outline it read as "another button, like the profile button", so he asked to see "how it sits with just the yellowish background". Done on the four UI versions (marker wash circle, ink podium). Open and closed now look the same; Claude suggests a stronger yellow while open (not reviewed).
- **Parked:** "I don't like the big line that separates where the list ends. Maybe we could do something else there." Not now.
- **Stronger yellow while open:** the open-state button now uses the full marker yellow, closed stays pale (Claude's suggestion; Billis answered "okay").
- **End of the list (Billis: "work also on the line now"):** three options drawn, waiting for his pick: (1) no line, a real grey below; (2) a short drawer handle; (3) a thin grey beer foam edge.
- **Verdict on the three endings (Billis):** line 1 is bad; line 2 (handle) "could go somewhere a bit more specific"; line 3 (foam edge) is "a bit too much". No ending chosen.
- **The line as part of the screen (Billis's idea, voice call, not drawn):** the line could already rest under the number and the ranking button, then slide down to reveal the list, like a drawer. Only the ranking button triggers it; the line is not clickable. Offered and waiting for his answer: a short handle right under the ranking button, drawn closed and open. Other shapes mentioned by Claude, not reviewed: a wavy liquid line, a row of bubbles, a soft fade, a bottle-cap crimp.
- **Handle under the button (Billis: "yes, show me how this will look"):** drawn closed (a short handle resting right under the ranking button) and open (the same handle at the bottom of the drawer, same column, replacing the line under the list), wireframe and UI. The narrower width, to match the button, is Claude's call; not reviewed yet.
- **Sketch page tidied (Billis: too many screens; archive what we're not going with):** only closed and open stay. Archived to the right, each labelled with why: the drop-down, the drawer with nothing greyed, and the endings with no line, a centred handle and a foam edge. Keeping the drawer with the greyed bottom as the current direction is Claude's reading of that.
- **Handle rejected (Billis):** "too small... it doesn't mean anything. It's just a random line." He wants "more character... something beer related", under the whole row and not only the button, "dashed or not very heavy... not like a just straight line".
- **Three edges drawn under the whole row (waiting for his pick):** rising bubbles; a dashed line with one drip hanging under the ranking button (Claude's pick: it points to where the list comes from); tally marks like on a beer mat (decoration only, or it would read as a count). Small strips of the closed state; closed and open get the chosen one.
- **The three edges: "a bit too much" (Billis).** All archived, with the small handle.
- **The beer pool (Billis's idea, drawn closed and open, not reviewed yet):** "when you drop beer and it falls on a flat surface, it pools a bit... these wavy pool... when you click the button, it goes down. Not much animation, just moving the whole beer pool." A flat wavy pool in pale yellow with a light grey outline rests under the whole row; on a tap of the ranking button the same shape slides down, and the list shows above it. Shape and colour are Claude's.
- **Only the puddle's bottom edge (Billis):** "it doesn't need any color, so you can just keep the line... don't make it a full puddle... just the bottom side... from edge to edge", as if everything above were the puddle, sliding down on the click. Drawn closed and open as one grey wavy line; the filled yellow puddle is archived. The wave's shape is Claude's; not reviewed yet.
- **Fizz (Billis):** the edge "looks okay"; he asked for "one or two smaller circles" under it so it looks fizzier ("add it... worst case, I will tell you to go back"). Two tiny bubbles added, closed and open; the version without them is kept in the archive.
- **Bubble position (Billis):** he likes the bubbles, but not under the two low points: moved left into the inward curve beside each one ("a bit inside the line"). Not checked by him yet.
- **Right bubble (Billis, same call):** the new positions were "exactly what I meant"; then the right bubble moved a bit further right and lower, between the two curves. Wave and left bubble unchanged. Not checked by him yet.
- **Interaction rule (Billis):** "going from state closed to open will have this small animation of going down": the puddle edge slides down when the ranking button is tapped. If built, it follows the existing motion rules (under about 300 ms, a fade with reduced motion). How it closes is not settled beyond his earlier "closing up again when it's done".
- **Button height (Billis):** next to the big number it looked "a bit just thrown there. Not structured". Its bottom now lines up with the bottom of the digits (the number's baseline), still on the right; he said yes to that proposal. Drawn on all four screens, not checked by him yet.
- **Liked, and off to Triantafyllos (Billis):** "I like the new solution for the today's list. I think it's a good direction", but before it replaces the current one in the app he wants Triantafyllos's opinion. The two UI screens on the sketch page are linked as a clickable Figma prototype (ranking button opens, the same button closes, 0.28 s ease-out): https://www.figma.com/proto/NAijoLEYKs1I2LcChjM8Pg?node-id=252-891&page-id=245%3A1166&starting-point-node-id=252%3A891&scaling=scale-down&hide-ui=1 . The list closes with the same button or by a tap on the greyed area.
- **Interaction rule, the greyed area (Billis):** he noticed that in the prototype a tap under the puddle reached the bottle behind: "even though it's grayed out, it's actually working". While the list is open, a tap on the greyed area closes it, slides the edge back up and **counts no beer**; the + must not receive that tap. Fixed in the prototype; must hold in the real build.
- ~~**Next:** when Billis is done, the frames move from the sketch page to the wireframe page and the UI page.~~ Done 27 Dec ("Figma" below).
- ~~**Not decided:** the button's final spot and how the list opens. README "Today" stays as it is until this is final.~~ Settled by building it as drawn (next point).
- **Build it (Billis, 27 Dec 2026):** "make the new today feature". Built from frames `252:891` (closed) and `254:217` (open). Whether Triantafyllos gave their view first isn't recorded. Data and rules are untouched: the day's record is read as before. Code: `src/components/TodayDrawer.tsx`, `src/lib/today.ts`, `CounterScreen.tsx`.
- **Figma (27 Dec 2026), aligned with the build:**
  - UI page (`187:2`): every counter frame that had the list beside the number now has the ranking button and the puddle edge. R4 (`182:935`) and R5 (`182:995`) are now the open drawer (all 6, and nobody yet); in Present mode R1's button opens R4, and the button or the grey area closes it. Motion 1: M1d shows a friend's beer arriving with the drawer open.
  - Wireframe page (`89:2`): the same, through the components (`WF / Ranking button`, `WF / Today drawer · open`, `WF / Today drawer · nobody yet`).
  - The old R1 of each page is kept in that page's archive section, as are the sketch screens (same page, so the prototype link above should still open; not re-checked). A file version was saved before the change.
- **Claude's calls while building, not yet seen by Billis:**
  - The drawer is as tall as its list (Figma draws 6 names). More names than fit (about 10 on the smallest phones) scroll inside it.
  - On a day with no beers it says "No beers yet", as the old list did.
  - The number keeps the size it had with the list beside it, as drawn, instead of growing into the free space.
  - Closed, the puddle edge lies under the +, so the pop and the cap fly over it.
  - While open the + is also off for the keyboard, not only for taps.
  - The 👤 menu opens over the drawer. Leaving the counter closes it.
  - With reduced motion it fades instead of sliding.
- **Checked:** unit tests (117), type check, lint (one old warning), build, and a headless browser with fake data at 390×844, 375×667 and 320×568: a tap on the greyed + closes and counts nothing (also a quick second tap while it slides up), the button closes it, the + counts again afterwards, the menu, an ended season (no button), a long list, reduced motion. **Not checked:** a real phone.
- **Live (27 Dec 2026):** pushed and deployed (hosting only) on Billis's OK. Before that, checked again with fake data: a tap on the greyed + closes the drawer and counts no beer. The live site serves the same files as the build. **Not tried on a real phone.**

## Reinstalling, and the app icon (26 Dec 2026)

**Billis's asks (voice call):** replace the app icon (still the old plus button) with the new bottle button, and check that someone who deletes and reinstalls the app, admins included, loses nothing by typing their name and the "password" (the group's invite code).

**What a reinstall keeps (read from the code and rules, not tried on phones):**
- **Members:** the same name (capitals and extra spaces don't matter) with the group's invite link or code gives the same person, so beers and the recap stay. A different spelling makes a second person.
- **iPhone:** deleting the app wipes its storage: a new login, the notification permission is asked again, beers tapped offline and not yet synced are lost. The old phone record stays, so Admin shows that person with 2 phones.
- **Android:** uninstalling normally leaves Chrome's site data, so the phone stays logged in.
- **Admins (gap):** the admin's name is reserved and the log-in page has no Google sign-in, so an admin with empty storage can't join ("That invite code doesn't work", which is misleading). Today's way back is by hand in the Firebase console. **Triantafyllos (iPhone) shouldn't delete the app.**
- **Suggested by Claude, waiting for Billis:** a quiet "Admin? Sign in with Google" link on the log-in page, drawn in Figma first. It only helps an admin whose phone login was already linked to Google in Admin (Triantafyllos's isn't confirmed). Google sign-in inside an installed iPhone app is still untested (test C).

**It happened (26 Dec, the same day): Triantafyllos reinstalled and was locked out. Fixed by hand** (Billis OK'd the change on a card). Steps, for next time:
1. The admin presses Join once in the reinstalled app with their name. It's refused ("That group code doesn't work"), but it creates their new login. Don't delete the app after this.
2. In the Firebase console, find that login: Authentication, Users (newest first) and `timeSync/{login ID}`, which holds the time of the Join.
3. Set `groups/{group}.adminUid` to it. The name stays reserved the whole time, so nobody else can take it. Undo: put the old value back.
4. The admin presses Join again and is in as the same person, so beers and the recap stay. Then Admin, Sign in with Google, again.

The old login's member record stays, so Admin lists that person with more than one phone. Google sign-in was never done before this, so there was no old Google link to get in the way. If an admin had linked Google earlier, signing in again switches the phone back to that old login, and `adminUid` must then point to the old one.

**The lasting fix (Billis, 26 Dec, voice call, after Triantafyllos signed in with Google inside the installed app):** "I think we should also do ... this Google feature we were talking about because it's better to have it already in case something happens. For example, I will have to update the app as well because I want the new icon. So in general, I think that we should have an easy way to connect again as an admin." **Decided:** build it. How it looks is being sketched first; nothing built. Until it's live, neither admin should remove their app, also not for the new icon.

**The new icon on phones:** an iPhone keeps the icon it was added with, so it has to be deleted and added again. Android updates it by itself, usually a day or more later, and Chrome (144 on) may ask to approve it; the icon files need new names for that ([Chrome](https://developer.chrome.com/blog/improvements-to-web-app-updates)).

**Icon options, waiting for Billis's pick** (the bottle's own drawing, ink thickened so it reads small): **A** upright on white (Claude's pick: exactly the button), **B** upright on light yellow, **C** tilted on white. Once picked, the install screen's stand-in icon on its last step gets the real one too.

**Billis, on seeing them (26 Dec):** they like the tilted one best and asked for it on the yellow background too. Drawn as **D** (tilted on light yellow); waiting for their yes.

**Ten more options for Triantafyllos (26 Dec, waiting for a pick):** Triantafyllos couldn't find A to D in Figma (they were never saved there) and asked for 10 minimal icons to choose from. Drawn in the bottle's style (ink #141414, yellow marker #FFD43B printed off the line, white paper) in a new Figma file, **"Happy New Beer · app icons"** (https://www.figma.com/design/ix2AHfXTAGk5AEc72XWyGM), because Triantafyllos's account has only a View seat on the main design file. Each at 180 px and at home-screen size (60 px): 1 bottle upright, 2 bottle on yellow, 3 bottle tilted (with bubbles), 4 the + alone, 5 crown cap with +, 6 pint glass, 7 cheers (two glasses), 8 tally marks, 9 "+1", 10 bubble with +. Not picked yet; nothing in the app changes until one is.

**Triantafyllos likes option 3, the tilted bottle (26 Dec)**, and asked for more like it to decide. Ten variations drawn on a second board in the same file: T1 original tilt, T2 on yellow, T3 cap flying off, T4 tilted right, T5 foam spilling, T6 big and cropped by the edge, T7 bubbles inside, T8 ink only with a yellow +, T9 steep with a splash, T10 on yellow with the cap off. Waiting for their pick (Billis had also preferred the tilted one, on yellow: D). Then asked for some **without the + on the bottle**: a third board, N1 to N10 (plain, on yellow, cap flying off, blank label, hatched label, bubbles inside, on yellow with the cap off, foam spilling, big and cropped, half full). **Triantafyllos didn't like the tilted ones ("lets take from the beginning") and asked for a strong, catchy icon idea.** Fourth board, "Fresh start · 10 bold concepts", built on the usual app-icon rules (one big idea, full-bleed colour, no thin lines, readable at 60 px): C1 the glass is the icon (yellow square, foam top, bubbles), C2 foam drip, C3 tally marks, C4 cheers, C5 crown cap on ink, C6 happy beer (the beer smiles), C7 New Year burst, C8 rising bubbles, C9 big mug, C10 +1 with foam. **Triantafyllos picked C4 · Cheers (26 Dec) and asked for it in the app.** Built: home-screen icons (iPhone, Android with a maskable copy shrunk to the safe zone, the favicon and the notification icon) and the small icon in the Install screen's last step (it was a stand-in +). New file names so Android updates; iPhones keep the old icon until it's removed and added again. **Deployed 26 Dec** (hosting, `fc91b80`). Billis's yes still to come (he had leaned towards D).

## Admin log-in by name (26 Dec 2026, Billis's idea; built and deployed)
The way back for an admin that was decided under "Reinstalling, and the app icon".

- **Billis (voice calls, 26 Dec):** friends shouldn't see any Google option; it can be name based, so typing an admin's name on the log-in page offers Google sign-in. This replaces the suggested always-visible "Admin? Sign in with Google" link (not chosen). He asked for it to be sketched without affecting the deploy in progress.
- **The button needs both (Billis asked, 26 Dec; yes):** a right group code and that group's admin name, then Join. A wrong code gives the code error and no Google.
- **Drawn (A1 is today's 1a, unchanged):** A2 the name is an admin's, so a short line and **Sign in with Google** take Join's place; changing the name brings Join back. A3 a Google account that isn't the admin's, with **Use another Google account**. A4 Google didn't work, try again. Figma: "Wireframes - v1 (layout only)", section "Admin log-in by name" (node 306-488); "UI v1 - style & screens", section of the same name (node 308-1257).
- **How it works (Claude):**
  - A phone that hasn't joined can read only the invite code's record, so it doesn't know who the admins are. It finds out by pressing Join: the code's record reads fine and creating the member record is refused, which for a valid Latin name means the name is reserved, and only admins' names are. No new data, no rules change, both groups alike. (Today this shows the misleading "That group code doesn't work".)
  - The name only decides whether the button shows. The Google account is the real check: the rules compare it with the group's `adminUid`. The right account brings back the old login, whose member record is still there, so the phone is straight in with the same name and beers. The app should accept it only if that record is in the group of the code.
  - Sign in, don't link Google to the phone's temporary login, and delete a login that a wrong account has just created. Otherwise that account stays tied to a non-admin login, and a later "Sign in with Google" in Admin would switch the phone to it.
- **Works only for an admin who has signed in with Google in Admin before.** Both have (Billis on 3 Dec, Triantafyllos on 26 Dec, inside the installed iPhone app).
- **Claude's calls, easy to change:** the button appears after pressing Join, not while typing (showing it while typing needs the admin's name stored on the invite code's record); all the wording; no new screen, only the log-in page.
- **Approved (Billis, 26 Dec, on a card: "Yes, build it"):** build and test it; nothing goes live until he OKs a deploy.
- **Built the same day, as drawn:** `src/lib/adminSignIn.ts`, `src/components/AdminSignInStep.tsx`, the log-in page and `backend.signInAsAdmin`; one new rule test, no rules change. To try with fake data: `/j/anything?reinstall` (add `&google=wrong` or `&google=fail`), then join as Billis.
- **Checked:** unit tests (113), rule tests (113), type check, lint (one old warning), build, and a whole reinstall in a browser on the local Firebase: friend sees no Google, wrong code, wrong account, closed Google window, right account (same name and beers, admin again, still in after a reload). Google's own sign-in window couldn't run there (network block), so a test stand-in did that one step. **Not checked: a real phone.**
- **Live (26 Dec):** pushed and deployed (hosting only) on Billis's OK. Not tried on a real phone.

## Joining with the group code (26 Dec 2026, Billis's report; option 2 chosen, fix and screens live)

**Billis's report (voice call):** friends open the link in Messenger, are told to open it in a browser, the browser shows the code filled in, but the installed app no longer has it. Nothing tells them the code inside the link is the "password", they can't copy only the code, and the admin can't either. "It needs to be simplified."

**Cause: two bugs, so the agreed "the home-screen icon keeps the invite link" doesn't work.**
1. **iPhone:** `index.html` ships the Android manifest link (with `start_url: '/'`) and `src/appleManifest.ts` swaps it by script. WebKit loads the first manifest link once and ignores later changes (`DocumentLoader::loadApplicationManifest` returns while a loader exists), so the icon opens `/` without the code, and the installed app has its own storage. Checked: WebKit source and the live page's HTML (26 Dec). Not checked on a real iPhone.
2. **Android and laptops:** the code is remembered only when the Join screen is shown (`App.tsx`), and since 23 Dec the Install screen comes first, so it is never saved and the installed app opens with an empty field. Reproduced in Chromium with fake data.

**Proposed fix, in every option:** iPhone: no manifest link in the HTML; a script adds the right one (a manifest setup change; Android installing must be rechecked on a real phone). Android: remember the code as soon as the link is opened. Icons already on a home screen keep the old behaviour: add again from the link, or paste the code once. An admin must not delete the app (lockout, "Reinstalling, and the app icon").

**Options** (wireframes: Figma "Wireframes – v1 (layout only)", section "Joining with the group code · options (26 Dec, option 2 chosen)"):
1. Only the fix. No screen changes.
2. **Recommended (Claude):** the fix, plus "group code" (not "invite code"), shown with **Copy code** on the Install screens (2A), a **Paste the code** button on the log-in page (2B), and **Copy code** next to **Copy link** in Admin (2C). Why: the iPhone fix can't be proven without a real iPhone, so there should be an obvious way through if the code doesn't travel.
3. The fix, plus one **Copy invite** button in Admin that copies a message with the link, the steps and the code (3A, 3B).

**Billis chose option 2 (26 Dec, on the card).** Options 1 and 3 are not chosen.

**Bug fix built and deployed (26 Dec, Billis's OK on a card):** `src/lib/manifest.ts` adds the manifest link by script, `vite.config.ts` makes both manifests itself, and `src/main.tsx` saves the code when the app opens. Checked: 84 unit tests, lint (one old warning), build, and Chromium with fake data (the code is filled at the plain address after the Install screen; no installability errors with an Android or iPhone user agent). **Not checked: a real iPhone, or installing on a real Android phone.**

**Styled screens: approved by Billis on 26 Dec ("Yes, they can.", to building them) and built the same day; deployed on his OK (commit 491bdf4).** Figma "UI v1 · style & screens", section "Group code with copy and paste (approved 26 Dec, built)"; frames 1a, 1b, 1c, 1e2, 1h, 4c and 4c-2 updated to match. Claude's calls, easy to change:
- The line "If the app asks for a group code, paste this one.", with Copy code and Paste the code as secondary buttons.
- The Install screen shows no code block on a phone that has no code (opened from the plain address).
- "Paste the code" also takes a whole invite link. If nothing with a code was copied: "There's no group code in what you copied." If the phone refuses the paste: "Couldn't paste. Hold the field and choose Paste."
- Error texts now say "group code" instead of "invite code".
- Checked: unit tests, and Chromium with fake data (iPhone and Android user agents, copy, paste, Admin). Not checked on a real phone.

## Notifications: hard to miss (Billis, 26 Dec 2026; built and deployed, not tried on a real phone)

**Billis's ask (voice call):** some people haven't accepted push notifications. It must not be mandatory, but hard to miss, also when someone made the account in the browser and then installed the app. He said yes to all three suggested in a voice reply: (1) a short ask explaining why, after joining or a similar moment, (2) a dismissible banner or a settings row while permission is missing, (3) a check on every app launch. His condition: "make sure it doesn't show up to people that actually have the notifications on... let's be logical."

**How it worked before this (read from the code, not tried on phones):**
- 1d asks once after joining. That is item 1, already built.
- "Not now" hides 1d for good on that phone. "Don't allow" means nothing is ever shown again. There's no way to turn notifications on from inside the app.
- Android: the browser and the installed app share storage, so "Not now" in the browser also silences the installed app. That is the browser-then-installed case.
- iPhone: a browser tab can't get notifications at all. The installed app has its own storage, so the person logs in again and sees 1d.
- Once a phone was told "Don't allow", a web app can't show the phone's question again (standard browser behaviour). Only the phone's settings can change it.

**Wireframes (layout only):** Figma "Wireframes – v1 (layout only)", section "Notifications: hard to miss", N1 to N7: after-join ask (unchanged), banner on the counter and on Starts in…, menu row, turn-on steps for iPhone and Android, banner for an iPhone still in the browser. New component `WF / Notification banner`; the counter and menu components got a hidden banner and a hidden row.

**Claude's calls, waiting for Billis:**
- Both a banner and a menu row. The banner sits in the empty bottom slot, so the + doesn't move.
- × hides the banner until the app is next opened. After "Not now" on 1d there's no banner until the next open.
- The check also runs when the app is brought back to the front, not only on launch, because phones keep it open for days.
- No banner on an ended season, My seasons, the recap or Admin. No dot on 👤 (it means a waiting recap).
- If tapping "Turn on" changes nothing, the steps screen opens.
- An iPhone in the browser gets "Get the app", which opens the Install steps (N7).

**Not known:** whether iPhone and Android tell the app when notifications were switched off later in the phone's settings. The app can only go by what the browser reports. The Android step names differ between phones. None of this is tried on a real phone.

**To check at the styled stage:** the app pins the + near the bottom (the wireframe has a fixed slot higher up), so the banner has to fit without moving the bottle, especially on small phones.

**Wireframes approved (Billis, 26 Dec, on a card): "Yes, style them"**, with × hiding the banner until the next open. Styled on the UI v1 page, row "Notifications: hard to miss" (component `Beer / Banner`).

**Overlap (Billis: "the popup in the bottom might overlap with the button?"): he's right.** Measured with fake data at 375×667, 360×640, 320×568 and 390×844: a bottom banner covers the lowest 24 px of the bottle's tap area (not the drawing), so a low tap would open the permission prompt instead of counting. Moving the bottle up instead makes the page scroll or the banner cover the bottle on small phones with 6 names in Today.

**Decided (Billis, 26 Dec, on a card): A.** The banner on the counter takes the "days left" line. Frames N2 and N7 are updated in both Figma pages; the two bottom versions are in the Figma archive. The options were:
- A (chosen): the banner takes the "days left" line, left of 👤. It takes no space, so nothing moves. The countdown is hidden while it shows; on 31 Dec the live countdown would win. Starts in… keeps the bottom banner, where there's no button.
- B (not chosen): banner stays at the bottom and the bottle shrinks to fit (about half size on the smallest phones).

**Also noticed, separate from this:** with all 6 in Today, the current counter already scrolls a little on small phones (14 px at 375×667, 57 px at 320×568; browser test with added rows).

**Built (26 Dec, on Billis's "Yes, build them" card):** banner (`NotificationBanner`), menu row, steps screen (`NotificationStepsScreen`), rules in `src/lib/notificationsPrompt.ts` with tests. Calls made while building, **not yet seen by Billis**:
- "Next opened" includes bringing the app back to the front, so a × doesn't last for days on a phone that keeps the app open.
- "Don't allow" on the phone's own question hides nothing: the banner shows because notifications are off.
- The browser version of the steps (laptop, or a browser tab that was told no) has new wording: "Press the icon next to the web address", "Find Notifications", "Choose Allow", "Come back here". Drawn as N8 on the UI v1 page.
- The steps screen closes by itself if notifications come on while it's open.
- To fit small phones: tighter steps screen under 640 px tall, smaller banner text on 320 px wide.

**Checked:** 101 unit tests, type check, lint (one old warning), build, and clicking through each state with fake data at 390×844, 375×667 and 320×568. The bottle sits in the same place with and without the banner. **Not checked:** the real permission question, turning them on from Settings, and an iPhone.
