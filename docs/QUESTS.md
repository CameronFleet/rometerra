# Quests, saves and the M1 core systems

Written for M1 (W2, core systems). Everything here is pure, Node-testable logic, except the
runner stage `quests-view.js` and the CSS in `quests.css`. Tests: `tests/m1-core.test.js`,
`tests/quests.test.js` (engine + linter) and the WebKit playtest `tests/m1-core.js`.

## Modules

| File | What |
|---|---|
| `xp.js` | The XP curve: `xpFor(L)`, `level(xp)`, `progress(xp)`, `combatLevel(s)`, `oratoryBonus(lv)`, `legacyLevel(xp)`, `MAX_LEVEL` (60). `game.js` re-exports `level` and `progress`. |
| `gates.js` | `isOpen(s, key)`, `unlock(s, key)`, `lockedSkills`, `skillOpen(s, skill)`. |
| `save-v3.js` | `SAVE_VERSION` (3), `v3Defaults()`, `v3Keys`, `reservedKeys`, `migrate(s)` (v2 → v3), `cleanV3(s)`. |
| `calendar.js` | The pre-Julian year of 49 BC: `day(month, date)`, `monthDate(d)`, `romanDate(d)`, `englishDate(d)`, `dateLabel(d)`, `months`, `YEAR_DAYS` (355). |
| `quests.js` | The quest engine (below). |
| `quests/index.js` | The registry: `series`, `files`, `quests`, `register(list, into?)`. |
| `quests/example.js` | A two-quest example used only by tests (every step type). Not registered or shipped. |
| `registry.js` | Registries other packages fill: `registerMinigame`, `registerBoss`, `registerPlace`, `registerPaper` and the maps `minigames`, `bosses`, `places`, `papers`. |
| `quests-view.js` | The runner stage, Journal tabs, Papers reader, vows UI and the Fasti strip. |
| `quest-status.js` | The Journal's quest list and quest log: statuses, colours, requirements, steps (pure). |
| `dev-tools.js` | Settings → Testing · quests (`?dev=1`): complete, jump, skip to, reset (pure). |
| `vows.js` | Vows (spec §8.3). |
| `gear.js` | Gear tiers 0–6 and level requirements (spec §8.2). |
| `city-mood.js` | `cityMood(s)` and helpers. |
| `training.js` | `athletics(mem, metres, dt, running)`. |

## XP curve and skills

- `xpFor(L)` = `20(L−1)²` for L ≤ 10; above, `round(1620 + Σ_{k=11..L} 340 × 1.085^(k−10))`
  (M0 model; 253,715 at 60). Levels cap at 60. `progress(xp)` keeps the old shape
  `{ lv, earned, required, left, ratio }`; at 60 it returns `ratio: 1, left: 0`.
- Combat level = Brawling + ⌊Missile ÷ 4⌋ + ⌊Pietas ÷ 4⌋.
- Oratory sale bonus: +10% a level to 5, then +1% a level (+95% at 60). Used by `price()`.
- 13 skills. The new four and their one M1 training method each:
  - **Missile**: hits with a weapon flagged `missile: true` in `kit.js` (sling, pilum) pay Missile XP
    instead of Brawling (`brawl.js hitSkill(s)`, used in brawl, field and boss hits).
  - **Pietas**: locked until the quest unlock `pietas` (The Birds Will Not Be Hurried). Then a lamp
    (30 XP, plus the old Laurel token when none is active) or a honey cake, `libum` (15 XP, Cooking 1 at
    the oven), offered at any AEDES temple (`visitHome(s, 'Temple')`).
  - **Athletics**: 1 XP per 25 m run on foot, at most 12 XP a minute (`training.js`, called from the
    main loop through the stage's `frame`).
  - **Metalwork (placeholder)**: `rivets` (Bronze rivets) from 2 `scrap` (Scrap bronze, sold by Titus)
    and 1 clay, made at the Subura kiln (`recipes.Metalwork`, `workshop.Metalwork = 'kiln'`). Sells
    for 7 d. Replace when the forges arrive.
- Locked skills show greyed in Skills with where they are learned (`gates.js lockedSkills`).
- The test skill editor clamps to 1–60.

## Story gates (`isOpen`)

One function answers every "is this open?" question: `isOpen(s, key)`.

- `'feud'` and `'grain'` are **opening gates**: open unless the save carries `opening: true`, or
  once unlocked. Only `newJourney()` sets `opening: true` (a new player starts with the M1 opening on
  5 January). Migrated v2 saves and `fresh()` never carry it, so everything they had stays open.
- Every other key (`pietas`, `aerarium`, …) is open only once in `s.unlocks`.
- Consulted by `task()` and `options()` (game.js), `journal()` (stories.js, hides the storyline),
  `restore()` (a tracked storyline that is closed falls back to `track: 'orders'`), `destination()`
  (falls back to the contract board) and `streets.settle()`.
- W6 grants them with quest rewards `unlocks: ['feud']` (News from the Rubicon) and
  `unlocks: ['grain']` (The Open Door).
- `newJourney({ legacy: true })` starts a pre-M1 journey (grain story tracked) for older playtests.

## Save v3

`version: 3`. New optional keys (defaults in `v3Defaults()`, all in `fresh()`):

| Key | Shape | Notes |
|---|---|---|
| `quests` | `{ [id]: { at, done?: true, flags?: { [stepId]: choiceId } } }` | Per-entry validation: a bad entry is dropped, the rest kept. Unknown quest ids are kept (structure only), so a save from a newer build survives. |
| `papers` | `[id]` | Unique ids `[a-z0-9:._-]`, ≤ 500 (e.g. `'chief-ledger'`). Not bag slots. |
| `dignitas` | integer ≥ 0 | Earned by M1+ quests only; legacy Act I progress is added live by `dignitas(s)`. |
| `rep` | `{ faction: 0..100 }` | A faction starts at 50 when first touched. Bad entries dropped. |
| `calendar` | 1..366 | Story day of 49 BC, 1 = 1 Jan (pre-Julian: 9 May = 126). New journeys: 5. |
| `vows` | `{ known: [id], active?: id, favour?: { id: -100..100 }, owed?: [id] }` | Refinement of the contract: Favour and amends owed. |
| `unlocks` | `[key]` | Refinement: quest unlocks (gates, skills, places). |
| `flags` | `{ key: string \| number \| boolean }` | Refinement: global story flags (consequences, `rubicon-news`). |
| `opening` | `true` or absent | Refinement: set only on new journeys (gates.js). |
| `fasti`, `tabellae`, `collection`, `receipts` | any object/array | Reserved; kept if an object or array, dropped otherwise. |

`replaceSave` keeps all of them (`v3Keys`). `s.focus` may be `q:<id>` for a started quest.

**Validation.** `restore()` runs `migrate()` then `cleanV3()`: a malformed new key is reset to its
default, never the whole save. The old v2 checks still apply to the old keys.

**Migration v2 → v3** (`migrate`, runs once, in place):
1. For every skill, if `level(xp)` under the new curve is below its old level, XP is topped up to
   `xpFor(oldLevel)` (capped at 60). Nobody loses a level; levels 1–10 never change.
2. Missile, Pietas, Athletics, Metalwork at 0.
3. The new keys at their defaults; `calendar` = 19 Jan if the grain story was started (`step > 0`
   or a choice made) or the Feud begun (`watch.index > 0`), else 5 Jan.
4. No `opening` flag: the grain story and The Feud stay open exactly as they were. The new quests
   are available, not done.
5. `version = 3`. Re-saving and re-loading is idempotent.

**Fixtures.** `tests/fixtures/v2-*.json` are real v2 saves built by driving the code of commit
9ed42e4 (`tools/make-v2-fixtures.mjs`): `fresh`, `tutorial` (five lessons in), `grain-feud5` (grain
story published, Feud chapter 5 with four decisions, sides, contracts), `veteran` (Brawling 23, others
10–18, bank, full kit, upgrades, legion win + parked drill, viae, tales, ground items, an errand, test
flag, five courier posts), `feud-nearly` (last dispatch, eleven decisions), `editor99` (test save at
level 99 / 40: caps at 60). The only shortcut: a Feud street board is marked won before `settle()`.

## Quest records

```js
{
  id: 'open-door',            // [a-z0-9-]
  series: 'ink',              // a key of quests/index.js series
  tier: 'Miles',              // Tiro | Miles | Optio | Centurio | Legatus | 'none' (prologue, interludes)
  name: 'The Open Door',
  date: 18,                   // story day (calendar.js day(1, 18))
  recollection: false,        // a page written out of order: shown dimmed, never moves the calendar
  requires: { quests: ['seven-copies'], skills: { Streetwise: 8 }, dignitas: 0, date: 14, open: ['feud'] },
  steps: [ { id, type, ... } ],
  rewards: { xp: { Scribing: 700 }, papers: ['ledger-leaf'], rep: { pompeian: -5 }, dignitas: 2,
             unlocks: ['grain', 'aerarium'], items: { bread: 1 }, kit: ['montefortino'], gold: 60,
             flags: { 'treasury-short': true }, calendar: 19 },
  milestone: 19,              // or rewards.calendar: the story date set on completion
  close: 'I did not know then …',   // Commentarii page (first person)
  hook: 'A second letter was waiting under my door.',
}
```

- Dignitas defaults to the tier (Tiro 1 … Legatus 5, `none` 0) unless `rewards.dignitas` is given.
- Lines may carry a history tag: `'[H:decree] On 7 January the Senate …'`. The key must be an ID in
  `FACTS.md`; the tag is stripped for display (`plainLine`), and `speak()` labels sourced lines
  "History".

### Step types

| type | Fields | Advances when |
|---|---|---|
| `talk` | `npc`, `lines` (speak() order: speaker, Lucius, speaker…), `reply?` | Continue tapped |
| `scene` | `npc`/`at`, `lines` | Continue tapped |
| `reach` | `site` (a world site or registered place) or `x, z, name`; `radius?` (4) | Lucius arrives (Go) or is within the radius |
| `item` | `need: { item: n }`, `npc`/`at`, `consume?` (true), `give?` | The bag has the items (they are taken) |
| `choose` | `prompt`, `options: [{ id, label, flags?, rep? }]`, `npc`/`at` | An option is picked: `quests[id].flags[stepId] = optionId`, option flags set globally, rep applied |
| `card` | `title`, `text`, `date?` | Continue on the full-screen card (date header in Roman + English) |
| `minigame` | `game` (registry.js id, or a built-in street game id), `at`, `skill?` (sets the tier) | `{ status: 'won' }` |
| `boss` | `boss` (registry.js id), `at` | `{ status: 'won' }` |

Every step may also carry `hint` (quest strip text), `flags` (set on completion), `grant`
(`{ xp, items }` paid when the step is passed: in-quest XP and a household's food, separate from
the fixed `rewards`) and `at`/`npc`.

- `talk`/`scene` `lines` may also be `[speaker name, line]` pairs for scenes with several voices
  (`speak()` takes a name per line; lines named `Lucius` show as his replies).
- A `choose` option with `vow: id` makes that vow (`vows.js make`, paid in coin) when picked. It
  is listed only once the vow is learned and greyed while it can't be made (level, coin, amends).
- `close` may be a function of the save (`Q.closeText(s, q)`), for a Commentarii page that
  depends on a choice (the reading of the Lemures).
- `advised` (a combat level) and `advice` (one line) on a quest: the Journal shows
  "Advised combat N", and the advice when the player's combat level is below it.
- `rewards.vows`: vow ids learned on completion (`vows.js learn`).

### Engine API (`quests.js`)

`available(s, reg?)`, `start(s, id)`, `current(s, id)`, `advance(s, id, result)` →
`{ ok, done, step, next?, rewards? }`, `complete(s, id)` → rewards summary or `null` if already done,
`flag(s, key, value)`, `getFlag(s, key)`, `missing(s, q)` (reasons: quest, skill, dignitas, date,
open), `nextBest(s)` (in-progress first; then story before recollections, earliest date, lower tier,
most quests opened), `commentarii(s)`, `bySeries(s)`, `dignitas(s)` (stored + legacy: grain story 1,
each finished Feud chapter 1), `stepPlace(step)`, `plainLine(line)`, `tierXp`, `tierDignitas`,
`stepTypes`, and calendar re-exports `dateLabel`, `romanDate`, `englishDate`, `day`. Every function
takes an optional registry as its last argument (tests pass their own).

**Calendar rule.** The story date moves only when a quest with `milestone`/`rewards.calendar`
completes, and only forwards; recollections never move it. Starting a quest never moves it.

### Tier XP bands (linter)

Tiro 300–600, Miles 1,000–2,500, Optio 3,000–6,000, Centurio 8,000–15,000, Legatus 20,000–40,000
(total fixed XP across skills). Tier `none` has no band.

### The linter (`tests/quests.test.js`)

Over every `quests/*.js` except `index.js`: ids unique and well formed, series known, tier valid,
date 1–355, step ids unique, step types known, every `npc`/`at`/`site` exists in `world.js` sites or
residents or `registry.js places`, items/kit/skills exist, XP within the tier band, required quests
exist, no requirement cycles, every `[H…]` line has a FACTS.md key. Places registered with
`registerPlace` must be registered by a module the quest file imports.

## The Hearth (W6b: `quests/hearth.js`, `hearth-view.js`)

- **birds** (3.3, 7 Jan, Miles, requires `morning-call`): title card and Aquila at `treasury-steps` (by the Temple of Saturn),
  reach the `auguraculum` (on the Arx, -130, -67), the augur's scenes, the sacred chickens at
  `coops` (game `birds-chickens`: W4's `chickens` fed W3's testimonies and coops, ids `l r b`,
  answer Zoilus + the right-hand coop), accusation, ruling, the sign, the augur, the vow card.
  Rewards: Pietas 1,200 (+100 in-quest), Streetwise 300 (+100), Oratory 300, 60 d, unlock
  `pietas`, vow `jupiter`, flag `dolphin-soft-coin`; the story date moves to 7 Jan.
- **beans** (3.4, 9 May, recollection, Miles, requires `open-door` and `pietas` open, advised
  combat 8): the page out of order and Publius Minucius at `fuller-house` (593, -232), the rite
  (game `beans-rite`, +300 Pietas), two flatbreads (`grant`), the optional vow at
  `pits-shrine` (628, -218), the boss `lemures` at `puticuli`, then "What did you see?"
  (`pious`/`plain`, flag `lemures-reading`; the Commentarii page opens with that reading).
  Rewards: Pietas 1,500, Brawling 800, 60 d, the paper `chief-ledger`; the calendar never moves.
- `hearth-view.js` registers the `lemures` boss for the runner: `vowMods` is
  `lemuresVowMods(s)` (vows.js `{ damage.drain, accuracy }` → lemures-data `{ drainMul, accMul }`),
  a broken obligation lapses the vow in vows.js, a win fulfils it (`endFight`), and a loss (or
  leaving) wakes Lucius at the Esquiline gate (lemures-data `wake`); the quest stays on the
  fight step, so Go starts it again. Lemures kills: `s.collection.lemures.kills` (bad-luck
  protection for the Shroud pieces). The Eat button in the fight eats the best food in the bag.
- The people and props (augur, pullarius, Pudens, Zoilus, Corax, Cominia's stall, three coops,
  the fuller's house, the shrine) are art.js persons, recoloured and merged with the props into
  one mesh per cluster (3 draw calls). Standing still at a Hearth step's place opens it.

## Registries (`registry.js`)

- `registerMinigame(id, { create(opts), tick(st, dt), input(st, cmd, …args), info, draw?(ctx, st, w, h,
  opts), pointer?(st, 'down'|'move'|'up', x, y, w, h), key?(st, key, down), height? })`. `create`
  receives `{ level, s }` and returns a state with `status` ('play' | 'won' | 'lost'), `time`,
  `limit`, `score`, `need`. `info = { goal, touch, keys, fact, source }`. `minigames-ui.js play()`
  hosts registered games (a generic canvas host) as well as the built-in street games.
- W4's slice games are registered by `quests-view.js` (`registerAll(registerMinigame)` from
  `slice-games.js`); games with `impl.ui` are played through that module's own `play()`.
- `registerBoss(id, { name, start(ctx) })`; `lemures` is registered by `quests-view.js` and calls
  `lemures-view.js startLemures({ vow, vowMods, onWin, onLose })`; `ctx = { s, view, step, vowModifiers(ctx), onEnd(status) }`;
  `start` returns a stop function.
- `registerPlace(id, { name, x, z })` for quest places that are not world sites. Prefer adding real
  sites to `world.js` (the Go arrow's distance label and the map use sites).
- `registerPaper(id, { name, kind, text, date? })`: the text read in Journal → Papers.

## The runner (`quests-view.js`) and main.js hooks

`questsStage(s, view, deps)` returns `{ hud, fasti, talk, advance, act, frame, journal, begin, run,
next, followed, card }`. main.js calls (each line marked `// M1 hook`): `m1.hud($('#quest'))` in
`hud()`, `m1.talk(n)` first in `talk()`, `m1.act(a, k, extra)` in `act()`, `m1.advance()` for the Go
arrow, `m1.frame(dt, running)` in the loop, `m1.journal(html)` for the Journal. The followed quest is
`s.focus = 'q:<id>'` (Journal → Follow/Begin, or `data-act="follow q:<id>"`). Actions:
`m1 begin|next|run|follow <id>`, `m1 choose <id>:<option>`, `m1 tab quests|commentarii|papers|standing`,
`m1 paper <id>`, `m1 vow <id>`, `m1 amends <id>`.

On completion: a toast with the rewards, then the close line as a Commentarii page (dated), then the
hook as a second card.

## Journal

Tabs over the existing quest journal: **Quests** (the default), **Commentarii** (closing lines of finished
quests as dated diary pages; recollections marked "written out of order"), **Papers** (s.papers; tap to read),
**Standing** (Dignitas, reputation, city mood note, vows with Favour; make or amend a vow at a temple).

**Quests tab (questlog round, OSRS quest-helper style; `quest-status.js`, rendered in `quests-view.js`).**
- A "Current quest" / "Next best quest" card (`.nextBest`) with one button: Begin, Follow or Open quest log.
- Every registered quest by series, one row each (`.qRow.ql`), colour-coded and never by colour alone:
  green ✓ Done, yellow ◐ In progress, red ○ Not started (can start; a Begin button), red ✕ locked (dashed).
  Tap a row (`m1 log <id>`) for its log.
- "Hide quests I can't start yet" (`m1 hide`): localStorage `rometerra-quests-hide`, not the save.
- The older storylines (grain story, The Feud, errands, contracts, witnesses) sit under a fold,
  `#otherWork` ("Other work"), open by default, a close remembered in localStorage `rometerra-quests-other`.
- **The log**: not started → "You can/can't start this quest", requirements with ✓/✕ (quests, skills with your
  level, Dignitas, date, gates with the quest that opens them), "Good to have" (items its steps ask for, advised
  combat), where it begins, Show on map. Started → `Next: <hint>` with the place and distance, Go or Follow,
  Show on map (`m1 map <id>`: main.js `mapAct('questpin')` focuses the step's pin, else drops `m1:show`), then
  the steps: done ✓ struck through, current ▶ highlighted, the rest dimmed (same consecutive text folds).
- **HUD**: `#questNow`, a 44 px log button at the left of the quest strip (`m1 now`), opens the followed (else
  in-progress) quest's log. Hidden when there is none and during the First Day.
- Pure API (`quest-status.js`): `questStatus(s, q)`, `requirements(s, q)`, `questList(s, { hideLocked })`,
  `questLog(s, q, hint)`, `currentQuest(s)`, `tally(s)`, `look`, `unlockedBy(key)`, `startStep(q)`.

## Testing tools (`dev-tools.js`, Settings → Testing · quests)

Only with `?dev=1` in the URL (`devMode()` in quests-view.js). Per quest: **Complete** (`devComplete`: passes
every step through `Q.advance`, first non-vow choice, won games and bosses, items supplied, so rewards, flags,
unlocks and the calendar are the engine's), **Skip to** (`devSkipTo`: completes `prereqs(id)` in order, meeting
each one's requirements with `devMeet`: skill XP to `xpFor(level)`, gates unlocked, date, Dignitas, Brawling up to
the advised combat, step items; then starts and follows the quest), **Step N** (`devJump`, 1-based) and **Reset
quest progress** (two taps; `devReset`: quests, papers, unlocks, flags, Dignitas, rep, vows, calendar; skills, bag
and coin stay). Every one sets `s.flags.dev = true`. Nothing quest-related is sent to the multiplayer server.

## Fasti strip

`#fasti`: the story date in Roman form and English, in a bottom corner (questlog round): phones bottom-right,
just above the quest strip (portrait and landscape); desktop bottom-left (below the chat log, which sits at
112 px). Clear of the online badge, chat, minimap, joystick and tab bar (tests/questlog.js checks the boxes).
While a recollection is followed it shows that page's date, dimmed. Hidden on the title screen, in flyovers,
interiors, duels and during the tutorial.

## Vows (`vows.js`)

The spec §8.3 table (`vows`: Mars 10, Apollo 15, Vesta 25, Carna 25, Juno Sospita 35, Neptune 30,
Dis Pater 45, Jupiter (minor) **5**, per the M0 model). Level requirements are data
(`setVowLevel(id, lv)`). Costs 1–6 denarii per vow (Jupiter 1), or an offering from the bag (`libum`,
`beans`, `lamp`, `wine`, `oil`, `rattle`). API: `learn(s, id)` (quests teach vows), `blocked(s, id)` → reason or `''`,
`make(s, id, offering)`, `beginFight(s, t)` → `fight` with `fight.event({ type, t, … })` → `'kept'|'broken'|'none'`,
`endFight(s, fight)` (kept: +2 Favour), `amends(s, id)`, `favour(s, id)`, `vowModifiers(s, { fight? })`
→ `{ id, damage: { close, reach, missile, fire, night, drain, venom, flood, fear, slow }, accuracy }`.
Events: `tick`, `retreat`, `missile-hit`, `lamp-out`, `swap`, `niche-pass` (`offered`), `chat`/`signal`
(`phase: 'shade'`), `exchange` (`first`), `dry` time via `tick`'s `dry`. Breaking a vow: protection
lapses, Favour −10, amends owed (one more offering's worth).

## Gear tiers (`gear.js`)

Every kit item has a tier (spec mapping; the rest by material) and a requirement: Brawling (Missile
for missile weapons) at 1/5/10/20/30/40/50; boss uniques 30 (the Lemures set 10, tuned for the slice). Shown in item details (`rating()`) and as
warnings in Equipment; never blocked. New pieces (Titus's outfitter; also quest rewards via
`rewards.kit`): Leather cap (T1), Montefortino helmet (T2), Bronze pectorale (T2). The hide jerkin
already existed. The 3D portrait draws them with the default head/body colours for now.

## City mood (`city-mood.js`)

`cityMood(s)` → `{ id: 'normal' | 'flight', crowd, traffic, shops, events, extras }`. `flight` while
flag `rubicon-news` is set and quest `open-door` is not done: crowd and traffic × 0.35, two thirds of
stalls shut (`stallOpen(mood, i)`), street events off (hooked in `civic.js`), extras listed for W6
(nervous knots, soldiers at the Forum and gates, rumour-mongers, looters). `scaled(cap, factor)`
applies a factor. Ambient people, traffic and stalls are client-side, so moods can differ per player;
real players, server rivals, Cacus and shared events are never thinned. **Rule for later group
content:** a party uses the busier mood of its members (`busier(a, b)`), so nobody empties a friend's
city.

**Wiring (W6a, `ink-view.js`).** While `cityMood(s).id === 'flight'`: the traffic sim's caps and wants are
multiplied by `mood.traffic` (`traffic.js` `sim.density`; the surplus goes indoors at once, near or far), the
street crowd by `mood.crowd` (`art.js` street life `density`, a fixed golden-ratio spread), shops with goods for
which `stallOpen(mood, i)` is false (i = index in `world.js shops`) get a shutter across the door (one instanced
mesh) and refuse to sell (`text.mood.flight.notice`), street events are off (`civic.js`), and the extras
`gellia`, `levy`, `levy-gate`, `looter`, `knot` (world sites, hidden otherwise) stand about with the
`text.mood.flight` lines. The rider `mettius` stands in the Forum between *Seven Copies* and *News from the
Rubicon*. The flag `rubicon-news` is set as the rider speaks (step flag), so the city empties during the scene;
finishing *The Open Door* restores everything and shows `text.mood.restore`. Multiplayer figures
(`multiplayer.js`), server rivals, Cacus and shared events are never touched (tests/m1-mood-mp.js).

**Multiplayer rule (binding for later group content).** Ambient density is a per-player view. When parties,
raids or shared instances arrive, a group uses the **busier** mood of its members, `busier(a, b)`: nobody ever
empties a friend's city, and a player in flight who joins a normal friend sees the friend's normal street for as
long as they are grouped. Moods never change anything that is shared (players, rivals, bosses, events).

## The opening and Ink and Wax 1.1–1.3 (W6a)

`quests/ink-and-wax.js`: `prologue` (act1, none, 5 Jan), `morning-call` (ink, Tiro, 6 Jan), `seven-copies`
(ink, Tiro, 7 Jan; needs `birds` and Scribing 5), `rubicon` (act1, none, 14 Jan; unlocks `feud`), `open-door`
(ink, Miles, 18 Jan, milestone 19 Jan; needs Streetwise 8; unlocks `grain`, `aerarium`; flag `title:
'junior-scriba'` shown in Skills). Papers: `letter`, `rent-receipt`, `decree`, `ledger-leaf`, `count-tally`.
Consequence flags: `tribunes` (`told` | `silent`, with Pompeian/Caesarian rep), `gang` (`oratory` |
`brawling`), `treasury-short`.

Runner additions used here (generic, `quests-view.js` / `quests.js`): talk and scene lines may be
`[speaker, text]` pairs (several voices; `speak(…, who)`); a choose option may carry `reply` lines shown before
the story moves on; steps may carry `data` (fed to a slice mini-game's `create`), `xp` (in-quest XP, paid when
the step completes; options too), `wait: 'intro'` (held until the First Day's lessons end) and `kind` (card
style; `lamp` for the Aerarium). A quest may carry `page`, the longer Commentarii page (the `close` stays the
line on the completion card). After a quest's last card, the next best quest is begun and followed if nothing
else is (`onward()`), so the strip and Go always point at the story.

The new game: Begin on a new journey shows the prologue's title card and the rent scene instead of the first
flyover (its caption has the Rubicon already crossed); the thirteen lessons and their flyovers run as before
with `text.prologue.lessons` hints and lines; Flavia's lesson is the round of twelve letters; the last lesson is
following *The First Day*; then Flavia gives the letter for Aquila and *The Morning Call* begins.
`ink-view.js` registers the boss `red-crew` (the crew on the steps of Saturn: Oratory 5 passes, or a short
fight on `brawl.js strike()` against Ursus). The Aerarium is a lamplit card plus the count mini-game, played
at the treasury door (`aquila-saturn`), not a 3D interior.


### Story flow fixes (F3, after the blind review)

- **Eight Addresses** (`warnings`, act1, none, 15 Jan, milestone 17 Jan; needs `rubicon`; `open-door` now needs
  `warnings`): Flavia's eight addresses and seven warnings, walked through the emptied city (mood `flight` the whole
  way): a house on the Sacred Way with its lamps lit, a senator's wife on the Palatine who will not leave (a choice:
  leave it or read it to her), a steward packing a great house in the Carinae, a looted insula in the Subura (the
  `looter` extra stands by it), a shut house on the Quirinal kept by its old porter, and the eighth address, Aquila's door, where Hilarus passes on the summons for the
  night of 18 Jan. Places `house-sacra`, `house-palatine`, `house-carinae`, `house-subura`, `house-quirinal` (`warningPlaces`). Lines
  in `text.wiring.warnings`.
- **Chaining**: when a story quest finishes and nothing else is followed, the next best quest is started and
  followed at once (before the completion cards), so the strip, Go, its tooltip and the resume card never fall back
  to a public contract between beats; its first step runs after the cards. A page or card step has no place: no
  range label and no arrow (`questIdle`). After the whole slice (`sliceIds`) the end-of-opening card shows once
  (flag `opening-end`) with buttons for the grain story and The Feud.
- **Litter**: Go to a story step more than 400 m away offers *Walk* (default) or *Hire a litter* (1 d, 2 d past
  800 m): a short fade, then Lucius is set down at the door (no Athletics for the ride).
- **First Day**: the four courier stops are deliveries (three letters each; `text.wiring.deliveries`): on arrival
  a *Hand over letters* button, then the recipient's line in the speech panel. Two flyovers only (after the Subura
  and the Capitol deliveries, `tutorialFlights`); none after the minimap lesson; all seven stay in Replay flyovers.
- **The crew on the steps**: the fight takes input (`brawl`, `brawlTick`, `brawlInput` in `ink-view.js`): Strike
  while Ursus is open, Duck his 1.3 s wind-up for a sure counter; striking into the wind-up lets the blow land.
- **Veterans** (a save without `opening`): the First Day is marked done (no rent scene), the opening's quests dated
  before the calendar are recollections (`recalled`): the Fasti shows their own date dimmed and the calendar never
  moves back; the Morning Call card opens with the recollection frame; the resume card and the Journal say
  *New story · Ink and Wax*.
- Step `grant: { asses }` pays coin (Aquila's two sesterces = 8 asses, with a toast line `step.paid`).

## Mini-game guidance

Every slice mini-game (`slice-games.js`) gets the same guidance layer, with no change to its rules, timers or
miss limits (Cameron, 19 Dec: "way more indication ... especially for the first time doing a puzzle").
New games (M2's ink2-games: road, greek cipher, bearers, auction, hide, inventory, petitions) follow the same
contract.

**What the player sees**
- **First-time card**: before a game's first play, a card over the paused game: a title, 2–3 lines, a small
  tap or drag picture, the keys on desktop, and *Start* (Enter or Space also close it). A game with two halves
  has a card per half (`chickens` and `chickens:feed`, shown when the cage opens).
- **First move, first play only**: a pulsing yellow outline on the first thing to tap and a ghost hand that
  glides in and taps it (or presses and drags, for a drag), every 2.4 s until the player's first touch.
  Two-step moves (`from`) show both taps. Reduced motion (`body.still`): the hand stands still on the target.
- **Hints, every play**: the yellow outline on `nextHint(st)` after 15 s with no input, or straight after two
  wrong moves in a row. It stays until the player makes progress (the score rises or the hint moves on).
- **?** in the HUD reopens the card (the game pauses under it).
- What was seen is kept in localStorage `rometerra.guide` (`{ seen: { [helpKey]: true }, off }`), never in the
  save, so old saves are untouched. `off: true` turns the whole layer off (the scripted playtests set it through
  `tests/guide-off.js`).

**What a game exports** (beside its rules, in its logic module, pure and Node-testable)
- `help(st) -> { key, title, lines: [2–3 short lines], picture: 'tap' | 'drag', keys }`: the card. `key` names
  what was seen (usually the game id; `'id:half'` for a second half).
- `nextHint(st) -> { id, kind: 'tap' | 'drag', at?, to?, from? } | null`: the next correct move, computed from
  the state alone. `id` is a region id from the game's UI layout (the same regions that take taps), `at`/`to`
  are points in the game's own units inside that region (a spot in a field, a drag's start and end), `from` is
  a region to tap first (pick, then place). `null` when there is nothing useful to show (the game is over, the
  lamp is out). It must be a legal, non-losing move: following hints alone should win.
- `wrongs(st) -> [st.last values]`: the outcomes that count as a wrong move (a rise in `st.misses` always does).
  The layer clears `st.last` before each input and reads what the input set, so a game only has to keep
  setting `st.last` as it already does.

In `slice-games.js` each game object carries `nextHint(st)` and `wrongs`; the module exports `help`,
`nextHint` and `wrongs` dispatchers.

**How the UI draws it** (`guide-ui.js`, pure half `guide.js`)
```js
import { guide } from './guide-ui.js'
const g = guide(st, { mount, engine, help, nextHint, wrongs, point, idleMs })
const stop = panel(st, { ...opts, engine: g.engine }) // minigames-ui.js play()
g.attach() // adds the ? button and opens the card if this game is new to the player
```
`guide()` wraps a `minigames-ui.js` engine: `tick` pauses under the card, `draw` paints the outline and the
ghost over the game, `down`/`key` note activity and wrong moves. `point(st, region, p, w, h) -> [x, y]` maps
a hint's game-unit point to canvas px (the slice games: the wax for `copy`, the field for `posting` and the
yard). `idleMs` (or `window.__guideIdleMs`) shortens the idle wait for tests; the bench takes `?idle=ms`.
The canvas exposes `canvas.guide = { card, ghost, hint, why: 'idle' | 'wrong', target }` for tests.

**Per game (M1)**
| Game | Card | `nextHint` | Wrong moves |
|---|---|---|---|
| salutatio | tap a caller, then their door | the selected caller's door (`from` the caller); then the right place for Lucius | `wrong` |
| copy | drag from the gold ring; flag the other hand | drag on from where the ink stops, to the end of the stroke; the odd line while copying it | `same` |
| posting | tap a board; the desk for more; run at a tough | the desk when empty-handed; a board being torn; else the nearest empty board | none (idle only) |
| count | open a line, tap each stack, Enter; Trim; the short line | next uncounted line; next lit stack, else Trim, else Enter; a short line counted right | `dark`, `matches`, `recount` |
| chickens | read every page, pick a name and a coop | ▶ until every page is read; the augur's Hint; then the feeder, the coop, Name them | `wrong`, `choose` |
| chickens:feed | throw grain by the white hens | the hungry hen furthest from the fed birds | none (idle only) |
| rite | tap what glows | the next due action | `miss` |

Tests: `tests/guide.test.js` (each `nextHint` from fresh and mid-game states, following hints alone wins every
game with no wrong move, the store and the trigger) and the WebKit playtest `npm run guide` (`tests/guide.js`:
card on the first play only, ghost and outline drawn, idle hint, two-wrong hint, ? reopens; screenshots to
`~/tiro/assets/rome-game/guide/`).
