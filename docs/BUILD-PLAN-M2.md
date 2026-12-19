# Build plan · Milestone M2 (one whole series: Ink and Wax)

Spec: `~/tiro/research/rometerra-design-v1.md` §6.4 (1.4–1.8), §6.6 (3.1–3.2 for Pietas), §7 (skills, curve, training,
crafting ladders), §8.1–8.3 (combat, gear ladder, vows), §4.4 and §11.5 (travel and shortcuts), §14 row M2.
Approved by Cameron 19 Dec 2026, 17:39 ("go straight on to M2"). Built on M1 (game 9a26d85, `docs/BUILD-PLAN-M1.md`,
`docs/QUESTS.md`, `docs/PROGRESSION.md`). Same process: PM plans and merges, subagents build on their own branches,
Astra reviews models and history, full playtests and a blind reviewer before deploy, old saves keep working.

**M2 measures (spec §14):** does a whole series hold for 5–6 h? Does the treasury set piece land?

## Scope

**In:**
- *Ink and Wax* 1.4–1.8: Letters for Formiae, The Bearers' Strike, The Auction of the Absent, **The Doors of Saturn**,
  Under Lepidus. Ends with the Scriba's ring and Aquila's margin notes, the first Knot paper.
- **Pietas** as a full skill: training (street-shrine offerings, the Vestals' quests 3.1 *Water for Vesta* and 3.2
  *Mola Salsa*, festival rites), **vows** complete. That means arena shrines for positional vow changes, obligations
  that are checked, lapses, amends at a temple and Favour, plus the Vows to Mars (10) and Apollo (15) usable in fights.
- **Athletics** as a full skill: stamina for running and dodging, training courses (Circus laps, the Campus course),
  and **shortcuts** inside the walls with lock icons and requirements on the map. Velabrum wall gap 10, Subura roofs
  west 15, Basilica Julia scaffold 18, Swim the Tiber 20, Aventine stair 22, Tarpeian descent 25 (+ Ink and Wax 3),
  Subura roofs east 30.
- **Gear tiers 0–3**: the tier-3 iron set (lorica hamata, gladius hispaniensis, pugio, pilum, oval scutum, Coolus
  helmet), level gates shown on the shop and the item, and Titus selling only up to one tier above the player.
- **Metalwork**: a forge at the Velabrum, smelting bronze (copper + tin bought as imports), forging iron, repairs.
- **Crafting ladders to 20**: recipes at 1, 5, 10, 15 and 20 for Weaving, Medicine, Cooking, Pottery and Metalwork, each
  useful somewhere (spec §7.3). XP rates rebalanced to the §7.2 targets: today's gathering and crafting pay
  ~15–30k XP/h, far above the long curve.
- **City mood 'arrival'** (Cameron, 13:01): when Caesar comes to Rome (1 Apr), the city goes quiet for a while
  (soldiers posted, shutters, thin crowds) until *The Doors of Saturn* is done, ~10–20 min. Same per-player rule as
  'flight'.
- Carry-overs from M1: the desktop continuous slice test hangs at Beans (a harness problem); props for the warning
  doors and the litter; re-check of the blind reviewer's remaining notes.

**Out:** regions outside the walls (Formiae is an expedition card, as spec §4.3 says), Ostia, parties, raids,
tier 4+ gear, crafting above 20, Fasti registers, tabellae.

## Story order (story date)

| # | Quest | Tier | Date | Requires (spec, adjusted by the model) | Core play |
|---|---|---|---|---|---|
| 1.4 | Letters for Formiae | Miles | late Jan | 1.3, Feud ch. 1 | Expedition card down the Via Appia (3 road events: talk, bribe or outrun); a Greek-and-cipher letter; a ledger page with a dolphin |
| 3.1 | Water for Vesta | Tiro | Jan–Feb | Birds | Carry the Vestals' water from the Camenae spring without setting the jar down: a route puzzle through crowds (uses Athletics) |
| 3.2 | Mola Salsa | Tiro | Feb | 3.1 | Reap, roast and grind spelt with Livia (Harvest, Cooking); Cornelia's letter south |
| 1.5 | The Bearers' Strike | Miles, comedy | Feb | 1.3, Oratory 12 | Negotiation between bearers, stewards and a matron; unlocks the **litter network** |
| 1.6 | The Auction of the Absent | Optio | Mar | 1.4, Scribing 20 | Bidding game (extends the auction street event) where you spot the shills; Aquila's initials |
| 1.7 | **The Doors of Saturn** | Centurio | early Apr | 1.6, *The Muster Line*, Brawling 20, Scribing 28, Streetwise 25 | 3 phases in the **Aerarium vaults** (a real interior): hide the ledger while Metellus stands in the door; the inventory as clerk to the centurion (Pliny's totals); Aquila's escape by the drain; the choice (name him or cover) |
| 1.8 | Under Lepidus | Optio | Apr–May | 1.7 | Petition-sorting game in the praetor's office; the clerk in the Tiber; **Scriba's ring**, Aquila's margin notes (Knot paper) |

The level gates for 1.6 and 1.7 come from the spec. The M0 model (`docs/PROGRESSION.md`) must show they are reachable in
~5–6 h of series play plus normal training with the new ladders. If they aren't, the model proposes new numbers
and the PM decides.

## Work packages

| WP | What | Depends on | Acceptance |
|---|---|---|---|
| **M2-W1 model** | Extend `tools/progression-sim.js` to the M2 path. Recompute XP rates for gathering and crafting to the §7.2 targets; ladder recipe XP; Athletics and Pietas training rates; gear tier costs; check the 1.6/1.7 gates; numbers for every M2 quest | — | Ink and Wax reachable in 5–6 h for a typical player, no grind wall; the numbers table for W2–W6 |
| **M2-W2 writing** | `quests/text-ink2.js`: all text for 1.4–1.8, 3.1, 3.2, shortcuts, the arrival mood, new Papers and Commentarii, in the M1 voice; sourced FACTS; Astra history check | — | Same tests as text-slice (banned list, lengths, cast, facts) |
| **M2-W3 skills** | Athletics (stamina, courses, shortcuts framework with map lock icons, 7 shortcuts); Pietas training; vows complete (arena shrines, obligations for Mars/Apollo/Vesta/Carna, lapse, amends, Favour) | — | Unit tests; WebKit tests; old saves fine |
| **M2-W4 gear and crafting** | Tier 3 kit with art (doll models and loot icons); tier gates in the shop; Metalwork (Velabrum forge, smelt, forge, repair); ladders to 20 for 5 crafting skills; XP rebalance from W1 | W1 numbers (can start on the structure) | Every recipe useful; tests; old saves keep items |
| **M2-W5 set-piece mechanics** | Pure mini-games plus UI: expedition road card, Greek cipher, bearers' negotiation, shill-spotting auction, ledger hiding, the inventory count under pressure, petition sorting | — | Each solvable, phone-first, tested |
| **M2-W6 Aerarium and Doors** | Aerarium vaults 3D interior under the Temple of Saturn (vault rooms, bars, sacks, lamps, drain), soldiers, Metellus at the door (voice beyond the doors; Caesar stays offstage), the set piece wired; city mood 'arrival' | W2, W5 | Treasury set piece playable at both sizes, 60 fps at iPhone size |
| **M2-W7 wiring** | `quests/ink-and-wax.js` 1.4–1.6, 1.8 and `quests/hearth.js` 3.1–3.2; NPCs and places; litter network unlock; Knot paper | W2, W5 | Series playable start to finish |
| **M2-W8 playtests** | `m2-series` (whole Ink and Wax from the end of M1), old-save and M1-save runs, perf, sweep; fix the M1 desktop slice harness | W6, W7 | All green |
| **M2-W9 Astra** | Reviews new models (vaults, tier-3 kit, forge, shortcuts, NPCs) and history; improves in its own branch | W6, W7 | Before/after renders |
| **M2-W10 blind reviewer + fixes** | As in M1 | W8, W9 | Top issues fixed, re-tested |
| Deploy | Merge to main, `./site rome && ./site check`, prod smoke | all | Live |

W1–W5 run in parallel; W6 and W7 start when W2 and W5 land.

## PM decisions after W1's numbers (19 Dec, ~20:30)
- **Spec gates kept** (1.5 Oratory 12; 1.6 Scribing 20; 1.7 Brawling 20, Scribing 28, Streetwise 25), on condition that repeatable training exists: copy work for Aquila, the clerks' table (Scribing 10) and Forum auctions (Streetwise 15). Added to W5's scope; W7 places them in the world. If playtests show the hour of copying before 1.7 drags, drop 1.7 to Scribing 26. If the training games slip, use the fallback gates (1.6 Scr 16; 1.7 Scr 22, Str 24).
- **W7 wires the Feud chapter-end awards** (M0 table); without them training rises to 27%.
- **W4:** sale caps (Titus pays full price for the first 20 of a good per hour, then 1 as; the Domus takes one piece per 30 min) and an Insula gift cap (one band per Insula per 2 min).
- **Deferred to an M3 economy pass:** rival XP (7–16k/h) and purses (~3,000 d/h).
- Vows: Mars is learned in The Muster Line (Ara Martis), Apollo in Mola Salsa (Apollo Medicus).

## Cameron's playtest direction (19 Dec, 20:44–20:48), binding for M2
"More action, more cutscenes, more doing the various skills in the game, not just puzzles."
- **Fewer puzzles:** at most about one puzzle per quest step. Convert or cut the weakest M1 puzzles (the audit is part of W7/W10).
- **More combat in quests:** street toughs, gang fights, escort ambushes on the Appian road (1.4), soldiers at the Aerarium, and the Lemures fight earlier and more often.
- **More cutscenes:** short in-engine camera moments for the story beats (Rubicon news, the treasury doors, the senator's reveal).
- **Use the game's skills inside quests:** combat, Athletics (chases, the carry, shortcuts), Pietas (rites), crafting (lanterns, rations, seal moulds).
- **Every puzzle or mini-game gets guidance:** a first-time "how this works" card, a yellow highlight and ghost-hand demo of the first move, and an idle (~15 s) or two-wrong-moves hint that highlights the next correct element. The difficulty itself doesn't change. The contract is in docs/QUESTS.md "Mini-game guidance" (built on main as a follow-up and merged into m2).
- **No rhythm or timing requirements** on phone puzzles (the Lemuria hotfix). There is a skip after two failed tries of any mini-game or story boss.
- **OSRS-style quest list and log:** red, yellow or green status, ticked steps, "Next:", ✓/✗ requirements, and a hide toggle. Dev tools at ?dev=1. The Fasti date strip moves away from the online count. Built on main as a follow-up and merged into m2; M2 quests must show their requirements and steps in it.
- **M2-W11 streets** (parallel): no road clips a building, and buildings face their street. Merged before W8 playtests.
- **M2-W13 city look** (Cameron, 20:55; Astra leads the models). Starts from W11's branch as soon as W11 lands, because both touch the building code.
  - Pompeii-style Latin graffiti and dipinti as sparse instanced decals.
  - Organic density: mixed insula heights, maeniana, lean-tos, awnings, setbacks, alleys.
  - Roofs: replace the stepped "staircase" supports with tiled pitched roofs (tegulae/imbrices), eaves and brackets.
  - More building types and variants: domus, insula, taberna rows, workshops, horrea, baths, popinae.
  - Carved or incised Roman-capital signage.
  - Must keep 60 fps on phone, quest spots and collisions. Before and after shots.

## M1 puzzle audit (W7, 19 Dec)

Cameron: "more action, more cutscenes, not just puzzles"; at most about one puzzle per quest step. Every M1 slice
step that was a puzzle or mini-game, and what it is now. Step ids and step counts are unchanged, so a save in the
middle of an M1 quest lands on the same beat (`tests/m2-wiring.test.js`).

| Quest | Step | Before | After | Why |
|---|---|---|---|---|
| Prologue | Flavia's lesson | Round of twelve letters (tutorial) | Kept | It teaches the controls; part of the First Day. |
| The Morning Call | `sort` | Salutatio (sort the callers into rooms) | Kept | The signature puzzle of 1.1, and the best-reviewed one. |
| The Morning Call | `copy` | Copy the letter (finds the odd hand) | Kept | The odd hand is the story's first clue. |
| The Birds Will Not Be Hurried | `puzzle` | Name the feeder and the coop | Kept | The quest's puzzle. |
| The Birds Will Not Be Hurried | `feed` | Second round of the chickens game (feed the hungry birds) | **Cutscene** (the cage opens, the omen) | A second game in the same quest with no decision in it; the omen reads better as a camera beat. |
| Seven Copies | `copy` | The copy game again, no odd hand | **Cutscene** (seven copies by the lamp) | The same game as 1.1's with nothing to find: the weakest puzzle in the slice. |
| Seven Copies | `post` | Posting run past the toughs | Kept (action) | It is action, not a puzzle. |
| The Open Door | `lamps`, `doors` | Two choices | Kept (choices) | No fail state: they are decisions with replies, not puzzles. |
| The Open Door | `steps` | The crew on the steps (Oratory or a fight) | Kept (combat) | |
| The Open Door | `count` | The treasury count | Kept | The set piece of 1.3. |
| Nine Black Beans | `rite` | The rite (no rhythm since the Lemuria hotfix) | Kept | One per step. |
| Nine Black Beans | `lemures` | The Lemures | Kept (combat) | |

Before: 8 puzzle mini-games in the slice (salutatio, copy, chickens, feeding, copy, posting, count, rite). After:
6 (posting is action). Two new cutscenes. Story bosses now also offer *Skip it* after two lost tries.
Playtests updated: `tests/m1-hearth.js` and `tests/m1-helpers.js` (the feeding), `tests/m1-slice.js` (shots).

**M2 (W7), same rule:** at most one mini-game per step; every M2 quest has at least one cutscene and uses a
skill beyond puzzles: 1.4 the road game, an ambush fight among the tombs (Brawling) and the cipher; 1.5 the
negotiation and the Red crew (a fight, or Oratory for a clerk who talked Ursus down); 1.6 the auction (five
lots, not seven); 1.8 the petitions; 3.1 an Athletics carry (no puzzle); 3.2 Harvest and Cooking (no puzzle);
The Muster Line the legion drill.
- **Horses** (Cameron, 22:09): the cavalry horses and every other horse go into the W9 Astra pass. They need proper equine proportions, a head and neck that read as a horse, jointed legs, mane and tail, saddle cloth and a real walk cycle.
- **Usage guard** (22:09): weekly usage hard stop at 40%. Priority order: tonight's deploy, then the M2 story (W7 → W8 → W9 → W10 → deploy). Nothing runs in parallel unless it's on that path. W13 city look runs only if the budget allows after the M2 story is done; otherwise it's left as a ready brief. If a tool is denied with "USAGE GUARD", stop at once, with clean branches.
- **W8 known items (22:45):**
  - m1-oldsave on m2: "a Feud stop opens" fails. After "follow watch" the tracked storyline stays on the grain story ("An empty treasury"). Main passes, so something in m2 changes follow/tracking; it was already failing on m2 at 0dc3746, before the quest-log merge.
  - m2-muster triangle budget: 351,444 against a cap of 350k, after the W11 houses.
  - m1-ink desktop is slow under load (>900 s); the iPhone run passes.
  - The M1 desktop m1-slice harness hang at Nine Black Beans.
