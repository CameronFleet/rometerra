# Build plan · Milestone M0 + M1 (the opening vertical slice)

Spec: `~/tiro/research/rometerra-design-v1.md` (§3, §6.4, §6.6, §7, §8.2–8.3, §9, §13.5, §14, §16).
Asked by Cameron, 19 Dec 2026 12:59. Project manager: Tiro (PM worker). Builds by subagents on their own branches/worktrees,
reviewed and merged by the PM into `m1`, then into `main`.

## Scope

**In:** M0 progression model; M1 slice ≈ 2 h: new opening (6–18 Jan), *Ink and Wax* 1.1–1.3, *The Birds Will Not Be
Hurried*, *Nine Black Beans* + the Lemures boss, first Dolphin clues and hooks; groundwork: 13 skills, new XP curve,
save v3 + migration, quest engine (series, requirements, calendar, hooks, consequences), Papers, Commentarii journal,
Fasti calendar strip, vows (framework + the slice's vows), gear tiers 0–2, city mood (Cameron 13:01).

**Out (later milestones):** *Ink and Wax* 1.4–1.8 (Doors of Saturn is M2), regions outside the walls, area Fasti
registers and tabellae (only save keys reserved), raids, parties, housing, crafting ladders beyond the existing
recipes, Missile/Metalwork content beyond one training method each.

## The slice, beat by beat (story date in brackets)

| # | Beat | Date | What the player does | Dolphin thread |
|---|---|---|---|---|
| 0 | **Prologue / First Day** (rewritten tutorial) | 5–6 Jan | Lucius, courier, rent overdue. The existing movement/UI lessons, reframed as a courier's round; Flavia hands him a letter for Aquila's door at dawn | — |
| 1 | **1.1 The Morning Call** (Tiro) | 6 Jan | Salutatio crowd-sorting puzzle at Aquila's door; Rex in the atrium; copy mini-game; a line in his dead father's hand. That evening the rent is paid | Rex appears; the father's hand |
| 2 | **3.3 The Birds Will Not Be Hurried** (Miles, comedy) | 7 Jan, dawn | Aquila sends Lucius to the augur on the Capitol before the Senate sits. The sacred chickens won't eat: logic puzzle about who fed them in the night and which birds still count (Cicero, *De Div.* 2.71–73). Unlocks **Pietas** and the **Vow to Jupiter** | Who paid the rival pullarius? A coin "too new" |
| 3 | **1.2 Seven Copies** (Tiro) | 7 Jan | The *senatus consultum ultimum*; a timed copying-and-posting run across the Forum with toughs tearing notices down; at dusk the tribunes leave in slaves' clothes. Choice (Pompeian / Caesarian rep, recorded as a consequence flag) | — |
| 4 | **News from the Rubicon** (interlude) | ~14 Jan | A rider in the Forum: Caesar has crossed the Rubicon and taken Ariminum. Panic. **City mood: flight** begins. *The Feud* ch. 1 opens (existing) | — |
| 4b | **Eight Addresses** (interlude, F3 fix round) | 15–17 Jan | Flavia's seven warnings delivered across the emptying city (Sacred Way, Palatine, Carinae, Subura, Quirinal), then Aquila's door: the summons for the 18th | — |
| 5 | **1.3 The Open Door** (Miles) | 18 Jan, night (Pompey left on the 17th; the consul fled the day after, Caesar *BC* 1.14.3) | The consuls have fled leaving the inner treasury open (Caesar *BC* 1.14). Stealth-defence (lamps, doors, a gang crew turned by Oratory or Brawling) then the **treasury count** against the ledger: short before anyone has touched it. Lucius is taken on as a junior *scriba*. Unlocks the Aerarium interior. **City mood restores**; the grain story opens (19 Jan) | The count is short; Aquila writes *counted* |
| 6 | **3.4 Nine Black Beans** + **Lemures** (Miles → boss) | 9 May, *a page written out of order* | Lemuria rite rhythm game (beans, bronze, words), then the Lemures of the Puticuli outside the Esquiline gate: rite meter banishes shades, phase 2 the robbers' chief. Recollection: does not move the story date | The chief's ledger page with a dolphin in the margin |

**Calendar decision (PM call).** The Lemuria is 9 May and cannot move. The spec lets the Commentarii be written out of
order (§3.1, §3.2 recollections), so *Nine Black Beans* is offered after *The Open Door* as "a page from the spring,
set down out of order"; it is flagged `recollection`, does not advance the story date, and the Fasti strip shows its
date dimmed. *Birds* is set on the morning of 7 Jan (auspices were taken before the Senate sat), which is historical
and keeps the slice in January.

**Existing content for new players.** *The Feud* opens at beat 4, the grain story after beat 5, as §3.2 orders.
Old saves keep everything already started (see Migration). Errands, jobs, witnesses, Cacus, legion drill, street
events, roads and multiplayer stay available as now.

## City mood (Cameron, 13:01)

A per-player `cityMood(s)` → `{ id, crowd, traffic, shops, extras }` derived purely from quest state (no clock):
- `flight` from *News from the Rubicon* until *The Open Door* is finished (≈ 10–20 min of play): ambient traffic and
  crowd caps × 0.35, two thirds of street stalls shuttered (shutters drawn, no buy), street events off, extras added:
  nervous knots of people, soldiers posted at the Forum and gates, a few rumour-mongers and looters (talkable lines).
- `normal` otherwise. Reusable later for Caesar's arrival (M2, *Doors of Saturn*) with its own preset.
- **Multiplayer:** ambient people, traffic and stalls are client-side only, so density can differ per player safely.
  Real players are always drawn. Server rivals, Cacus and the shared events are unaffected (they are not ambient).
  M1 has no parties, so each player sees their own mood. **Rule for later group content:** a party uses the busier
  mood of its members (never empties a friend's city), documented in `docs/QUESTS.md`.
- Tests: unit (mood from quest state, density factor applied, restored after progression); browser test with two
  players in different phases (both see each other; each has their own traffic count; shared rival still works).

## Contracts (shared by all work packages)

- **Save v3** (`version: 3`), new optional keys: `quests` `{ [id]: { at: stepIndex, done?: true, flags?: {} } }`,
  `papers` (ids), `dignitas`, `rep` `{ faction: 0..100 }`, `calendar` (story day of 49 BC as day-of-year, 1 = 1 Jan),
  `vows` `{ known: [ids], active?: id }`, `mood` (none: derived), reserved `fasti`, `tabellae`, `collection`.
  `xp` gains Missile, Pietas, Athletics, Metalwork. `migrate(v2)` → v3: fills new skills at 0, tops up any skill whose
  level would fall under the new curve to the new threshold of its old level (nobody loses a level), maps grain story
  / Feud progress to calendar ≥ 19 Jan and opens *The Feud* and grain story as they were, leaves the new quests
  available (not done). Unknown/malformed new keys are dropped, never the whole save.
- **XP curve** (`xp.js`): `xpFor(L)` = `20(L−1)²` for L ≤ 10; above, each level costs 8.5% more than the last; cap 60.
  `level(xp)`, `progress(xp)` keep their signatures. Combat level = Brawling + ⌊Missile/4⌋ + ⌊Pietas/4⌋. Oratory price
  bonus +10%/level to 5, then +1%/level.
- **Quest engine** (`quests.js`, pure): quest records `{ id, series, tier, name, date, recollection?, requires:
  { quests, skills, dignitas, date }, steps: [{ id, type, ... }], rewards: { xp, papers, rep, dignitas, unlocks,
  items }, close, hook }`; step types `talk`, `reach`, `item`, `minigame`, `boss`, `choose`, `card`, `scene`.
  API: `available(s)`, `current(s, id)`, `advance(s, id, result)`, `complete(s, id)`, `flag(s, key, value)`,
  `nextBest(s)`. Quest data lives in `quests/*.js`. A linter test checks the requirement graph, NPCs and places
  exist, XP within tier bands, every `[H]` line has a FACTS.md source.
- **Mini-games**: pure modules in the `minigames.js` pattern (`create/tick/input`, Node-testable) with canvas UI via
  `minigames-ui.js`'s `play()`.
- **Hooks into `main.js`**: one stage module per feature (the `legion-view.js` pattern), each hook line marked
  `// M1 hook`. Keep `main.js` diffs small.

## Work packages

| WP | What | Owner | Depends on | Acceptance |
|---|---|---|---|---|
| **W1** | M0 progression model: `docs/progression/*.csv` (quests, skills/curve, gear tiers, bosses, economy) + `tools/progression-sim.js`; simulate low/typical/efficient routes and all 35 four-series capstone routes; `docs/PROGRESSION.md` with results and number fixes | subagent `m0-model` | — | Every route reaches the capstone; no route needs > 20 h training; income ≥ sinks; slice XP numbers exported for W2/W5 |
| **W2** | Core systems: `xp.js` curve, 13 skills, combat level, Oratory cap, save v3 + `migrate`, real old-save fixtures (mid-Feud, high levels, legion, viae, tales, bank, kit), `quests.js` engine + linter test, calendar + Fasti strip, Papers (bag category + reader), Commentarii journal tab, vows logic (make before a fight, obligation, lapse), gear tiers 0–2 (existing kit mapped, level reqs as warnings), `city-mood.js` | subagent `m1-core` | — | `npm test` green; fixtures load with no lost progress and no lost level; Skills shows 13; Journal shows series/Commentarii/Papers |
| **W3** | Writing: `quests/text-slice.js` (every line of dialogue, cards, closes and hooks for beats 0–6, Commentarii pages, both readings of the Lemures, Papers' texts) + FACTS.md entries with sources; Harris-style voice per §3.1 | subagent `m1-writer` | contracts | Every [H] line sourced; varied closes; no generic AI prose (banned list); history check by Astra |
| **W4** | Mini-games (pure + UI + tests): salutatio crowd-sort, copy-trace, posting run, treasury count, sacred chickens logic, bean-bronze-words rite | subagent `m1-games` | contracts | Each solvable, readable at iPhone size, 20–120 s, unit-tested |
| **W5** | Lemures boss: `lemures-data.js` (pure `localLemures` like `localCacus`: rite meter, 3 shades with 2.5 s grab telegraphs, chief phase at 50%, loot), view in the existing boss framework, puticuli arena outside the Esquiline gate (night, fog, lamps), vow hook | subagent `m1-boss` | contracts | Solo win ~2–3 min at the slice's expected level; telegraphs ≥ 1.8 s; unit + WebKit test |
| **W6** | Slice wiring: quest data `quests/ink-and-wax.js`, `quests/hearth.js`, new NPCs/places (Aquila's house, Rex, doorman, augur and pullarius on the Capitol, Aerarium interior, rider), new opening/tutorial, gating of Feud/grain for new players, city-mood hookup to traffic/crowds/stalls, map pins | subagent `m1-wire` | W2–W5 merged, roads worker merged | Full slice playable start to finish; old save plays into it |
| **W7** | Playtests: `tests/m1-slice.js` (fresh player, whole slice, WebKit iPhone, accelerated), `tests/m1-oldsave.js`, `tests/m1-mood-mp.js`, perf tour at iPhone size; screenshots to `~/tiro/assets/rome-game/m1-slice/` | PM + subagent | W6 | All green; 60 fps median-equivalent frame budget, compared with round 14 numbers |
| **W8** | Fresh reviewer: plays/inspects the slice blind, scores fun, clarity, history and bugs; Astra judge pass | reviewer subagent + `codex.py` | W7 | Top issues fixed and re-tested |
| **W9** | Merge to `main`, deploy (`./site rome && ./site check`), prod smoke test, memory + journal | PM | W8 | Live and checked |

W1–W5 run in parallel. W6 starts when W2–W5 are merged into `m1` and the roads/gates worker has merged to `main`
(rebase `m1` on it first). Files owned by the roads worker (`traffic.js`, `viae.js`, `viacard.js`, `geography.js`,
`map.js`, `paving.js`, `roads.css`) are not touched before then.

## Small calls made by the PM

1. *Nine Black Beans* is a recollection page (out of order), not a calendar jump.
2. *Birds* moves to the morning of 7 Jan (before the Senate sits); it grants Pietas 1, replacing *Water for Vesta*
   as the Pietas unlock inside the slice (3.1 can still grant it later for players who skip *Birds*).
3. Vow to Jupiter's level comes from the M0 model so the slice player can use it (spec says 12).
4. Lemures tuned for the slice player's level (M0 model), not the spec's advised combat 25, which assumes Act II.
5. Migration never lowers a displayed level: XP is topped up to the new curve's threshold where needed.
6. City mood: per-player, busier mood wins in future parties.
7. *The Open Door* moves to 18 Jan (Caesar *BC* 1.14.3: the consul fled the day after Pompey left on the 17th); grain story from 19 Jan.

## Added by Cameron (14:04): Astra reviews every new model

In the playtest phase (after W6, before the blind reviewer), Astra (`python3 ~/tiro/hooks/codex.py ask -m astra --effort high`,
brief starting with the absolute worktree folder) reviews every new 3D model and asset added in M1: Lemures shades and
chief, the pits and lamps, sacred chickens and coops, treasury props, new NPCs (Aquila, Rex, Hilarus, augur, pullarius,
keeper, Zoilus, rider, soldiers, rumour-mongers), new gear pieces (Montefortino, pectorale, leather cap, shroud set) and
scene dressing (shutters). Input: iPhone and desktop renders of each in context plus the code paths. Astra improves what it
finds (silhouette, proportions, history, materials, animation, triangle budget) in its own worktree `m1-astra-models`;
the PM reviews the diffs, re-runs perf and all tests, then merges. It also sanity-checks the progression model.
Before/after screenshots go to `~/tiro/assets/rome-game/m1-slice/models/`.

## Widened by Cameron (14:27): existing models and animations too

Astra also reviews EXISTING models and animations (worktree `m1-astra-existing`, started in parallel with W6): replace the
anachronistic Circus Maximus obelisks (Flaminian obelisk brought by Augustus 10 BC; Constantius's AD 357) with a
Republican spina (seven eggs counter, metae cones, small shrines/statues), cited in docs; fix donkeys/mules (proportions,
gait, harness); sweep character, animal and cart animations (gait cycles and foot sliding, turning, idle, wheel rotation
matching speed, litter bearers in step, oxen, combat); a quick 49 BC sweep of the landmarks, fixing the clear errors.

**Correction (Cameron, 14:38):** post-49 BC monuments stay. The Circus obelisk is kept and only fixed (it was modelled
diagonal). The landmark sweep fixes modelling errors only (orientation, floating, clipping, scale, broken animation),
not anachronisms. Fixes listed in `docs/MODEL-FIXES.md`.
