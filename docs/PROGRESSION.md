# Progression model (milestone M0)

The spreadsheet and simulator the design asked for before any new content is built (spec
`~/tiro/research/rometerra-design-v1.md` §14 row M0, with §6, §7, §8.2–8.5, §9, §12). Built 19 Dec 2026 for the M1
build (`docs/BUILD-PLAN-M1.md`, work package W1).

**Verdict:** with five of the spec's numbers changed (below), all 35 four-series capstone routes reach and finish the
capstone, no route needs more than 20 h of training at typical rates (9–18 h; the spec budgeted 15–18 h), and income
stays ahead of sinks on every route (income about 3× sinks). The M1 slice's requirements are met by a player who never
leaves the story, and the slice numbers W2, W5 and W6 need are at the end of this page.

## Files

| File | What it holds |
|---|---|
| `docs/progression/quests.csv` | All 79 quests of the spec plus 15 rows for Act I (rewritten tutorial, *News from the Rubicon*, the grain story, 12 *Feud* chapters): series, tier, story date and day-of-year, requirements (quests, skills, combat, Dignitas, calendar), fixed XP award per skill, introductions, in-quest XP, Dignitas, denarii, minutes (fast / typical), boss, unlocks, and an `invented` column naming every number that is not in the spec |
| `docs/progression/curve.csv` | Levels 1–60: total XP, XP for the level, hours from level 1 at the §7.2 best-method rates (written by `node tools/progression-sim.js --curve`) |
| `docs/progression/gear-tiers.csv` | Tiers 0–6: level, material, existing `kit.js` items mapped onto each tier, buy cost, representative stats |
| `docs/progression/bosses.csv` | Every boss and raid: advised combat (spec and model), quest, solo HP and per extra fighter, kill time, unique rates, bad-luck factor, companion kill |
| `docs/progression/economy.csv` | Income per training hour by band, every sink and its size |
| `docs/progression/vows.csv` | The eight vows: level (model and spec), protection, obligation, offering |
| `tools/progression-sim.js` | The simulator (Node, no dependencies; also exports its functions) |
| `tests/progression.test.js` | The M0 exit criteria as tests (`npm test` runs it) |

Run `node tools/progression-sim.js` for the tables below, `--json` for everything.

## Method

**Curve.** `TOTAL[L] = 20(L−1)²` for L ≤ 10; from 11 each level costs 8.5% more than the last, rounded to whole XP on
the total: `TOTAL[L] = round(1620 + Σ_{k=11..L} 340·1.085^(k−10))`. Cap 60 at 253,715 XP. The spec's own table (§7.2)
is up to 0.7% lower at high levels (it rounded differently): the rule, not the table, is what the test checks. Level
60 takes 26.3 h of best-method training from level 1 (spec: 26.2).

**Training rates.** §7.2's best method per band (2,500 XP/h at 1–10, 4,500 at 10–25, 7,000 at 25–40, 10,000 at 40–50,
12,000 at 50–60), the same for every skill. Training is only what a requirement asks for: a skill level, a combat
level (raised with Brawling, the cheapest way), or a boss's advised combat level less a margin.

**Three player profiles**, each run on all 35 routes:

| Profile | Training speed | Quest minutes | Order | Goes into a boss fight at | Boss tries |
|---|---|---|---|---|---|
| efficient | 100% of best | fast (`min_low`) | always the quest that needs the least training next | advised − 8 | 1 |
| typical | 80% of best (the spec's "typical 7,000–9,000 XP/h") | typical | same | advised − 5 | 2 |
| low | 60% of best | typical × 1.2 | story order (CSV order), no planning | advised − 2 | 3 |

**A route** plays the rewritten tutorial, the M1 slice (which includes *Hearth* 3.3 and 3.4), the grain story, all
twelve *Feud* chapters, all of *Ink and Wax*, its four chosen series, any quest those need (e.g. *The Muster Line* for
1.7, *Uncle on the Roll* for *Bread and Water*), then standalones or Atellan quests (cheapest per Dignitas) if it is
still short of Dignitas 100, then the eight capstone quests. Before each quest it trains what is missing, then
applies the in-quest XP, the fixed award and any introduction (the player takes it in whichever capstone skill is
furthest short, else the quest's own skill). The story calendar is the latest date of any finished quest that is not
a recollection; a few quests are gated on it (`req_day`).

**Money.** Income: quest purses (by tier; *Feud* chapters 150 d and the grain story 60 d, roughly what the existing
code pays) and training income by band and skill group (§8.5 midpoints). Sinks: quest travel (3 d a trip, 2–10 trips
by tier), tolls and bribes on Optio and harder quests, vow offerings and death fees at bosses, training upkeep
(travel; offerings for Pietas; imported metal for Metalwork), component repairs on boss quests after Brawling 30,
rent on the Kalends after *Under Lepidus* (5 / 20 / 60 d as the lodging improves), and buying each gear tier T1–T4 once
Brawling reaches it (half the pieces assumed to drop, as `kit.js` drops them today). A tier is bought as soon as the
purse allows; the player never borrows.

**The slice** is played by the real game code: `fresh()` from `game.js`, `fighter()` and `strike()` from `brawl.js`,
rival stats and XP exactly as `field.js` computes them, drops and purses from `kit.js` `drop()`/`collect()` (seeded),
odd jobs from `jobs.js` (6 XP and the job's pay), witnesses (8 Oratory, 6 d, +30 d every fourth), *Feud* stops at the
`streets.js` rates. The tutorial pays the one training bout `field.js` really pays (a 4 HP cutpurse: Brawling 8).
Rivals are played in real time: each zone has two rivals (levels L and L+1, about 9 m apart) and a collected purse
rests its rival for 30 s (`kit.js` `collect()`), so the player works the strongest zone at or below his level plus any
rival within 30 m (the Amphora yard by the Salt quay, the Subura lanes by the Subura), walks between them at 4.2 m/s
(2 s to engage, 2 s to pick up the purse) and waits when all of them are resting. Three amounts of side play:
**none** (straight through the story), **typical** (24 min: 11 of rivals, 6 of odd jobs, 2 of witnesses, 5 of *Feud*
ch. 1), **keen** (twice that). *The Open Door*'s crew can be fought (Brawling 150) or talked down (Oratory 150;
`ink-view.js` red-crew); the sim runs both, and **Oratory only** is the no-side-play player who talks.

**The Lemures** are not modelled by the sim: every fight is the game's own `simulate()` from `lemures-data.js`, a
seeded bot that plays the real `localLemures()` (the rite at the 1100 ms beat, nine actions per banishing, so about
10 s each; grabs with their telegraphs; 1 HP back per banishing; the chief on `strike()`) with the slice player's
`fighter()`, his Pietas at the boss and the Vow to Jupiter, 300 seeds per player, on the bot's `decent` hands (and
`weakHands` for comparison). The bot never eats, so the odds leave out his food: they are a floor.

## Results

### Summary by profile (35 routes each)

| Profile | Routes reaching 9.8 | Quest h | Training h (min-max) | Total h | Dignitas at 9.1 | Combat at end | Income d | Sinks d | Lowest balance |
|---|---|---|---|---|---|---|---|---|---|
| efficient | 35/35 | 30.3-33.2 | 7.1-14.2 | 39.3-45.9 | 100-114 | 59-68 | 11698-13603 | 3910-4415 | 10 |
| typical | 35/35 | 37.5-41.1 | 9.3-17.7 | 48.3-56.9 | 100-114 | 59-68 | 12169-14267 | 3999-4553 | 12 |
| low | 35/35 | 45.0-49.3 | 17.7-30.3 | 62.8-78.6 | 100-114 | 59-68 | 13072-15939 | 3951-4896 | 12 |

Routes that needed an extra quest for Dignitas 100: four of the 35 (those with *Silver Tongues* but neither *Bread and
Water* nor *The Painted Dead*); they take one standalone (S8 *One Percent a Month* on
the typical profile, S4/S5 on the efficient one).

**The 20-hour criterion** holds on the efficient (7–14 h) and typical (9–18 h) profiles on all 35 routes. The low
profile, a player who trains at 60% of the best rate and never plans an order, needs 18–30 h (33 routes over 20 h).
That is the same XP at a slower pace, not a bigger requirement; the test checks the criterion at efficient and typical
rates, as §7.5 does. If casual players should also stay under 20 h, the lever is the capstone gates: Scribing 42,
Streetwise 42, Oratory 38, Brawling 38 brings the low profile to 10–23 h and typical to 5–12 h, at the cost of about
five hours off the main path.

**Hours.** Typical main path 48–57 h (37.5–41 h of quests, 9–18 h of training); the spec's estimate is 57–60 h.
Efficient 39–46 h, low 63–79 h. Every quest (the "Dignitas cape"): 52 h efficient, 64 h typical, 89 h low (spec 80–90 h).

**Money.** Typical routes earn 12.2–14.3k denarii and spend 4.0–4.6k; the purse never goes below 10 d (it starts
at 12). About 2.4k of the spend is gear (T1–T4). Quest purses are most of the income (about 10.7k), so a player who
only does quests still pays for everything. The surplus is large late on: it is what the optional sinks in §8.5
(cosmetics, housing, commissions on uniques, shares, bets) are for. If money should bite harder after Act III, raise
rent (10 / 40 / 120 d) or commission repairs, not early prices.

**Bad-luck protection.** Every boss's rarest unique is guaranteed within 20 h of solo kills (worst: the Capuan's belt,
1/80, guaranteed by kill 240, 16 h).

### Every route, typical profile

Scr/Str/Ora/Bra = Scribing, Streetwise, Oratory, Brawling levels when the capstone starts (gates 45/45/40/40).

| Series | Quest h | Train h | Total h | Dignitas at 9.1 | Extra quests for Dignitas | Scr/Str/Ora/Bra at 9.1 | Combat end | Income / sinks d |
|---|---|---|---|---|---|---|---|---|
| cross + hearth + bread + sand | 39.0 | 13.6 | 52.6 | 105 | - | 45/45/40/40 | 60 | 12762 / 4098 |
| cross + hearth + bread + road | 39.0 | 13.8 | 52.8 | 106 | - | 45/45/40/40 | 62 | 13098 / 4021 |
| cross + hearth + bread + silver | 38.5 | 16.2 | 54.7 | 102 | - | 45/45/40/40 | 59 | 12933 / 4034 |
| cross + hearth + bread + dead | 41.1 | 10.4 | 51.5 | 112 | - | 45/45/40/41 | 62 | 12850 / 4288 |
| cross + hearth + sand + road | 37.7 | 13.6 | 51.3 | 101 | - | 45/45/40/40 | 61 | 12781 / 4055 |
| cross + hearth + sand + silver | 37.9 | 14.6 | 52.5 | 100 | S8 | 45/45/40/40 | 59 | 12584 / 4074 |
| cross + hearth + sand + dead | 39.8 | 13.0 | 52.8 | 107 | - | 45/45/40/44 | 65 | 13099 / 4247 |
| cross + hearth + road + silver | 37.9 | 15.1 | 53.0 | 101 | S8 | 45/45/40/40 | 61 | 12900 / 3999 |
| cross + hearth + road + dead | 39.8 | 9.3 | 49.1 | 108 | - | 45/45/40/41 | 64 | 12502 / 4191 |
| cross + hearth + silver + dead | 39.3 | 12.5 | 51.7 | 104 | - | 45/45/40/41 | 62 | 12580 / 4188 |
| cross + bread + sand + road | 38.6 | 13.8 | 52.4 | 106 | - | 45/45/40/40 | 61 | 12859 / 4134 |
| cross + bread + sand + silver | 38.2 | 14.3 | 52.5 | 102 | - | 45/45/40/40 | 59 | 12399 / 4118 |
| cross + bread + sand + dead | 40.7 | 14.4 | 55.1 | 112 | - | 45/45/40/47 | 67 | 13575 / 4352 |
| cross + bread + road + silver | 38.1 | 15.4 | 53.6 | 103 | - | 45/45/40/40 | 61 | 12937 / 4086 |
| cross + bread + road + dead | 40.7 | 9.5 | 50.2 | 113 | - | 45/45/40/43 | 65 | 12817 / 4290 |
| cross + bread + silver + dead | 40.2 | 12.8 | 53.0 | 109 | - | 45/45/40/42 | 62 | 12888 / 4287 |
| cross + sand + road + silver | 37.5 | 10.8 | 48.3 | 101 | S8 | 45/45/40/40 | 59 | 12169 / 4017 |
| cross + sand + road + dead | 39.4 | 14.8 | 54.3 | 108 | - | 45/45/40/47 | 68 | 13513 / 4413 |
| cross + sand + silver + dead | 39.0 | 16.2 | 55.2 | 104 | - | 45/45/40/44 | 65 | 12983 / 4401 |
| cross + road + silver + dead | 38.9 | 14.9 | 53.8 | 105 | - | 45/45/40/43 | 65 | 13023 / 4317 |
| hearth + bread + sand + road | 39.0 | 14.9 | 54.0 | 107 | - | 45/45/40/40 | 62 | 13441 / 4267 |
| hearth + bread + sand + silver | 38.6 | 17.7 | 56.3 | 103 | - | 45/45/40/40 | 60 | 13448 / 4342 |
| hearth + bread + sand + dead | 41.1 | 15.4 | 56.5 | 113 | - | 45/45/40/45 | 66 | 14046 / 4553 |
| hearth + bread + road + silver | 38.5 | 16.4 | 54.9 | 104 | - | 45/45/40/40 | 62 | 13398 / 4137 |
| hearth + bread + road + dead | 41.1 | 12.3 | 53.3 | 114 | - | 45/45/40/40 | 63 | 13694 / 4419 |
| hearth + bread + silver + dead | 40.6 | 13.7 | 54.4 | 110 | - | 45/45/40/41 | 62 | 13282 / 4488 |
| hearth + sand + road + silver | 37.9 | 15.9 | 53.8 | 102 | S8 | 45/45/40/40 | 61 | 13232 / 4243 |
| hearth + sand + road + dead | 39.8 | 13.8 | 53.6 | 109 | - | 45/45/40/43 | 65 | 13689 / 4454 |
| hearth + sand + silver + dead | 39.3 | 15.1 | 54.5 | 105 | - | 45/45/40/41 | 63 | 13367 / 4441 |
| hearth + road + silver + dead | 39.3 | 14.6 | 53.9 | 106 | - | 45/45/40/41 | 64 | 13655 / 4360 |
| bread + sand + road + silver | 38.2 | 16.9 | 55.1 | 104 | - | 45/45/40/40 | 61 | 13306 / 4293 |
| bread + sand + road + dead | 40.8 | 15.9 | 56.6 | 114 | - | 45/45/40/47 | 68 | 14267 / 4514 |
| bread + sand + silver + dead | 40.3 | 16.6 | 56.9 | 110 | - | 45/45/40/45 | 66 | 13832 / 4547 |
| bread + road + silver + dead | 40.3 | 10.8 | 51.0 | 111 | - | 45/45/40/41 | 64 | 12909 / 4440 |
| sand + road + silver + dead | 39.0 | 17.1 | 56.1 | 106 | - | 45/45/40/45 | 67 | 13737 / 4528 |

### All quests ("Dignitas cape")

- efficient: complete, 94 quests, 50.6 h quests + 1.5 h training = 52.1 h, Dignitas 222, total level 398, combat 70
- typical: complete, 94 quests, 62.5 h quests + 1.9 h training = 64.4 h, Dignitas 222, total level 398, combat 70
- low: complete, 94 quests, 75.0 h quests + 14.3 h training = 89.2 h, Dignitas 222, total level 407, combat 69

### Bad-luck protection (hours of solo kills to the rarest unique)

- cacus: 1/25, guaranteed by kill 75, 3.8 h
- lemures: 1/40, guaranteed by kill 120, 5.6 h
- strix: 1/50, guaranteed by kill 150, 10.0 h
- capuan: 1/80, guaranteed by kill 240, 16.0 h
- grove: 1/60, guaranteed by kill 180, 12.0 h
- serpent: 1/50, guaranteed by kill 150, 12.5 h
- tuchulcha: 1/60, guaranteed by kill 180, 15.0 h

## Numbers fixed (old → new, and why)

Spec numbers that failed the model:

| # | Where | Old (spec) | New | Why |
|---|---|---|---|---|
| 1 | §8.3 Vow to Jupiter | level 12 | **level 5** | *Birds* (3.3) gives Pietas 9 and nothing else in the slice gives Pietas before the Lemures; Pietas 12 only arrives after the Lemures (13), so the vow unlocked by *Birds* could not be used in the slice. As the first and minor vow, 5 sits below Mars (10) and Apollo (15). |
| 2 | §9 Lemures advised combat | 25 | **8** (chief level 7) | The slice player meets the Lemures at combat 6 (no side play), 10 (typical) or 13 (keen). 25 assumed Act II. |
| 3 | §10.1 Raid 1 entry (*Cloacina's Deep*, 4.6) | Combat 40, Athletics 30, Pietas 25 | **Combat 35, Athletics 20, Pietas 20** | On *Bread and Water* routes the raid gate alone cost hours of Athletics and Pietas training that nothing else on the route asks for. |
| 4 | §10.2 Raid 2 entry (*The Hundred Mouths*, 8.7) | Combat 50, Pietas 40, Scribing 35 | **Combat 45, Pietas 30, Scribing 30** | Pietas 40 is 47k XP; a *Painted Dead* route has about 15k Pietas by 8.7, i.e. 5 h of shrine offerings. |
| 5 | §6.1 Dignitas totals | standalones 27 | **25** | Fourteen standalones by tier (5 Tiro, 7 Miles, 2 Optio) give 25. The total of 222 is right only with 25. |
| 6 | §6.12 capstone Dignitas range | 94–113 | **100–114** | Every route also plays *Birds* and *Nine Black Beans* (the slice, 4) and *The Muster Line* (needed by 1.7, 2), so 31 of 35 routes reach 100 with no standalone. Dignitas 100 stays. |
| 7 | §7.2 curve table | 7,086 at 20 … ≈ 253,000 at 60 | 7,093 … 253,715 | The table drifts from its own rule by rounding; the rule is kept. |

Kept on purpose: the capstone gates (Scribing 45, Streetwise 45, Oratory 40, Brawling 40), Dignitas 100, every
requirement in the *Ink and Wax* table (1.2 Scribing 5, 1.3 Streetwise 8, 1.5 Oratory 12, 1.6 Scribing 20, 1.7
Brawling 20 / Scribing 28 / Streetwise 25), the series entry requirements, and all the spec's example awards (*The
Morning Call* 400 Scribing, *Nine Black Beans* 1,500 Pietas + 800 Brawling, *Bovillae* 3,000 Streetwise + 2,000
Oratory, *The Doors of Saturn* 6,000 / 4,000 / 2,000 + a great introduction, *What the Ledger Is For* 30,000).

Invented numbers (the spec gives series-level requirements only) were lowered after the first run, because they alone
pushed several routes past 20 h: 3.5 Medicine 15 → 10, 3.8 Medicine 22 → 18, 4.4 Harvest 20 → 15, 8.5 Pietas 30 →
25 and Medicine 20 → 15, 8.6 Pottery 15 → 10. Every invented value is flagged in the `invented` column of the CSVs.
How the rest were chosen: fixed awards at the middle of the §7.4 band for the tier (Tiro 450–550, Miles 1,800,
Optio 4,500–5,000, Centurio 10,000–15,000, Legatus 30,000), split over the skills the quest's beats use; in-quest XP
about 20% of the award; introductions minor on some Miles quests, good on most Optio, good or great on Centurio,
two great on Legatus; minutes inside the §6.1 tier bands, scaled so each series totals its §12.1 hours.

**Calendar convention** (for W2): `day` is the day of 49 BC counted with the pre-Julian month lengths (Jan 29, Feb
28, Mar 31, Apr 29, May 31, Jun 29, Quinctilis 31, Sextilis 29, Sep 29, Oct 31, Nov 29, Dec 29; 355 days), so
7 Jan = 7, 17 Jan = 17, 18 Jan = 18, 1 Apr = 89, 9 May = 126.

**Found in today's code (for M2, not the slice).** Gathering pays 10 Harvest XP per action every 0.55–1.7 s
(`main.js` work duration) and crafting 20 × recipe level per 1.15 s, i.e. 15,000–30,000 XP/h with materials to hand:
far above the §7.2 bands (2,500–4,500 XP/h below level 25). Harmless at levels 1–10 (the whole band is 1,620 XP) but
it will flatten the crafting ladders of M2. When those land, make an action 3–4 s and size XP per recipe so the best
method matches §7.2. Rival combat runs about twice the band: with the 30 s rest and the walking, the slice model's
rivals pay about 5,000 Brawling XP/h at levels 1–10 (typical: ~900 XP in 11 min; §7.2 says 2,500). Harmless in the
slice (it is what gets a story-only player from combat 6 to 10 in ten minutes), but worth a look with the M2 ladders.

## Numbers for the M1 slice

For W2 (data and checks), W5 (the boss) and W6 (wiring). All XP is on the new curve, which is identical to today's
up to level 10, so every slice number also holds on the old one.

**XP and rewards per slice quest** (fixed award on completion; in-quest XP is earned by the steps, mostly before
the end):

| Beat | Quest | Tier | Fixed award | In-quest XP | Denarii | Dignitas | Minutes fast / typical |
|---|---|---|---|---|---|---|---|
| 0 | Prologue: First Day | none | Streetwise 150 | Brawling 8 (the one training bout), Harvest 20, Oratory 20 | 10 | 0 | 12 / 15 |
| 1 | 1.1 The Morning Call | Tiro | Scribing 400, Oratory 100 | Streetwise 100 (crowd sort), Scribing 50 (copy) | 20 | 1 | 15 / 18 |
| 2 | 3.3 The Birds Will Not Be Hurried | Miles | Pietas 1,200, Streetwise 300, Oratory 300 | Streetwise 100, Pietas 100 | 60 | 2 | 20 / 25 |
| 3 | 1.2 Seven Copies | Tiro | Scribing 250, Streetwise 300 | Streetwise 150 (posting run), Brawling 60 (toughs) | 20 | 1 | 15 / 18 |
| 4 | News from the Rubicon | none | Oratory 100 | none | 0 | 0 | 3 / 4 |
| 5 | 1.3 The Open Door | Miles | Scribing 700, Streetwise 600, Oratory 400 | Streetwise 150 (stealth), Brawling 150 or Oratory 150 (the crew: fight Ursus or talk them down), Scribing 100 (count) | 60 | 2 | 25 / 28 |
| 6 | 3.4 Nine Black Beans + Lemures | Miles | Pietas 1,500, Brawling 800 | Pietas 300 (the rite, before the boss), Brawling about 150 (2 per point of damage, as rivals pay, plus the shades) | 60 | 2 | 22 / 27 |

Slice totals: 8 Dignitas, 230 denarii in purses, 112 min of quests on the fast route and 135 min typical (plus
side play: about 2.6 h for a typical player).

**Requirements, all met by a player who does no side play at all:** 1.2 needs Scribing 5 (he has exactly 5: 1.1 gives
450 against 320); 1.3 needs Streetwise 8 (he has 8: 1,100 against 980); the Vow to Jupiter needs Pietas 5 (he has 9
from *Birds*). Do not trim these awards without re-running `node tools/progression-sim.js`.

**Expected levels at the start of each beat** (no side play / typical / keen; re-run 19 Dec 2026 with the real
tutorial XP and the 30 s rival rest):

| Beat | Brawling | Pietas | Scribing | Streetwise | Oratory | Combat |
|---|---|---|---|---|---|---|
| 1.1 The Morning Call | 1 / 4 / 6 | 1 / 1 / 1 | 1 / 1 / 1 | 3 / 3 / 3 | 2 / 2 / 2 | 1 / 4 / 6 |
| 3.3 Birds | 1 / 4 / 6 | 1 / 1 / 1 | 5 / 5 / 5 | 4 / 4 / 4 | 3 / 3 / 3 | 1 / 4 / 6 |
| 1.2 Seven Copies | 1 / 6 / 8 | 9 / 9 / 9 | 5 / 5 / 5 | 6 / 6 / 6 | 5 / 5 / 5 | 3 / 8 / 10 |
| News from the Rubicon | 2 / 6 / 8 | 9 / 9 / 9 | 6 / 6 / 6 | 8 / 8 / 8 | 5 / 5 / 5 | 4 / 8 / 10 |
| 1.3 The Open Door | 2 / 6 / 9 | 9 / 9 / 9 | 6 / 7 / 7 | 8 / 8 / 9 | 6 / 6 / 6 | 4 / 8 / 11 |
| 3.4 Nine Black Beans (before the Lemures) | **4 / 8 / 11** | **9 / 9 / 9** | **9 / 9 / 9** | **10 / 10 / 11** | **7 / 7 / 7** | **6 / 10 / 13** |
| After the slice | 8 / 11 / 13 | 13 / 13 / 13 | 9 / 9 / 9 | 10 / 10 / 11 | 7 / 7 / 7 | 11 / 14 / 16 |

**Oratory only** (no side play, talks the crew down at *The Open Door*): reaches the Lemures at **Brawling 2, Oratory
8, combat 4**, half the advised 8 (Astra's estimate of ~4 was right).

Combat level = Brawling + ⌊Missile/4⌋ + ⌊Pietas/4⌋ (Missile stays 1 in the slice). Typical side play is 11 min of
rivals: about 35 kills, of which 4.4 min is fighting and 1.9 min is waiting for rivals to come back (keen: 63 kills,
5.4 min waiting); 6 odd jobs, 2 witnesses and 4 *Feud* stops. He reaches the Lemures with about **470 denarii** (none:
180; keen: 860).

**Kit at the Lemures** (worn, from today's drops, seeded; `brawl.js` `fighter()` numbers; drops are luck, so another
seed gives different pieces with similar totals):
- no side play: linen bindings, courier's tunic, the tutorial's painted parma: accuracy 19, defence 19, max hit 5,
  HP 22, block 9 (Oratory only: 17 / 17 / 4 / 20 / 9);
- typical: ash hasta (Reach), hide jerkin, felt cap, parma, wrist guards, hobnailed boots: accuracy 32, defence 29,
  max hit 9, HP 28, block 12;
- keen: Victor's gloves, veteran's coat, felt cap, parma, wrist guards, studded cingulum, bronze greaves, boots:
  accuracy 37, defence 40, max hit 9, HP 31, block 9.

**Gear tier reachable in the slice:** tier 1 (level 5) for anyone who fights a few rivals (typical players pass
Brawling 5 before *Seven Copies*). Tier 2 pieces (veteran's coat, greaves, galea, ash hasta; the parma from the
tutorial) already drop from the Subura and Argiletum rivals, but at Brawling 8 a typical player wears them under the
tier's level 10, so they show the level warning; keen players (Brawling 11) wear tier 2 properly.

**Tier 3 can be bought in the slice.** The M0 text said nothing in the slice should offer tier 3; that is not true of
today's code. Titus's Outfitter lists every `kit.js` item with a `cost`, and `main.js` `buyKit` checks only the purse:
the iron pugio (195 d), heavy pilum (285 d), oval scutum (365 d), gladius (420 d) and lorica hamata (510 d) are all
tier 3 (`gear.js`, Brawling 20) and on sale from day one. A typical player has about 470 d at the Lemures, so he can buy
the gladius or the scutum; a keen one (860 d) two of them. `gear.js` never blocks: the piece works at full strength
and Equipment shows "made for Brawling 20". It does not break the Lemures (a typical player with the gladius wins
100% either way: +4 accuracy, +1 max hit, +3 block over the hasta), but it shortcuts the rival ladder and the tier-2 drops. Recommendation
(a `main.js`/`gear.js` change for W2 or W6, not made here): at Titus, show a piece more than one tier above the
player's level greyed out with "Brawling 20" instead of a price, so tier 3 is for sale from Brawling 10 (tier 2's
level) and nothing in the slice sells it to a typical player; or, if a big early purchase is wanted, keep it and
accept the warning. The gear tiers in `gear-tiers.csv` now match `gear.js` (boots, Victor's gloves and the leather
cap tier 1; phalerae, Montefortino and pectorale tier 2).

**Vow to Jupiter: level 5** (spec 12). +5% accuracy while he strikes first in each exchange; made at the shrine at the
pits' edge before the fight for one offering (1 denarius). Unlocked by *Birds*; every slice player has Pietas 9 by then.

**The Lemures of the Puticuli, as built** (`lemures-data.js` today; the M0 recommendation, which W5 took):

| Part | Number |
|---|---|
| Advised combat (shown on the quest and the name bar) | **8** |
| Rite | **9** banishings; each is 9 correct actions (bean tap, bronze tap, words hold) on a **1100 ms** beat, about 10 s; window 460 ms + 8 ms per Pietas level above 1; a banishing gives back **1 HP** |
| Chief joins | after the 4th banishing |
| Robbers' chief | **level 7, HP 49 solo (+25 per extra fighter), accuracy 15, defence 12, max hit 4, one blow every 4 ticks (2.4 s)** |
| Shades | 3 at once, a grab every 9–11 s each (at least 2 s between any two), **2.5 s** telegraph, **2 HP** and 3 actions of rite meter |
| Food | the household gives **2 flatbreads** before the pits (the bot does not eat, so the odds below leave them out) |
| Loot | the chief's ledger page (always); Shroud pieces 1/40 each, guaranteed by kill 120 |

**What the game's own fight gives** (`simulate()`, 300 seeds each, Vow to Jupiter, no food; `node
tools/progression-sim.js`):

| Player at the Lemures | Combat | Wins (decent hands) | Fight length (median) | HP left | Wins (weak hands) |
|---|---|---|---|---|---|
| typical (side play 24 min) | 10 | **100%** | 1 min 48 s | 23 of 28 | 45% |
| keen | 13 | **100%** | 1 min 48 s | 28 of 31 | 64% |
| no side play | 6 | **74%** | 1 min 48 s | 10 of 22 | |
| no side play + 5 min of rivals first | 8 | 97% | 1 min 48 s | 15 of 24 | |
| no side play + 10 min of rivals first | 10 | **100%** | 1 min 48 s | 19 of 26 | 30% |
| Oratory only (talks the crew down) | 4 | **39%** | 1 min 49 s | 7 of 20 | |
| Oratory only + 10 min of rivals first | 9 | 100% | 1 min 48 s | 23 of 27 | |
| typical, bought the gladius (tier 3) | 10 | 100% | 1 min 48 s | 24 of 28 | |

What this means:
- **Not too hard.** A player with no side play wins three times in four on the story alone, and 10 minutes at the
  rivals takes him to 100%; even the Oratory-only player (combat 4) wins two in five, and every one of them also has
  the household's two flatbreads, which the bot ignores. No change to `lemures-data.js` is needed for difficulty.
- **The rite sets the length, the hands set the outcome.** Every decent-hands win takes about 1 min 48 s (nine
  banishings of ~10 s plus the intro; the chief dies inside that). Stats decide only how much health is left; sloppy
  rhythm (the bot's `weakHands`: wider timing jitter, 55% dodges) loses half the fights even at combat 10-13, because
  grabs both hurt and break the meter. That is the design (rhythm boss), but if W5 wants more than a coin flip for
  clumsy thumbs, the levers are the grabs, not the chief: `grab.dmg` [2, 2] → [1, 2] lifts weak hands to 77% (typical)
  and 63% (no side play + 10 min); `rite.grabLoss` 3 → 2 to 71% and 58%. Decent hands stay at 100%.
- **The 2–3 minute fight of the plan** is a rite-length choice, and a longer rite is also harder for the weak: `rite.beatMs`
  1100 → 1300 gives about 2 min 10 s (typical 100%, no side play 63%, Oratory only 24%); `rite.perRite` 9 → 12 about
  2 min 27 s (100% / 61% / 15%). If W5 lengthens the rite, keep the 10-minute training nudge in W6's hint.
- W6 should still show advised combat 8 and point under it at the training rivals: the Oratory-only player is the one
  who needs that nudge (combat 4, 39%).
