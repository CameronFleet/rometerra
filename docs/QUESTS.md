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
  - **Metalwork (M2-W4)**: the Velabrum forge (`sites.forge`, `workshop.Metalwork = 'forge'`). All
    crafting numbers live in `ladders.js` (M2-W1's tables): `LADDERS` ([level, inputs, XP, seconds,
    first-make XP]), `NODES` (gathering), `IMPORTS`, `SALE`, `SELL` (Titus's 20-an-hour cap, the Domus
    and Insula rests), `USES` (hooks: lantern light, antidote cures, ration stamina, mould hint,
    savillum double offering), dents (`dent`, `mend`, `smithFee`). Saves: optional `made`, `sales`,
    `kit.dents`, `kit.under`.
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

**The First Day (clarity round, 21 Dec 2026).** While `beginner(s)` (tutorial.js: a new journey whose First Day
isn't done and that has nothing else started) the Journal is one card, his current quest, with no tabs and no other
quest named; its "Next" is the lesson's own hint (`hintOf`), so it never contradicts the strip. *Leave tutorial* stays.
The map shows only the round's places (`dayOnly` in main.js) until *Show the whole map* or a search. Older saves are
never beginners and see everything they had.

**Quests tab (questlog round, OSRS quest-helper style; `quest-status.js`, rendered in `quests-view.js`).**
- A "Current quest" / "Next best quest" card (`.nextBest`) with one button: Begin, Follow or Open quest log.
- Every registered quest by series, one row each (`.qRow.ql`), colour-coded and never by colour alone:
  green ✓ Done, yellow ◐ In progress, red ○ Not started (can start; a Begin button), red ✕ locked (dashed).
  Tap a row (`m1 log <id>`) for its log.
- "Hide quests I can't start yet" (`m1 hide`): on by default, so nothing later is named before its time;
  localStorage `rometerra-quests-hide` ('0' when turned off), not the save.
- The older storylines (grain story, The Feud, errands, contracts, witnesses) sit under a fold,
  `#otherWork` ("Other work"), open by default, a close remembered in localStorage `rometerra-quests-other`.
- **The log**: not started → "You can/can't start this quest", requirements with ✓/✕ (quests, skills with your
  level, Dignitas, date, gates with the quest that opens them), "Good to have" (items its steps ask for, advised
  combat), where it begins, Show on map. Started → `Next: <hint>` with the place and distance, Go or Follow,
  Show on map (`m1 map <id>`: main.js `mapAct('questpin')` focuses the step's pin, else drops `m1:show`), then
  the steps: done ✓ struck through, current ▶ highlighted; later steps are only counted ("3 more steps to come").
- **HUD**: `#questNow`, a 44 px log button at the left of the quest strip (`m1 now`), opens the followed (else
  in-progress) quest's log. Hidden when there is none and during the First Day.
- Pure API (`quest-status.js`): `questStatus(s, q)`, `requirements(s, q)`, `questList(s, { hideLocked })`,
  `questLog(s, q, hint)`, `currentQuest(s)`, `tally(s)`, `look`, `unlockedBy(key)`, `startStep(q)`.

## Notices (`notices.js`)

The quest-complete line (`notify(msg, 5200)`), level-ups (`#stamp`), the storyline card (`#dispatch`) and the street
name (`#viaCard`) take turns in one queue, `notices.push({ id, secs, show, hide, valid? })`: one on the screen at a
time, shorter while others wait, held while a story card or a panel is open. Small everyday notices don't queue.

## Testing tools (`dev-tools.js`, Settings → Testing · quests)

Only with `?dev=1` in the URL (`devMode()` in quests-view.js). Per quest: **Complete** (`devComplete`: passes
every step through `Q.advance`, first non-vow choice, won games and bosses, items supplied, so rewards, flags,
unlocks and the calendar are the engine's), **Skip to** (`devSkipTo`: completes `prereqs(id)` in order, meeting
each one's requirements with `devMeet`: skill XP to `xpFor(level)`, gates unlocked, date, Dignitas, Brawling up to
the advised combat, step items; then starts and follows the quest), **Step N** (`devJump`, 1-based) and **Reset
quest progress** (two taps; `devReset`: quests, papers, unlocks, flags, Dignitas, rep, vows, calendar; skills, bag
and coin stay). Every one sets `s.flags.dev = true`. Nothing quest-related is sent to the multiplayer server.

## Fasti strip

`#fasti`: the story date in Roman form and English (moved in the clarity round: bottom-right it covered Eat and job
buttons): phones top-left under the health bar and online badge, in landscape one line beside the health bar;
desktop bottom-left (below the chat log, which sits at 112 px). Clear of the online badge, chat, minimap, joystick and tab bar (tests/questlog.js checks the boxes).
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
flyover (its caption has the Rubicon already crossed); the lessons and their flyovers run as before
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
- **First Day**: the three courier stops are deliveries (four letters each; `text.wiring.deliveries`; the baths'
  has a `choice`, `m1 letter baths:<id>`). `s.intro` is an index into `lessons`, so the old third stop (`quay`) stays
  in the list marked retired and is stepped over; a save stopped there goes on to the Capitol. On arrival
  a *Hand over letters* button, then the recipient's line in the speech panel. Two flyovers only (after the Subura
  and the Capitol deliveries, `tutorialFlights`); none after the minimap lesson; all seven stay in Replay flyovers.
- **The crew on the steps**: fought in the street on `arena.js` (see *Local fights* below). The old Strike/Duck panel
  rules (`brawl*` in `ink-view.js`) are no longer used by the quest.
- **Veterans** (a save without `opening`): the First Day is marked done (no rent scene), the opening's quests dated
  before the calendar are recollections (`recalled`): the Fasti shows their own date dimmed and the calendar never
  moves back; the Morning Call card opens with the recollection frame; the resume card and the Journal say
  *New story · Ink and Wax*.
- Step `grant: { asses }` pays coin (Aquila's two sesterces = 8 asses, with a toast line `step.paid`).

## M2 (W3): Athletics, Pietas training, vows complete

| File | What |
|---|---|
| `tuning.js` | `TUNE`: every Athletics/Pietas number (W1's "Numbers for M2"), stamina, vow obligations. |
| `stamina.js` | `createStamina`, `stepStamina`, `dodge`, `pace` (tired jog 0.72), `runningNow`. Never blocks walking. |
| `courses.js` | Circus lap (unlock key `athletics-laps`, W7 grants it in 3.1) and Campus course (Athletics 10): `start`, `step`, `finish`, `courseXp`, `best`. Bests in `s.athletics.best`. |
| `shortcuts.js` | The seven shortcuts (ids as `docs/progression/shortcuts.csv`, words from `text-ink2.js`), `open`, `missing`, `requirement`, `plan` (the walk planner), `crossingXp` (first 10 x level, then 8; `s.athletics.crossed`), `lift`, `along`. |
| `pietas.js` | Six Subura compita + two more (`crossroads`), `offer` (5 s rite in the view, then the shrine rests 60 s; `s.pietas.rested`), daily Favour, temple rites (`temples`, `riteStart`, `riteDone`, `riteXp`, festivals of the story calendar). |
| `vows.js` | Adds `arenaShrines` (Cacus altar, the pits, Lacus Curtius), `teachers` (unlock keys `vow-mars`, `vow-apollo`, `vow-vesta`), `teach`, `change`, `cost` (Favour 25: 1 d off), `watch(s, ctx)` (a fight's watcher: `hurt`, `heroStrike`, `foeStrike`, `move`, `weapon`, `fire`, `relight`, `tick`, `change`, `end`), `current()`, `hooks.shrine`. |
| `skills-view.js` | The stage: stamina bar, vow and course chips, action prompt, map pins (filters `shortcut`, `training`), traversal, courses, shrines. `window.__skills` for playtests. |

Vows are watched in field.js (local rivals), street-view.js / brawl.js (the Feud brawls), boss.js (Cacus; protection offline only, the server rolls online damage) and lemures-view.js (the arena altar, `fight.vow(id)`). Save keys `athletics` and `pietas` are optional (save-v3.js `m2Keys`).
## M2-W6: The Doors of Saturn (1.7), the Aerarium vaults, the 'arrival' mood

**Files.** `aerarium.js` (pure: plan of the vaults, hiding spots, beats, shots, the turn-based fight),
`aerarium-view.js` (the 3D interior on the city's renderer, the staging, the `vault-thief` boss, the arrival pickets,
`window.__aerarium`), `doors-games.js` + `doors-games-ui.js` (fallback mini-games `hide` and `inventory`), the quest
block at the end of `quests/ink-and-wax.js` (marked), `city-mood.js` ('arrival'), `ink-view.js` (arrival extras).
One main.js line (`// M2 hook (W6)`). Tests: `tests/aerarium.test.js`, `tests/m2-doors.js`, `tests/m2-mood-mp.js`.

**The vaults.** Under the Temple of Saturn's podium: a vestibule behind bronze-faced doors, a barrel-vaulted
corridor, three bays (gold; silver; the third bay = M1's count, with the drain grating), the Senate's decrees, the
priests' oil store. Place `aerarium` (registry.js, by Aquila's spot). Any quest step with `at: 'aerarium'` is played
inside while Lucius is within 12 m (Go walks there); the city's render call draws the vaults instead. While inside, the
HUD is hidden except the speech panel, cards and toasts; an idle bar offers Continue (`m1 run <quest>`) and Leave.
Outside the quest: Aquila at the treasury offers "Down to the vaults" once `aerarium` is unlocked (`m1 aerarium`),
emptied after 1.7. Dev: `?aerarium=1` (visit), `?doors=1` (sets up 1.7 on the save: dev only).

**Staging.** `beat(stepId, { line, speaker, hid })` picks the shot and props from the step on screen, the speaker
in the panel and the line being read (Metellus or the voice → the shot outside the doors; the breach's third line
opens the doors; the drain's fifth line takes Aquila down). Cutscene beats (`summons`, `standoff`, `keys`,
`threat`, `breach`) are letterboxed with a slow camera move. Inside the doors Caesar is only the voice outside;
he is drawn in the arrival film and in the street (below).

**Engine additions (generic).** A step may carry `when: { step, in | not }` or `when: { flag, in | not }` (passed
over unless it holds), and a mini-game step `keep: key` records the game's `result(st).flags[key]` (a scalar) under
the step id. `quests-view.js` passes `ext.result(st).flags` to `advance`.

**Mini-game contract (W5's `hide` and `inventory` replace the fallbacks: `registerFallbacks` skips registered ids).**
`create({ level, s, data, random })`, `tick`, `input`, `info`, `help: { goal, touch, keys }`, `nextHint(st)`,
`result(st) → { won, flags }`; no clock (Cameron's direction).
- `hide`: `data = { places: text-ink2 doors.hiding (id, name, text, safe, why), help }`. Won when the ledger is
  hidden; `result(st).flags.place` = the place id (step `keep: 'place'`). The quest plays `search` if that place is
  safe, `found` if not (`doorsUnsafe`). W5's ids must be doors.hiding's ids for the found branch.
- `inventory`: `data = { lines: doors.count.lines, totals, tally, barks, help, wrong, ledger: { gold3: 48, sacks3: 25 } }`.
  Won when every line is called right; lost after 3 wrong calls (step `lose` = countWrong).

**The fight** (`vault-thief`, step `fight`): turn by turn on `brawl.js strike()` (`thiefFight`, `thiefInput`): each
turn the thief is open or drawing back; Strike when open, Duck the swing for a sure counter. No clock. After two lost
fights a skip ("Let the soldiers deal with him") finishes the step.

**Arrival mood.** `cityMood(s)` is `arrival` while quest `doors` is started and not done (flight still wins first):
crowd and traffic × 0.5, one stall in three shut (`text-ink2 mood.arrival.notice`), street events off; out: the
picket (world site `picket`, Caesar's soldier in the Forum), `gellia` (rumour lines) and `knot` (crowd lines), and a
merged mesh of soldiers at the Forum, the treasury door and the Porta Fontinalis with the Thirteenth's standard
(LEG XIII), one livery (red tunics and cloaks, red shields with gilt rims: `LIVERY`, `legionary()`). Their lines are
`mood.arrival.soldier` + `orders`. When it ends, `mood.restore`. Per player; `busier()` ranks normal > arrival > flight.

**Caesar** (Cameron, 19 Dec): world site `caesar` at (-34, -2) by the treasury, out only in the arrival mood, with
his twelve lictors (fasces) in two files and a guard of three (merged, `escortParts`). Talk to him: one of
`mood.arrival.caesar.lines`. His model is `person('caesar')` in art.js: laurel wreath, red paludamentum pinned at the
left shoulder, muscled bronze cuirass with pteruges, the red sash, a lean face, the crown bare. The wreath in 49 BC
and his walk into the Forum are licence (fact `caesarLooks`).

**The arrival film** (`arrival-film.js` pure: shots, cameras, staging, music; `arrival-film-view.js`: drawn on the
city renderer with `view.sweep`). Plays once per player when 1.7 begins (step 0 or 1 only, so an old save part-way
through is not interrupted), remembered as `s.quests.doors.flags.film = 'seen'`. Five shots, 60 s, each with a
Charon voiceover clip (`assets/narration/arrival-<id>.mp3`, Gemini TTS) and its caption from `text-ink2 arrival.film`:
`news` (a rider down the Via Sacra), `exodus` (the Pompeians leaving up the road to the Porta Fontinalis with carts),
`march` (the Thirteenth through the Porta Capena arch, four abreast: horsemen, LEG XIII standards and the eagle,
136 legionaries; a music swell and marching drum on `sound()`), `caesar` (a close-up, then his lictors and guard,
his men lining the way, townspeople hurrying off), `treasury` (his pickets on the steps, Caesar holding court).
One InstancedMesh per kind. Skip button or Escape ends it at once; the body has `flying` (HUD hidden) while it runs.
Dev: `window.__arrivalFilm` (`seek(t)`, `cam = { eye, aim }`, `shot`, `calls`).


## M2 (W7): the series wiring

| File | What |
|---|---|
| `quests/ink-and-wax.js` (M2 block) | 1.4 `formiae`, 1.5 `bearers`, 1.6 `auction`, 1.8 `lepidus`; places (`ink2Places`), papers (`paperIds2`), W5's games registered (`ink2Games` ids, plus `formiae-road`, which takes one ration). 1.7 `doors` is W6's record (above), gated here by `auction` and `muster` plus Brawling 20, Scribing 28, Streetwise 25. |
| `quests/hearth.js` (M2 block) | 3.1 `vesta`, 3.2 `mola`; places `vestals-house`, `camenae-spring`, `apollo-medicus`; `CARRY`. |
| `quests/road.js` | 6.1 `muster` (The Muster Line as a quest record; the drill is the Round 13 legion battle). |
| `quest-fights.js` | Pure multi-foe fights on the crew fight's rules (`createFight`, `fightTick`, `fightInput`, `fightEat`, `FIGHTS`, `FOES`), with the vows.js watcher. |
| `cutscene.js` | Cutscene steps (below). |
| `ink2-view.js` | The stage: props and people at the M2 places, the bosses `quest-fight`, `muster-drill`, `mola-oven`, the Vestals' jar, walk-up, the repeatable jobs, map pins. |

All M2 quests carry `chapter: 2`: `nextBest` offers every chapter-1 quest (the M1 slice, Nine Black Beans
included) first, so the opening's chain and end card are unchanged.

**Local fights (`arena.js`, F3, 21 Dec 2026).** One set of rules for every fight the server doesn't own: the quest
fights (`FIGHTS`, drawn by `arena-view.js`) and the street's rivals and the First Day's cutpurse (`streetFight(rival,
brawling, lesson)`, run by `field.js`). `fight-marks.js` draws the telegraphs, the opening's ring and the labels for both.
- Tap to attack; ordinary blows are rolled on the 600 ms round and can miss, except that Lucius never misses three
  times running. No dodge, block or heavy-strike button, and nothing to time.
- Every man winds up (at least 1.8 s, 2.4 s or more in the First Day), painted on the ground. A street rival has one
  close shape at levels 1-5, an overhead smash from 6, a sweep from 12, and stones for a slinger. He keeps his post.
- A wind-up Lucius stands in takes a share of his full health: the fight's `bite`, times the move's `k`.
- One he was in and walked out of leaves the man off balance for 2.4 s (`OPEN`): blows can't miss and hit half as hard
  again. Standing still, Lucius goes back to him by himself once the way is clear (`safeBack`).
- Rivals keep their level, health, XP and purse. Walking 10 m off breaks a street fight.
- Online the server still owns every rival, inside the walls too, on its own rules (no wind-ups). The one exception is
  the First Day's lesson, always local. Cacus is untouched.
- Balance: `npm run combat-sim` (a poor and a good scripted player at a normal save's level and kit);
  `tests/combat.test.js` holds looser bounds. At levels 1-5 a street fight lasts about 7 s, too short to be lost by
  standing still, and stays that way: its health sets its XP. Playtest: `npm run combat`.
- **Waves (22 Dec 2026).** In the later phases of the five fights from The Open Door on, a move brings more red
  (`WAVES`): behind Lucius or to one side of him, across from the man himself, then at his feet if he has moved. Only
  shapes the game already had, each with its own full warning (1.8 s or more). A man who stands still meets only the
  first. The opening comes when the whole wave has missed him.
- **Always a way out.** In those fights no red is painted unless `safeSpot()` finds a paving stone 0.3 m clear of all of
  it that Lucius can walk to in time (a second to start, 4.5 m/s, round walls); otherwise the man waits, or tries the
  other side. `tests/safespot.test.js` checks every paint, and plays a man who sees everything: never hit.
- **Heat.** Each later phase has a `heat`: standing in the red costs that many times the fight's `bite` (1.7 to 2.55), never
  enough to fell a man from full health in one. The steadier try takes the heat off as well as the usual 40%.
- **Camera.** A quest fight looks down at 0.82 rad or steeper (`view.fightCamera`), and hides the story card, its arrow and
  the date (`fight-marks.js`), and on a phone on its side the menu row.
- Balance, 2,000 fights each, wins in the usual kit and (tier 1 kit in brackets; Ursus: no side play):

  | Fight | Careful, first try | Sees 7 in 10, first try | Slow, first try | Slow, steadier try |
  |---|---|---|---|---|
  | Ursus | 94% (82%) | 72% (35%) | 4% (0%) | 100% (58%) |
  | Appian ambush | 95% (89%) | 69% (52%) | 0% (0%) | 100% (100%) |
  | Red crew | 95% (90%) | 72% (58%) | 4% (0%) | 99% (96%) |
  | Vault thief | 96% (89%) | 72% (50%) | 1% (0%) | 100% (94%) |
  | Optio | 95% (92%) | 75% (61%) | 7% (1%) | 92% (86%) |

  The careful player sees nine shapes in ten.

**Engine additions (`quests.js`).**
- `step.then`: a second half for a step, a step of its own (Seven Copies `post`, then the man tearing the copies
  down). Saves hold a step's index, so a beat added later goes here and every save keeps its place. The first half's
  win is kept as `quests[id].flags['<step id>-done']` until the second is won.
- `requires.feud: n`: The Feud must be open and `n` chapters finished (`feudChapters(s)`; missing kind `feud`,
  text "The Feud, chapter n"). 1.4 needs chapter 1.
- `step.keep: key` (W6's, shared): a mini-game step keeps `result.flags[key]` as `quests[id].flags[stepId]` (1.8 keeps
  where the clerk's plea was filed; its `close` reads it: routine, urgent, or the false/bribe piles).
- `step.byFlag: { flag, lines: { value: [...] }, replace? }` and `stepLines(s, step)`: lines keyed by a global
  story flag go before the step's own lines (or replace them). Used for the consequences of M1 choices
  (`gang`, `tribunes`) and 1.7's (`aquila`: Aquila's notes reach Lucius two ways).
- Step `carry: true` (a reach): no litter is offered; `ink2-view.js` spills the jar after `CARRY.still`
  seconds standing still (never while a card, menu or cutscene is open), back to the `to-spring` step; after
  `CARRY.spills` spills a girl steadies it and it never falls again.
- Step `data` may be a function of the save. A mini-game's result flags reach `advance` (`result.flags`).
- Story bosses follow the mini-game rule: after two lost tries the step offers *Skip it*.
- 1.7 on W5's games: this module registers before `aerarium-view.js`, so `registerFallbacks` finds `hide` and
  `inventory` taken and W5's games play. They are re-registered with adapters: W6's fallback data is passed only
  where W5 reads the same shape (`help`; lists with W5's fields), else W5's defaults (built from the same text);
  the count's watched place (`data.spot`) is where the hide step kept the ledger (`doorsSpot(s)`, from
  `quests.doors.flags.hide`); and in 1.7 a ledger the soldiers find is not a loss: the game ends played
  (score 0.5) with `flags.place` set, so W6's `found` branch follows.
- TODO (guidance): when guide.js / guide-ui.js (docs "Mini-game guidance") merge into m2, the ink2 games
  call `guide()`; not on this branch yet.

**Cutscenes (`type: 'cutscene'`).** A short in-engine camera move for a story beat: the street camera is
swapped for an eased orbit round the beat's place (rendered by the flyover renderer, `view.sweep`), with the
step's lines as captions under letterbox bars.

```js
{ id: 'tombs', type: 'cutscene', at: 'porta-capena', title: 'Bassus', lines: [[speaker, text], …],
  shots: [{ r: 12, h: 5, from: -0.4, turn: -0.6, r2: 7, h2: 3, aimY: 1.6, x?, z?, aim? }], seconds?: 3.6 }
```
- Lines: `[speaker, text]` pairs or strings, at most 8 (each ≤ 180 characters); each shows for `seconds`
  (default `LINE_SECONDS` 3.6). `byFlag` works here too.
- Shots: an orbit of radius `r` at height `h` (metres over the ground at the centre; the eye never dips under
  the terrain) from angle `from` turning by `turn` radians, dollying to `r2`/`h2`, looking at `aimY` over the
  ground. Several shots share the length equally (a cut). The centre is the step's place unless `x`/`z` are
  given.
- Phone first: a tap shows the next line at once; *Skip ›* ends it. Neither needs timing. Skip carries
  `data-act="m1 next <quest>"`, so it moves the story on through the normal path; the natural end calls
  `next` too. With no `at`, it plays wherever Lucius is (like a card); with one, Go walks there first.
- API: `cutLength(step)`, `captionAt(step, t)`, `shotAt(step, t, { centre, ground })` (pure, tested);
  `playCutscene(step, { lines, title, centre, ground, onEnd, skipAct, blocked, probe, stage })`, `stopCutscene()`,
  `cutSample()` (main.js's loop: `film.sample() || cutSample()`), `cutsceneActive()`.
- **Staging (M2-W10).** `stage: { at: { x, z }, set?: 'appia' | 'receipt', yaw?, cast?: [[model, dx, dz, paint?]] }`
  puts the beat's speakers and props where its camera looks, for the cutscene only (`cutscene-set.js`, one merged
  mesh; the cast stands in the stage's frame and faces its centre). The shots orbit `stage.at` unless they give
  `x`/`z`. `'appia'` is tombs on both sides of the game's Via Appia (Formiae's road and the ambush, at dusk with
  Bassus and his two); `'receipt'` is a trestle with the company's receipt, the initials written on it. A step's
  `light` ('dusk') is applied as the cutscene starts.
- **Camera clearance (M2-W10).** Before it plays, each shot is resolved (`resolveShots`): as written, then turned
  round its centre (`TURNS`) and pulled closer (`PULLS`), keeping the first whose eye→aim line clears the ground
  (`groundClear`) and the buildings (`view.lineBlocked`, the boom's boxes) at the start, middle and end of the move,
  and whose tiny offscreen render (`view.probe`, 32×32) is not one flat colour (`blankFrame`). None clear: a crane
  shot looking down on the place; that blank too: a still card with the caption (`shot.still`). No blank screens.
  `tests/m2-cutscenes.js` plays every cutscene at iPhone and desktop size and fails on a frame that is mostly one
  colour (screenshots in `~/tiro/assets/rome-game/m2/fixes/cutscenes/`).

**The quests.** Gates and awards are `docs/PROGRESSION.md` §4 (spec gates kept). Minor introductions are a
`choose` step (`intro`: 500 XP to Scribing, Streetwise or Oratory). Rewards add unlocks: `clerks` (1.4, the
clerks' table), `litters` (1.5, the litter network: a named bearer talks on each hired ride, and a map pin),
`auctions` (1.6), `athletics-laps` (3.1), `vow-apollo` + vow `apollo` (3.2), `vow-mars` + vow `mars` (6.1).
1.8 pays the kit `scribaring` (Scriba's ring, +2 accuracy) and the flag `title: 'scriba'`.

**Jobs (`ink2-jobs.js`, placed by `ink2-view.js`).** Copy work: talk to Aquila at the treasury
(`aquila-saturn`) after The Morning Call. The clerks' table: stand at `clerks-table` (by the Aerarium),
Scribing 10, after 1.4. Auctions: stand at `auction-spear` (the Rostra), Streetwise 15, after 1.6. Each is
`playJob()` in the quest panel; the reward is `jobReward()` (XP and denarii).

**Feud chapter-end awards.** `streets.js settle()` pays `feudAward(chapter)` as a chapter's last dispatch is
settled (odd: Streetwise 200, Brawling 150, Oratory 100; even: Streetwise 200, Scribing 150, Oratory 100).
Chapters finished before M2 are not paid back.

Tests: `tests/m2-wiring.test.js` (registration, gates, awards, the whole series in Node, endings, consequence
lines, the Feud awards, the cutscene camera, the fights, the jar, the jobs, old saves, the M1 audit) and the
WebKit playtest `tests/m2-series.js`.
## Mini-game guidance

Every slice mini-game (`slice-games.js`) gets the same guidance layer, with no change to its rules, timers or
miss limits (Cameron, 19 Dec: "way more indication ... especially for the first time doing a puzzle").
New games (M2's ink2-games: road, greek cipher, bearers, auction, hide, inventory, petitions) follow the same
contract.

**What the player sees**
- **First-time card**: before a game's first play, a card over the paused game: a title, 2–3 lines, a small
  tap or drag picture, the keys on desktop, and *Start* (Enter or Space also close it). A game with two halves
  has a card per half (`chickens` and `chickens:feed`, shown when the cage opens).
- **Guided first move, first play only** (blind test, 21 Dec 2026): the right move, in yellow, with the hand on
  it and one plain line under the game saying what to do and why (`firstWhy(st)`). The hand taps, picks up and
  places (`from`), or follows the real stroke from the gold ring (`path`), again and again until the move is made.
  Where a game has one answer (*Hide the ledger*), `firstHint(st)` rings every choice (`any`) and teaches the move
  without giving the answer away: tap any place to read it.
  Until then the game stands still (no clock) and takes no other move, so it can't cost a life; on a keyboard
  Enter makes it. After it the player is on his own. (M2-W10 had the hand on a *neutral* element so as not to
  give the answer away. It taught a wrong move, and following it cost a life: don't bring that back.) Reduced
  motion (`body.still`): the hand stands still.
- **Hints, every play**: the yellow outline on `nextHint(st)` after 15 s with no input, or straight after two
  wrong moves in a row, as before; difficulty after the first move is unchanged. It stays until the player makes progress (the score rises or the hint moves on).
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
  A drag may add `path` (the points of the real stroke, for the hand) and `part` (which stroke it is: the guided
  move is done when the part changes).
- `firstWhy(st) -> string`: one plain line for the guided first move: what to do and why it is right ("Tap Third
  for Vinnius. ..."). Under 200 characters. "Tap" is shown as "Click" on a laptop.
- `wrongs(st) -> [st.last values]`: the outcomes that count as a wrong move (a rise in `st.misses` always does).
  The layer clears `st.last` before each input and reads what the input set, so a game only has to keep
  setting `st.last` as it already does.

In `slice-games.js` each game object carries `nextHint(st)` and `wrongs`; the module exports `help`,
`nextHint` and `wrongs` dispatchers.

**How the UI draws it** (`guide-ui.js`, pure half `guide.js`)
```js
import { guide } from './guide-ui.js'
const g = guide(st, { mount, engine, help, nextHint, why: firstWhy, wrongs, point, idleMs })
const stop = panel(st, { ...opts, engine: g.engine }) // minigames-ui.js play()
g.attach() // adds the ? button and opens the card if this game is new to the player
```
`guide()` wraps a `minigames-ui.js` engine: `tick` pauses under the card and until the guided move is made,
`draw` paints the outline and the hand over the game, `hud` shows the line of why, `down`/`key` refuse other moves
during the guided one and note activity and wrong moves after it. `point(st, region, p, w, h) -> [x, y]` maps
a hint's game-unit point to canvas px (the slice games: the wax for `copy`, the field for `posting` and the
yard). `idleMs` (or `window.__guideIdleMs`) shortens the idle wait for tests; the bench takes `?idle=ms`.
The canvas exposes `canvas.guide = { card, first, ghost, line, hint, why: 'idle' | 'wrong', target }` for tests.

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
game with no wrong move, the guided first move and its line, the store and the trigger) and the WebKit playtest `npm run guide` (`tests/guide.js`:
card on the first play only, the guided first move (right, yellow, refuses others, costs nothing), idle hint, two-wrong hint, ? reopens; screenshots to
`~/tiro/assets/rome-game/guide/`).
