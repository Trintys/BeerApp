# UI v1 handoff: from the approved Figma design to code

**For Triantafyllos and his Claude.** Written 18 Dec 2026 from the repo docs and the Figma file. Billis approved the whole Figma design on 18 Dec 2026 and asked Triantafyllos to build it **on `main`**, in the app as it stands today (one group). The two-groups build, the log-in page and the Install screens come later (section 6 and 10). This file is a map, not a spec: it says where everything is, in which order to build it, and what must not change. It decides nothing new. If anything here contradicts the README, the README wins; if the Figma frames contradict the README on a behaviour rule, stop and ask Billis (CLAUDE.md: never swap or invent a rule).

> **Done (21 Dec 2026):** UI v1 is built, on `main` and live. What differs from the frames is in `DESIGN-NOTES.md`, "UI v1 built into the app". This file stays as the map of frames, tokens and motion.

**Read first, in full:** `README.md`, `docs/DESIGN-NOTES.md` (especially "UI v1", "Review round" sections and "App changes UI v1 needs") and "Where we are" at the top of `docs/PLAN.md`. Then this file.

---

## 1. The rule that governs everything

**Figma and the app must stay aligned** (Billis, 6 Dec and 13 Dec 2026). Either one has to be usable for testing the other. So:
- The Figma design is the source for how things *look and move*. The README is the source for how things *behave*. Nothing in the styling work changes behaviour.
- If building shows that a frame can't be built as drawn (a CSS limit, a phone limit, a layout that breaks at 320 px wide), **don't quietly change it**. Say what doesn't work and what the options are, and get Billis's OK. Then update Figma (or ask Billis to) in the same change, and note it in `docs/DESIGN-NOTES.md`.
- If you add anything the Figma doesn't show, mark it as such in `docs/DESIGN-NOTES.md` so Figma can follow.

---

## 2. Where the design is

- Figma file: <https://www.figma.com/design/NAijoLEYKs1I2LcChjM8Pg> (file key `NAijoLEYKs1I2LcChjM8Pg`).
- Page **"UI v1 · style & screens"** (node `187:2`), one section **"UI v1 · style from the bottle"** (node `176:349`).
- The file sits in Billis's team, so Triantafyllos may need an invite to open it: ask Billis.
- Link to any frame by node id: `https://www.figma.com/design/NAijoLEYKs1I2LcChjM8Pg/?node-id=<id with : replaced by ->`, e.g. `177:350` becomes `node-id=177-350`.
- With the Figma MCP: `get_design_context` on a frame's node id gives structure and styles; `get_variable_defs` on `178:404` gives the tokens; `get_motion_context` and `get_interaction_context` give the prototype motion and flows. Treat the output as a reference to adapt, not as final code (the app has its own components, no Tailwind).
- Frames are 390 × 844 (iPhone). The app must also hold at 320 × 568 (the bottle build was checked at both).

### The look in one paragraph (Billis, 12 Dec: "i like the ui style")
Everything is drawn like the + bottle: black ink lines, slightly wobbly, with round caps and joins; a yellow **marker** fill printed about 5 px off the ink line; white paper; Bricolage Grotesque for all text. **No glass, no blur, no soft shadows.** Depth comes only from the off-register marker, short hatch ticks and the press-down motion. It replaces the README's old "a bit of glass". Light mode only. Calm screens; the fun stays in the tap, and only the bottle pops and clings.

---

## 3. Tokens and text styles (Figma variables "Beer UI", text styles "Beer/*")

Values read from the file on 18 Dec 2026 (style sheet frame `178:404`).

| Token (CSS name suggested) | Value | Use |
|---|---|---|
| `--ink` | `#141414` | Lines, main text (the bottle's outline). Today's app has `#1a1714`. |
| `--ink-soft` | `#6E675E` | Labels, countdown text |
| `--muted` (Figma "Ink faint") | `#A39B90` | Hints, quiet links. Same as today. |
| `--marker` | `#FFD43B` | The beer. Main action and highlights. **Never used for text.** |
| `--marker-wash` | `#FFF3C4` | Filled or selected states, the recap summary card |
| `--amber` | `#F2A516` | Small signal dots only (countdown dot, recap dot). Today's app has `#f2a900`. |
| `--paper` | `#FFFFFF` | Background, text on dark |
| `--error` | `#D6452B` | Refused name, no signal, stopped Reveal. Today's app has `#c0392b`. |

Text styles, all **Bricolage Grotesque** (sizes in px; line height as a multiple; letter spacing in px as Figma stores it):

| Style | Weight | Size | Line height | Letter spacing |
|---|---|---|---|---|
| `Beer/Total` | ExtraBold 800 | 112 (**sized by digit count**, see below) | 0.95 | -4 |
| `Beer/Title` | ExtraBold 800 | 34 | 1.05 | -2 |
| `Beer/Heading` | Bold 700 | 22 | 1.2 | -1 |
| `Beer/Button` | Bold 700 | 18 | 1.2 | 0 |
| `Beer/Body` | Medium 500 | 17 | 1.35 | 0 |
| `Beer/Label` | SemiBold 600 | 15 | 1.3 | 0 |
| `Beer/Small` | Medium 500 | 13 | 1.35 | 0 |

- **Numbers are tabular** so the total doesn't jump (`font-variant-numeric: tabular-nums`).
- **The total keeps its responsive rule** (README "Counter screen"): its size follows the digit count inside a fixed max width (the space left of Today) and a max height, so 2 digits are bigger than 3 and 4 digits shrink. Frames R2 (2 digits) and R3 (4 digits) show the two ends. The top of the number stays aligned with the top of the Today list. (Until 27 Dec 2026: the list is now behind a ranking button.)
- **Line weights:** 3 (hero, the bottle's outline), 2.5 (buttons, icons, cards), 2 (fields), 1.6 (hatching, dots), 1.2 (scribbled underlines). Corners are soft, about 16.
- **Spacing:** 4 to 40 scale, screen padding 28 as now (`--space`).
- **Font hosting:** self-host Bricolage Grotesque (woff2, weights 500, 600, 700, 800) inside the app and **add the files to the offline cache** (`src/sw.ts` precache), so the app looks right without signal. Today the app uses the system font. Check the font's licence allows self-hosting (Bricolage Grotesque is on Google Fonts under the SIL Open Font License; confirm when you download it).

---

## 4. Components (Figma "Beer / …", row at y 1070 of the section)

Build these once in code and reuse them. Each Figma component has the states listed.

| Figma component | Node | States | Notes |
|---|---|---|---|
| `Beer / Button` | `176:377` | Primary (marker) Rest `176:350` / Pressed `176:354`; Secondary (white + hatch ticks) Rest `176:358` / Pressed `176:367`; Quiet (scribbled underline link) Rest `176:371` / Pressed `176:374` | Press: sinks 2 px, marker slides under the ink line, 80 ms |
| `Beer / Field` | `176:393` | Empty `176:378`, Typing `176:381` (marker line under the text), Filled from link `176:385` (wash and tick), Error `176:390` (red outline) | Used for the name and the invite code |
| `Beer / Profile icon` | `176:403` | Recap dot Off / On (`176:394` is Off) | Ink 👤 (circle, head, shoulders), amber recap dot with an ink ring. Replaces the emoji. |
| `Beer / Countdown` | `176:404` | n/a | Amber dot with an ink ring, then the "28 days left" label |
| + bottle | component set `144:721` | Rest, Pressed, Clink, Rebound, Spill, Settle | **Already built** in `src/components/BeerButton.tsx`. Don't touch. |
| `Beer pop / Ink` | `73:9` | n/a | The "+1". Already built with the bottle. |

Plan for code (from DESIGN-NOTES "App changes UI v1 needs", item 4): one small **`InkBox`** component that draws the wobbly hand-drawn outline as SVG behind any button, field, menu card or recap card (CSS borders can't wobble), with an optional off-register marker fill. Keep one CSS class per element so a restyle stays a CSS change.

---

## 5. Screens: Figma frame, node id, and the code it restyles

Frame names are exactly as in Figma. All frames are on page `187:2`. "Code" is the file on `main` (check its current state first).

### Counter and Today
**Changed 27 Dec 2026:** Today is behind a ranking button (DESIGN-NOTES, "Today behind a ranking button"). The counter frames show it closed; R4 and R5 show the drawer open.

| Frame | Node | Shows | Code |
|---|---|---|---|
| R1 · Live counter | `177:350` | The normal live counter | `src/screens/CounterScreen.tsx` |
| R2 · Live, 2 digits | `182:827` | Number gets bigger, up to the max height | same |
| R3 · Live, 4 digits | `182:881` | 4 digits shrink to fit the same width | same |
| R4 · Today open: busiest day, all 6 | `182:935` | All 6 names in Today, **no cap** (decided 3 Dec) | `src/components/TodayDrawer.tsx` |
| R5 · Today open: nobody yet | `182:995` | "No beers yet" in faint ink | `src/components/TodayDrawer.tsx` |
| R6 · Last day: live countdown | `182:1044` | `05:42:17 left` style ticking countdown | same |
| R9 · Live, just after midnight | `182:1098` | Amber dot on 👤: a revealed recap this phone hasn't opened | same |
| 2e · Profile menu open | `182:1149` | Menu drops from 👤; white wash behind (no blur); Admin item shows only on an admin's phone | same |
| R7 · Ended season, before Reveal | `182:1219` | No +, no Today; "Coming soon" as a faint dashed button where the recap button will be | same |
| R8a · Ended, revealed | `182:1231` | A normal primary button at the bottom; the warm picture where the + was is **still pending**, drawn as a faint dashed box (leave it out of the build) | same |

### Joining and notifications: on `main` now
| Frame | Node | Shows | Code |
|---|---|---|---|
| 1d · Allow notifications | `191:800` | Ink bell with the marker off the line | `src/screens/NotificationsScreen.tsx` |
| 2 · Starts in… | `191:819` | Joined friends as ink circles on marker; a missing one as a faint dashed circle; "beers. all of us." kept here as in its wireframe. **22 Dec: the 👤 icon at the counter's spot** (`210:742`); variant with the recap dot `210:747` | `src/screens/StartsInScreen.tsx`, `src/components/ink/ProfileMenu.tsx` |
| 1a · Log in (styled) | `177:411` | The closest frame to today's Join screen (`src/screens/JoinScreen.tsx`: title, name field, Join button, small help line). **Take the look from it (title, field, button, marker swash, help line) but not the "Invite code" field**, which belongs to the later log-in page | `JoinScreen.tsx` |
| 1b · Log in: name refused | `191:760` | Red outline and a red help line under the field; the field shakes once when Join is tapped. Today's refused-name state | `JoinScreen.tsx` |

No frame shows today's one-line message screens (Loading…, "Open the invite link", `src/screens/MessageScreen.tsx`): restyle them with the same text styles and keep their layout and wording. **Billis hasn't said how the plain Join screen should look without the code field**, so show him a screenshot of your Join and message screens before you deploy them.

### Joining and install: later, with the two-groups build (not on `main`)
These frames are approved but belong to the log-in page and the Install screens. **Update 22 Dec 2026 (Billis): the log-in page (1a, 1b, 1c) is built on `main`** (DESIGN-NOTES, "Log-in page on `main`"); the Install screens (1e, 1e2, 1h, 1f) are still not on `main` and come with the two-groups build (section 6). **Don't build the Install screens now.**

| Frame | Node | Shows |
|---|---|---|
| 1a · Log in (styled) | `177:411` | Invite code filled from the link ("✓ Filled from your link"), name field |
| 1c · Log in (opened without a link) | `191:780` | Empty code field |
| 1e · Install (iPhone, in Safari) | `191:661` | 4 numbered marker badges, a small ink key per button; the app icon on step 4 is a stand-in until the icon is designed |
| 1e2 · Install (iPhone, Chrome or Edge) | `191:700` | 3 steps |
| 1h · Install (Android and laptops) | `191:732` | "Install app" is the primary button |
| 1f · Open in a real browser | `191:746` | For WhatsApp, Viber, Instagram and other in-app browsers; Copy link |

**1g "Start a new group" is next version: don't build it, and don't add any way to it.**

### Recap and My seasons
| Frame | Node | Code |
|---|---|---|
| 3.1 · Recap 1/8: together | `193:699` | `src/screens/RecapScreen.tsx` |
| 3.2 · Recap 2/8: your year | `193:718` | same |
| 3.3 · Recap 3/8: your stats | `193:737` | same |
| 3.4 · Recap 4/8: your beer twin | `193:766` | same |
| 3.5 · Recap 5/8: group's biggest day | `194:698` | same |
| 3.6 · Recap 6/8: around the clock | `194:749` | same |
| 3.7 · Recap 7/8: leaderboard | `194:778` | same |
| 3.8 · Recap 8/8: summary | `194:818` | same |
| 3g · My seasons | `195:701` | `src/screens/MySeasonsScreen.tsx` |
| 3h · My seasons: nothing yet | `195:717` | same |
| 3i · My seasons (while waiting for the next season) | `211:752` | same (22 Dec: the coming season is the first row, on the marker, while Starts in… is showing) |

Recap look (DESIGN-NOTES, "Every screen styled"): an ink progress line of 8 segments (done ones heavier), "2026 recap" and an ink ✕; big numbers on one marker swash; "Your stats" and "Around the clock" as four ink boxes each; beer twin as two overlapping ink circles (you on the marker); the group's biggest day with beers per hour as ink bars (busiest hour on the marker) on the ground line; leaderboard with #1 on a marker band; summary as one ink card on marker wash. Every card carries the hint "swipe or tap right: next · tap left: back".

**The card order, the stats and all wording rules stay as in the README "End of year" and DESIGN-NOTES. You are only restyling.** Days are calendar days, 00:00 to 23:59 Athens, in every label and stat. The recap says **"day"**, never "night"; the card is "Latest beer of any day" (plain clock time). If any text in a Figma frame says "night", it's a Figma mistake: tell Billis, don't copy it.

### Admin
| Frame | Node | Code |
|---|---|---|
| 4a · Admin: sign in | `196:702` | `src/screens/AdminScreen.tsx` |
| 4b · Not the admin account | `196:716` | same |
| 4c · Admin home (taller, 390 × 1240) | `196:736` | same |
| 4d · Reveal: confirm | `196:800` | same |
| 4e · Reveal: no signal / stopped | `196:829` | same |
| 4f · Revealed | `196:851` | same |

Admin look: a small marker "ADMIN" tag by the title; seasons as ink boxes, the one waiting for Reveal on the marker wash with the Reveal button inside the box (changed 22 Dec, see DESIGN-NOTES, "Admin: Reveal inside the season's box"); the invite link card in 4c (an ink box with a secondary Copy button) **belongs to the group build and is not on `main`'s Admin screen, so leave it out for now** (22 Dec: 4c and 4c-2 no longer show it; the versions with it are 4c-g and 4c-2-g); who has joined as ink initial circles; Reveal confirm with ink dashes as bullets and a faded "Reveal now" until the typed name matches; the stopped Reveal shows its red line on white (not on the marker, for contrast); the push steps as numbered marker badges. Admin is for Billis only on `main` (the two-groups build later adds Triantafyllos's own group). Only the look changes: the Google sign-in flow and Reveal logic stay as they are.

---

## 6. Which branch, and what is not on it yet

- **Build on `main`** (Billis, 18 Dec 2026: "the new design on main first, then the test recap, then we see how all this looks, and then we deploy the two groups"). `main` is the app as deployed today: one group, the old Join screen, Billis as the only admin.
- **Not on `main`, and not part of this work:** the two-groups build (branch `two-groups`), the log-in page, the Install screens, and the second admin. They come after the test recap and the review of the new design. Don't merge `two-groups` into `main`, don't copy from it, and don't push to it. When that time comes, the Install and log-in frames (section 5, second table) are built on top of the styled `main`, so the primitives from section 4 get reused.
- Commit on `main`, as the README says; a human reviews and pushes.

---

## 7. Motion (Figma flows; approved by Billis 12 Dec, "yes these are good make them")

Rules for all of it: feedback on touch-down, action on release, springs with a small overshoot (ease-out-back), everything under about 300 ms, nothing loops except the bottle's bubbles, **only the bottle pops and clings**. Use the Web Animations API like the bottle does, no animation library. **Reduced motion (`prefers-reduced-motion`): quick fades only**, no sink, no overshoot, no swipe animation.

| # | Behaviour | Figma | Detail |
|---|---|---|---|
| M0 | **Press on every control** (button, row, icon) | Component states `176:350` → `176:354` etc. | Sinks 2 px, marker slides under the ink line (80 ms); springs back on release; slide off cancels |
| M1 | **Total goes up** (your tap or a friend's) and **Today re-ranks** | Flow "Motion 1 · Total and Today": M1a `190:349`, M1b `190:410`, M1c `190:471`, M1d `190:532` | Number bumps (ease-out-back, 220 ms), the swash jiggles once, back to size in 180 ms. A new name slides in from the right; rows swap with a short spring (FLIP) |
| M2 | **👤 menu** | Flow "Motion 2 · Menu": M2a `190:599`, M2b `190:669` | Drops from the icon like a paper card (ease-out-back, 160 ms); tap outside closes it (120 ms); white wash behind, **no blur** |
| M3 | **Recap dot on 👤** | Flow "Motion 3 · Recap dot": M3a `190:742`, M3b `190:794` | Pops in once (bouncy, 300 ms), then stays still |
| M4 | **Recap swipe** | Flow "Motion 4 · Recap swipe", frames `193:699` to `194:818` | Tap the right half or left third as now, **plus a drag**: the card follows the finger and snaps on release; the next card slides in like a sheet of paper and settles with a tiny tilt. ✕ and Done go back to the ended season (R8a `182:1231`) |
| M5 | **Fields** | `176:381`, `191:760` | Focus draws the marker line under the text left to right; a refused name gives the outline a small shake |
| M6 | **Moving between screens** (install, log in, notifications, counter) | n/a (stated in the notes) | Short crossfade, no sliding |

Keep the existing taps and keyboard arrows in the recap working; the swipe is added on top (pointer events with a snap).

---

## 8. Order of work (suggested; small slices, as agreed 3 Dec)

Commit after each step, and keep the app deployable after each one.

1. **Font and tokens.** Self-host Bricolage Grotesque and add it to the offline cache; replace the tokens in `src/styles.css` (§3) and add the text styles. This alone restyles the plain screens a little.
2. **Primitives.** `InkBox`, the Button (primary, secondary, quiet), Field (4 states), Profile icon, Countdown. Add the press motion (M0). Check them against the component frames side by side.
3. **Counter** (all R-frames and 2e), including M1, M2, M3. Biggest screen, 95% of the app, and the one the test recap won't be seen on, so get it right first.
4. **Joining and notifications** (Join with 1a and 1b as the guide, 1d, Starts in, the message screens), M5 and M6. The Install and log-in screens are **not** in this step (§5, §6).
5. **Recap and My seasons** (3.1 to 3.8, 3g, 3h), including the swipe (M4). The test season's recap goes through here, so this must be deployed before Reveal (§10).
6. **Admin** (4a to 4f).
7. **Align Figma and the app.** Go through each frame against the running app (`npm run dev:fake` has a revealed past season, an ended season waiting for Reveal, an Eleni with 0 beers and a Pavlos with 1) and list any difference in `docs/DESIGN-NOTES.md`.

Checks for every step: `npm test`, `npm run lint`, `npm run build`, and `npm run test:rules` (which must pass **unchanged**). Try 390 × 844 and 320 × 568, reduced motion on, and one iPhone and one Android before a deploy. Check README "Phone limitations" before anything touching sound, vibration or storage.

---

## 9. What stays untouched

UI v1 is **styling and motion only**. Do not change:
- `firestore.rules` and `tests/rules/`, the data layer (`src/data/`), the logic in `src/lib/` (seasons, Athens time, countdown, corrected time, Today, recap, recap stats, names, invites), `src/sw.ts` push and offline logic (beyond adding the font files to the cache), `src/cling.ts`, `src/updates.ts`, and the scripts.
- The + button (`src/components/BeerButton.tsx`) and its motion: approved by Billis and Triantafyllos on 11 Dec.
- Behaviour decisions: a season is live or ended, never both; picking a season in My seasons only swaps what the app shows; personal counts hidden until Reveal except Today; no undo; no "waiting to sync" hint; names Latin letters only; the dot on 👤; the recap card order and the 0 and 1 beer versions.
- **No "nights", ever** (Billis, 6 Dec, said twice): days run 00:00 to 23:59 Athens, plain dated counting for every stat, no 06:00 cutoff.
- No secrets or invite codes in the repo. The invite code never goes in a doc, a test or Figma.

---

## 10. Go-live order

Billis's order (18 Dec 2026, in his words: "you know what has to be done now, then the recap, then we see how all this looks, and then we deploy the two groups"):
1. **The new design is built on `main` and deployed** (this handoff).
2. **Then the test season's recap is generated** (Billis presses Reveal), so the test recap is the test of the new recap design and everyone sees it in the new look.
3. **Then Billis reviews how it all looks** and asks for changes.
4. **Then the two-groups build** (with the log-in page and Install screens) is deployed, following "To go live" in `docs/PLAN.md` section 11 on the `two-groups` branch.

This replaces his earlier wish (13 Dec) that the log-in and Install work be done before the test season ends.

- **Nothing is deployed and no Reveal is pressed by this handoff, and the test season isn't touched.** Billis decides every deploy and every Reveal.
- Rules before app when both changed (README "Deploying"). UI v1 changes no rules, so a hosting-only deploy is enough. Phones need a full close and reopen to get a new version.

---

## 11. Later, not now

- **Move the "Today" feature away from the top right corner** (Billis, 18 Dec 2026): worth considering later, **not important now**. Run with this design first. Today stays on the right of the number with tops aligned (README, decided 3 Dec). **Done differently 27 Dec 2026:** the list is behind a ranking button. Nothing is decided; if you have an idea, write it in `docs/DESIGN-NOTES.md` as a suggestion waiting for review.
- The pending warm picture on the ended-season screen, the "Press the beer" hint above the bottle, and whether "beers. all of us." stays on the counter are all still open (README "Open decisions"); the Figma frames follow the current state: none of them is on the counter.
- Billis's older wish (12 Dec, "not now"): tidy and archive older Figma pages once the design is final.

---

## 12. Write it down (CLAUDE.md rule)

Anything you and Billis decide while building goes into the repo during that chat: behaviour in the README, reasoning in `docs/DESIGN-NOTES.md`, status in "Where we are" and section 8 "Progress" of `docs/PLAN.md`. Commit locally; a human reviews and pushes.
