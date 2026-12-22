# Progression model (milestones M0 and M2)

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
| `docs/progression/recipes.csv` | M2: the crafting ladders to 20 (Weaving, Medicine, Cooking, Pottery, Metalwork): inputs, seconds, XP, first-make XP, sale value, healing, use |
| `docs/progression/training.csv` | M2: gathering nodes, imports and their prices, and the training methods of Athletics, Pietas, Scribing, Streetwise, Oratory |
| `docs/progression/gear-m2.csv` | M2: every piece of tiers 0–3 with stats, level, Titus price, drop source and Metalwork recipe |
| `docs/progression/shortcuts.csv` | M2: the seven shortcuts inside the walls and their Athletics levels |
| `tools/progression-sim.js` | The simulator (Node, no dependencies; also exports its functions). `--m2` prints the M2 tables |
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
`streets.js` rates. The tutorial pays the one training bout `field.js` really pays (a 4 HP cutpurse: Brawling 8; since F3, 21 Dec 2026, he
has a level 2 rival's ordinary 8 HP: Brawling 16, still level 1).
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

Re-run 19 Dec 2026 with the M2 numbers in `quests.csv` (higher Ink and Wax and Hearth awards, below): every route
still reaches the capstone; typical training fell from 9.3–17.7 h to 8.5–16.6 h. The prose below quotes the M0 run.

| Profile | Routes reaching 9.8 | Quest h | Training h (min-max) | Total h | Dignitas at 9.1 | Combat at end | Income d | Sinks d | Lowest balance |
|---|---|---|---|---|---|---|---|---|---|
| efficient | 35/35 | 30.3-33.2 | 6.6-13.1 | 38.8-44.9 | 100-114 | 59-68 | 11640-13543 | 3907-4407 | 10 |
| typical | 35/35 | 37.5-41.1 | 8.5-16.6 | 47.8-56.2 | 100-114 | 59-68 | 12096-14192 | 3996-4542 | 12 |
| low | 35/35 | 45.0-49.3 | 16.6-28.5 | 61.6-76.8 | 100-114 | 59-68 | 12945-15797 | 3946-4887 | 12 |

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
| cross + hearth + bread + sand | 39.0 | 12.9 | 51.9 | 105 | - | 45/45/40/40 | 60 | 12686 / 4094 |
| cross + hearth + bread + road | 39.0 | 13.0 | 52.0 | 106 | - | 45/45/40/40 | 62 | 13010 / 4017 |
| cross + hearth + bread + silver | 38.5 | 16.4 | 54.9 | 102 | - | 45/45/40/40 | 59 | 12900 / 4082 |
| cross + hearth + bread + dead | 41.1 | 9.7 | 50.8 | 112 | - | 45/45/40/41 | 62 | 12730 / 4283 |
| cross + hearth + sand + road | 37.7 | 13.1 | 50.8 | 101 | - | 45/45/40/40 | 61 | 12695 / 4052 |
| cross + hearth + sand + silver | 37.9 | 14.2 | 52.1 | 100 | S8 | 45/45/40/40 | 59 | 12497 / 4072 |
| cross + hearth + sand + dead | 39.8 | 12.3 | 52.0 | 107 | - | 45/45/40/44 | 65 | 13019 / 4265 |
| cross + hearth + road + silver | 37.9 | 14.5 | 52.4 | 101 | S8 | 45/45/40/40 | 61 | 12833 / 3996 |
| cross + hearth + road + dead | 39.8 | 9.3 | 49.0 | 108 | - | 45/45/40/41 | 64 | 12620 / 4212 |
| cross + hearth + silver + dead | 39.3 | 11.7 | 51.0 | 104 | - | 45/45/40/41 | 62 | 12545 / 4181 |
| cross + bread + sand + road | 38.6 | 13.2 | 51.9 | 106 | - | 45/45/40/40 | 61 | 12788 / 4131 |
| cross + bread + sand + silver | 38.2 | 13.8 | 52.0 | 102 | - | 45/45/40/40 | 59 | 12336 / 4116 |
| cross + bread + sand + dead | 40.7 | 13.9 | 54.6 | 112 | - | 45/45/40/47 | 67 | 13503 / 4375 |
| cross + bread + road + silver | 38.1 | 15.1 | 53.2 | 103 | - | 45/45/40/40 | 61 | 12899 / 4084 |
| cross + bread + road + dead | 40.7 | 8.5 | 49.2 | 113 | - | 45/45/40/42 | 64 | 12636 / 4310 |
| cross + bread + silver + dead | 40.2 | 11.6 | 51.8 | 109 | - | 45/45/40/42 | 62 | 12701 / 4307 |
| cross + sand + road + silver | 37.5 | 10.3 | 47.8 | 101 | S8 | 45/45/40/40 | 59 | 12096 / 4015 |
| cross + sand + road + dead | 39.4 | 13.0 | 52.5 | 108 | - | 45/45/40/45 | 67 | 13055 / 4404 |
| cross + sand + silver + dead | 39.0 | 15.8 | 54.8 | 104 | - | 45/45/40/44 | 65 | 12906 / 4399 |
| cross + road + silver + dead | 38.9 | 12.8 | 51.8 | 105 | - | 45/45/40/42 | 64 | 12591 / 4346 |
| hearth + bread + sand + road | 39.0 | 14.9 | 53.9 | 107 | - | 45/45/40/40 | 62 | 13388 / 4266 |
| hearth + bread + sand + silver | 38.6 | 15.9 | 54.5 | 103 | - | 45/45/40/40 | 60 | 13121 / 4333 |
| hearth + bread + sand + dead | 41.1 | 12.9 | 54.0 | 113 | - | 45/45/40/43 | 64 | 13532 / 4539 |
| hearth + bread + road + silver | 38.5 | 15.4 | 53.9 | 104 | - | 45/45/40/40 | 62 | 13298 / 4172 |
| hearth + bread + road + dead | 41.1 | 11.2 | 52.2 | 114 | - | 45/45/40/40 | 63 | 13610 / 4402 |
| hearth + bread + silver + dead | 40.6 | 12.9 | 53.5 | 110 | - | 45/45/40/40 | 61 | 13306 / 4482 |
| hearth + sand + road + silver | 37.9 | 15.6 | 53.5 | 102 | S8 | 45/45/40/40 | 61 | 13267 / 4241 |
| hearth + sand + road + dead | 39.8 | 13.1 | 52.9 | 109 | - | 45/45/40/43 | 65 | 13594 / 4446 |
| hearth + sand + silver + dead | 39.3 | 14.0 | 53.4 | 105 | - | 45/45/40/41 | 63 | 13221 / 4432 |
| hearth + road + silver + dead | 39.3 | 11.1 | 50.4 | 106 | - | 45/45/40/40 | 63 | 12838 / 4339 |
| bread + sand + road + silver | 38.2 | 16.4 | 54.6 | 104 | - | 45/45/40/40 | 61 | 13233 / 4291 |
| bread + sand + road + dead | 40.8 | 15.4 | 56.2 | 114 | - | 45/45/40/47 | 68 | 14192 / 4521 |
| bread + sand + silver + dead | 40.3 | 15.7 | 56.0 | 110 | - | 45/45/40/45 | 66 | 13696 / 4542 |
| bread + road + silver + dead | 40.3 | 10.4 | 50.7 | 111 | - | 45/45/40/41 | 64 | 12869 / 4438 |
| sand + road + silver + dead | 39.0 | 16.6 | 55.6 | 106 | - | 45/45/40/45 | 67 | 13662 / 4535 |

### All quests ("Dignitas cape")

- efficient: complete, 94 quests, 50.6 h quests + 1.4 h training = 52.0 h, Dignitas 222, total level 397, combat 70
- typical: complete, 94 quests, 62.5 h quests + 1.8 h training = 64.3 h, Dignitas 222, total level 397, combat 70
- low: complete, 94 quests, 75.0 h quests + 12.9 h training = 87.8 h, Dignitas 222, total level 406, combat 69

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

## Numbers for M2

For W2 (text), W3 (Athletics, Pietas, vows, shortcuts), W4 (gear, crafting, Metalwork, the XP rebalance), W5 (the
mini-games that double as training) and W7 (wiring). Built 19 Dec 2026 by M2-W1 from the code at `b630215`. Data in
`docs/progression/recipes.csv`, `training.csv`, `gear-m2.csv`, `shortcuts.csv` and the M2 rows of `quests.csv`; run
`node tools/progression-sim.js --m2` for every table below; `tests/progression.test.js` checks the exit criteria.

**Verdict.** *Ink and Wax* holds: from the end of M1 (the M1 typical player) a typical player plays the series
(1.4–1.8, 3.1, 3.2, *The Muster Line*) in **5.2 h**, the whole M2 stretch (with the Feud and the grain story) in
**10.7 h**, and trains **15%** of that time, with **every spec gate kept**, on three conditions: the M2 awards below,
the Feud chapter-end awards of the M0 table wired, and two repeatable training methods that reuse W5's mini-games
(Scribing at the copy desk and cipher table, Streetwise at the auctions). Without the two methods the spec gates are a
wall (72% training); the fallback gates in section 4 fix that.

### 1. XP rebalance (W4: gathering and crafting; W3: Athletics and Pietas)

Today the code pays **36,000–70,000 XP/h** for gathering and crafting loops (`main.js` `startWork`: gather max(0.55,
1.7 − 0.14 L) s for 10 XP; every craft 1.15 s for 20 × recipe level), a lamp offering 30 Pietas per tap (~24,000
XP/h), and running at most 720 Athletics XP/h. The new numbers put every skill's best method on §7.2:

| Skill | Best XP/h, levels 1–10 (today) | 10–20 (today) | 20–25 | Hours 1 → 20 (spec 1.9) | Imports 1 → 20 |
|---|---|---|---|---|---|
| Weaving | 2,859 (42,176) | 4,536 (58,030) | 4,558 | 1.7 | 65 d |
| Medicine | 2,859 (41,534) | 4,542 (57,600) | 4,855 | 1.7 | 219 d |
| Cooking | 2,859 (48,985) | 4,512 (65,620) | 5,319 | 1.7 | 298 d |
| Pottery | 2,910 (49,822) | 4,449 (69,429) | 5,319 | 1.7 | 85 d |
| Metalwork | 2,374 (39,551) | 4,396 (45,474) | 5,496 | 1.9 | 461 d |
| Harvest | 2,944 (36,352) | 4,770 (58,909) | 5,523 | 1.7 | - |
| Athletics | 2,646 (720) | 4,973 (720) | 5,702 | 1.7 | - |
| Pietas | 2,430 (23,679) | 4,248 (27,971) | 5,328 | 1.9 | - |
| Scribing (proposed methods) | 2,592 | 4,597 | 5,508 | 1.8 | - |

Best method = the best recipe or node at that level made over and over with materials to hand, 90% of the clock in
actions (`EFF`). The tests hold every skill to 2,100–3,200 XP/h at 1–10 and 3,900–5,200 at 10–20, never more than
1.35× its band at any level.

**Gathering (Harvest).** Time per gather = node base × (1 − 0.02 × min(Harvest − 1, 10)) s, so 18% faster by
Harvest 11 and flat after ("each level speeds gathering" still true to 11). Yield unchanged (2; 4 with the panniers;
+1 with a Laurel token). XP per gather by node (table in section 2): the six old nodes 2 XP at 2.8 s, fish 3 XP at
3.6 s; new nodes madder (Harvest 10), myrtle (15), ash wood (20).

**Crafting.** Every recipe has its own time and XP (section 2): 3 s for 2 XP at level 1 up to 6.7 s for 11–20 XP at
level 20; Metalwork pieces 10–18 s. XP stays a whole number (saves require it). **First make:** the first time a
player makes each recipe it pays a one-off lesson (`first_xp`: today's 20 × level for the existing recipes, 20 × level
for the new ones), so the first hour plays as today: the first tablet still lifts Pottery to 2 for the grain story's
lamp, the first bread Cooking to 2 for the stew. Only repeats are slower.

**Pietas (W3).** Two methods:
- *Offering rounds* (from *Birds*): a 5 s rite at a street shrine (compitum); a shrine takes one offering, then rests
  60 s; a round of six shrines about 40 m apart gives one offering every ~12 s. XP per offering: lamp **9** (was 30),
  libum **6** (was 15), wine or oil 6. About 2,400 XP/h; the Laurel token stays on the lamp.
- *Temple rites* (Pietas 10): a 75 s rhythm rite on the beans-rite engine plus the walk, one offering (lamp, libum,
  savillum counts as two, myrtle wreath, wine). XP **100 + 4 per level above 10**; **+50%** on a festival day of the
  story calendar (Lupercalia 15 Feb, Parentalia 13–21 Feb, Quirinalia 17 Feb, Terminalia 23 Feb, Liberalia 17 Mar,
  Quinquatrus 19 Mar, Fordicidia 15 Apr, Cerialia 19 Apr, Parilia 21 Apr, Lemuria 9 May). 3,600 XP/h at 10, 4,300
  at 15, 5,000 at 20 (festival days above the band, on purpose and rare).

**Athletics (W3).** Running keeps today's trickle (1 XP per 25 m, at most 12 a minute). Two courses:
- *Laps of the Circus* (from 3.1): one timed lap about 55 s plus the turn; **45 XP + 1 per level above 1**.
- *Campus course* (Athletics 10: run, jump the ditch, swim the bend, climb the rope; ~90 s plus the walk back):
  **140 XP + 3 per level above 10**.
- *Shortcuts*: the first crossing pays 10 × its level once; later uses 8 XP (a convenience, not a method).

**Scribing and Streetwise (proposed; W5 builds the games anyway).** Neither skill has a repeatable method today (odd
jobs and street events give ~400–600 XP/h), and the 1.6/1.7 gates need one:
- *Copy work for Aquila* (from 1.1, Scribing 1): the existing copy mini-game, repeatable; one letter ~40 s, **40 XP**,
  2 d.
- *The clerks' table at the Aerarium* (from 1.4, Scribing 10): W5's Greek cipher, then the petition sort; one job
  ~70 s, **100 XP + 3 per level above 10**, 4 d + 1 d per 5 levels. 4,000–5,300 XP/h.
- *Auctions in the Forum* (from 1.6, Streetwise 15): W5's shill-spotting auction, repeatable; one auction ~70 s,
  **95 XP + 3 per level above 15**, 3 d. 3,800–4,700 XP/h.

**Oratory.** No change to its methods, but cap the Insula gift (today unlimited: 12 Oratory XP per linen band, about
5,000 XP/h with the new weaving and 40,000 from a stock of bands): **one band per Insula per 2 minutes**.

### 2. Crafting ladders to 20 (W4)

**Existing recipes keep their keys and their levels 1–3**, not moved to 1/5/10: the grain story needs a lamp (Pottery
2), a tablet and a stew (Cooking 2) in the first hour, Rufus wants two stews, and the contracts ask for vases and feast
baskets; moving them to 5 and 10 would put a grind in the opening. So each skill has three recipes at 1–3 (the "1"
rung) and new ones at 5, 10, 15 and 20. Metalwork moves from the Subura kiln to a **forge at the Velabrum** (the
rivets go with it). Sale values are in **asses** (16 to the denarius), at today's market scale for raw goods.

**Weaving**

| Lv | Key | Name | Inputs | s | XP | First make | Sells (as) | Heals | Use |
|---|---|---|---|---|---|---|---|---|---|
| 1 | `band` | Linen band | 2 flax | 3 | 2 | 20 | 6 | - | Bandages and wicks: care kits; the Insula tenants (Oratory); lanterns; under-armour |
| 2 | `cloth` | Dyed cloth | 3 flax, 1 mint | 4 | 3 | 40 | 14 | - | Madder cloth; dressing the litter bearers in 1.5 (optional gift) |
| 3 | `sail` | Sailcloth | 1 dyed cloth, 1 linen band, 2 flax | 4.8 | 4 | 60 | 30 | - | Trade good (Titus); sails for expeditions later |
| 5 (new) | `felt` | Wool felt | 1 flax, 2 raw wool | 5 | 5 | 100 | 14 | - | Helmet and shield linings (Metalwork scutum); under-armour |
| 10 (new) | `redcloth` | Madder-red cloth | 1 dyed cloth, 2 madder root | 6 | 11 | 200 | 40 | - | Red cloak (cosmetic); padded subarmalis; a strong trade good |
| 15 (new) | `subarmalis` | Linen subarmalis | 2 linen band, 2 wool felt | 6.2 | 16 | 300 | 60 | - | Under-armour: +2 max HP under any body armour (one worn) |
| 20 (new) | `padded` | Padded subarmalis | 1 madder-red cloth, 2 wool felt, 2 linen band | 6.7 | 18 | 400 | 110 | - | Under-armour: +4 max HP and +1 defence under any body armour (replaces the linen one) |

**Medicine**

| Lv | Key | Name | Inputs | s | XP | First make | Sells (as) | Heals | Use |
|---|---|---|---|---|---|---|---|---|---|
| 1 | `tonic` | Mint tonic | 2 mint, 1 spring water | 3 | 2 | 20 | 6 | 8 | Heals 8 in a fight |
| 2 | `salve` | Olive salve | 2 mint, 2 olives | 4 | 3 | 40 | 14 | 12 | Heals 12 in a fight |
| 3 | `kit` | Care kit | 1 olive salve, 1 linen band, 1 mint tonic | 4.8 | 4 | 60 | 40 | 16 | Heals 16 in a fight |
| 5 (new) | `poultice` | Barley poultice | 1 mint, 1 wheat (spelt), 1 spring water | 5 | 5 | 100 | 10 | 10 | Heals 10 in a fight; cheap from the gardens |
| 10 (new) | `antidote` | Antidote | 2 mint, 1 posca, 1 olive oil | 6 | 8 | 200 | 30 | 6 | Cures poison (Strix and Serpent fights later; the shills' poisoned wine in 1.6 if W2 wants it); heals 6 |
| 15 (new) | `dressing` | Wound dressing | 2 linen band, 1 olive salve, 1 diluted wine | 6.2 | 12 | 300 | 50 | 22 | Heals 22 in a fight |
| 20 (new) | `case` | Physician's case | 1 care kit, 1 antidote, 1 wound dressing | 6.7 | 20 | 400 | 140 | 30 | Heals 30 in a fight and cures poison |

**Cooking**

| Lv | Key | Name | Inputs | s | XP | First make | Sells (as) | Heals | Use |
|---|---|---|---|---|---|---|---|---|---|
| 1 | `bread` | Flatbread | 2 wheat (spelt), 1 spring water | 3 | 2 | 20 | 4 | 4 | Heals 4; the grain story and contracts |
| 1 | `libum` | Honey cake | 1 wheat (spelt), 1 mint | 3 | 2 | 20 | 5 | - | Offering at a street shrine (Pietas 6 XP) |
| 2 | `stew` | Fish stew | 1 spring water, 1 river fish, 1 olives | 4 | 3 | 40 | 10 | 7 | Heals 7 in a fight; Rufus wants two (A Long Road South) |
| 3 | `feast` | Feast basket | 1 flatbread, 1 fish stew, 1 olives | 4.8 | 4 | 60 | 30 | 12 | Heals 12 in a fight; contracts |
| 5 (new) | `puls` | Puls | 2 wheat (spelt), 1 olive oil | 5 | 5 | 100 | 10 | 9 | Heals 9 in one craft (the feast needs three) |
| 10 (new) | `patina` | Fish in garum | 2 river fish, 1 garum, 1 mint | 6 | 8 | 200 | 36 | 14 | Heals 14 in a fight |
| 15 (new) | `ration` | Hard-baked bread | 3 wheat (spelt), 1 olive oil | 6.2 | 9 | 300 | 24 | 6 | Expedition card (1.4 and later): +40 stamina on the road; heals 6 |
| 20 (new) | `savillum` | Savillum | 2 wheat (spelt), 1 honey, 1 sheep's cheese | 6.7 | 11 | 400 | 48 | 18 | Heals 18; counts as two offerings at a temple rite |

**Pottery**

| Lv | Key | Name | Inputs | s | XP | First make | Sells (as) | Heals | Use |
|---|---|---|---|---|---|---|---|---|---|
| 1 | `tablet` | Clay tablet | 2 red clay | 3 | 2 | 20 | 5 | - | The grain story; seal moulds |
| 2 | `lamp` | Oil lamp | 2 red clay, 1 olives | 4 | 3 | 40 | 12 | - | Shrine offering (Pietas 9 XP); the grain story; the Laurel token |
| 3 | `vase` | Painted vase | 3 red clay, 1 spring water, 2 olives | 4.8 | 4 | 60 | 30 | - | The Domus patron; contracts |
| 5 (new) | `amphora` | Amphora | 4 red clay, 1 spring water | 5 | 5 | 100 | 16 | - | Contracts at the board; storage for garum and oil (Ostia contracts later) |
| 10 (new) | `lantern` | Closed lantern | 3 red clay, 1 olive oil, 1 linen band | 6 | 8 | 200 | 36 | - | Does not go out underground: the Aerarium vaults (1.7 hiding phase) and later the Cloaca; keeps the Vow to Vesta lamp lit |
| 15 (new) | `mould` | Seal mould | 2 red clay, 1 clay tablet, 1 olives | 6.2 | 11 | 300 | 40 | - | Scribing: one free hint on a seal or cipher puzzle (used up); 1.8 spot a forged seal |
| 20 (new) | `antefix` | Painted antefix | 4 red clay, 1 spring water, 1 madder root | 6.7 | 11 | 400 | 90 | - | The Domus patron pays well; house decoration later |

**Metalwork**

| Lv | Key | Name | Inputs | s | XP | First make | Sells (as) | Heals | Use |
|---|---|---|---|---|---|---|---|---|---|
| 1 | `rivets` | Bronze rivets | 2 scrap bronze, 1 red clay | 3 | 2 | 20 | 6 | - | Fittings; lorica hamata (rivets close each ring) |
| 1 (new) | `bronzebar` | Bronze bar | 1 copper cake, 1 tin, 1 charcoal | 6 | 4 | 20 | 10 | - | Smelted at the Velabrum forge from bought copper and tin; every bronze piece |
| 5 (new) | `fittings` | Bronze fittings | 1 bronze bar, 1 bronze rivets | 5 | 5 | 100 | 16 | - | Buckles and hinges for every forged piece |
| 10 (new) | `greaves` | Bronze greaves | 3 bronze bar, 1 bronze fittings | 10 | 30 | 200 | - | - | Tier 2 legs (defence 3) |
| 10 (new) | `montefortino` | Montefortino helmet | 3 bronze bar, 1 bronze fittings, 1 wool felt | 10 | 30 | 200 | - | - | Tier 2 head (defence 4; max HP 1) |
| 10 (new) | `pectorale` | Bronze pectorale | 4 bronze bar, 1 bronze fittings | 12 | 36 | 200 | - | - | Tier 2 body (defence 7) |
| 15 (new) | `ironbar` | Iron bar | 1 iron bloom, 2 charcoal | 6.2 | 9 | 300 | 8 | - | Wrought iron for the tier-3 kit and mending iron |
| 15 (new) | `mend` | Mend a dented piece | 1 iron bar | 6.2 | 9 | - | - | - | Restores a dented tier 2 or 3 piece (one bar of its own metal) |
| 20 (new) | `pugio` | Iron pugio | 2 iron bar, 1 bronze fittings | 10 | 24 | 400 | - | - | Tier 3 weapon |
| 20 (new) | `gladius` | Gladius hispaniensis | 3 iron bar, 2 bronze fittings | 13 | 32 | 400 | - | - | Tier 3 weapon |
| 20 (new) | `pilum` | Heavy pilum | 2 iron bar, 1 ash wood | 10 | 20 | 400 | - | - | Tier 3 missile weapon |
| 20 (new) | `scutum` | Oval scutum | 1 iron bar, 3 ash wood, 2 wool felt | 10 | 18 | 400 | - | - | Tier 3 shield |
| 20 (new) | `coolus` | Coolus helmet | 3 bronze bar, 1 bronze fittings, 1 wool felt | 10 | 30 | 400 | - | - | Tier 3 head |
| 20 (new) | `mail` | Lorica hamata | 6 iron bar, 6 bronze rivets | 18 | 44 | 400 | - | - | Tier 3 body |

**Gathering nodes (Harvest) and imports**

| Key | Node | Harvest | Where | Base s | XP | Status |
|---|---|---|---|---|---|---|
| `water` | Spring water | 1 | Forum fountain | 2.8 | 2 | existing |
| `grain` | Wheat (spelt) | 1 | Market gardens | 2.8 | 2 | existing |
| `olives` | Olives | 1 | Market gardens | 2.8 | 2 | existing |
| `herbs` | Mint | 1 | Aventine herb terrace | 2.8 | 2 | existing |
| `flax` | Flax | 1 | Campus Martius | 2.8 | 2 | existing |
| `clay` | Red clay | 1 | Tiber bank | 2.8 | 2 | existing |
| `fish` | River fish | 1 | Tiber pier | 3.6 | 3 | existing |
| `madder` | Madder root | 10 | Market gardens (dye beds) | 3.6 | 4 | new |
| `myrtle` | Myrtle | 15 | Aventine slope above the Circus | 4 | 5 | new |
| `ash` | Ash wood | 20 | Janiculum slopes (by the Janiculum pass) | 4.4 | 6 | new |

Imports at Titus (asses each, retail): raw wool (`wool`) 2 new, garum (`garum`) 6 new, honey (`honey`) 3 new, sheep's cheese (`cheese`) 4 new, olive oil (`oil`) 5, diluted wine (`wine`) 6, posca (`posca`) 3, scrap bronze (`scrap`) 4, copper cake (`copper`) 4 new, tin (`tin`) 3 new, charcoal (`charcoal`) 1 new, iron bloom (`bloom`) 5 new

**Metalwork.** Bronze is smelted from bought copper and tin (bronze bar ≈ 8 asses of metal: an as was itself bronze),
iron from a bought Elban bloom. Metalwork 1 → 20 takes 1.9 h and ~460 d of imports at the best method (a real sink,
within a mid-game purse). Forging the whole tier-3 set takes about **15 d of metal** against **2,065 d at Titus**:
that saving is what the skill is for. Bronze tier-2 pieces (greaves, Montefortino, pectorale) need Metalwork 10, the
iron set 20 (the gate is a block for forging, as recipes are). **Dents and mending** (the "repairs"): losing a fight
dents the body armour worn (−50% of its defence) until mended: at the forge with Metalwork at the piece's tier level
and one bar of its metal (6.2 s, 9 XP; bronze pieces take a bronze bar), or by Titus's smith for 5% of its price.

**Selling (recommended, W4's call).** Today Titus pays the listed price for any quantity: at the new speeds raw goods
alone pay ~100–160 d/h and the Domus pays 52 d per vase, unlimited (§8.5 says crafting pays 40–100 d/h early). Proposed:
Titus pays the listed price for the **first 20 of each good in any real hour**, then 1 as; the Domus takes **one piece
per 30 minutes**. With that cap every recipe made from gathered goods sells for 20–130 d/h in a self-sufficient loop (`Loop income`
column of `--m2`), and the recipes that use imports (most of Metalwork, puls, garum, antidotes, felt) lose money if
sold in bulk, as a sink should.

### 3. Gear tiers 0–3 (W4)

Level gates are Brawling (Missile for the sling and pilum) 1 / 5 / 10 / 20, warnings for wearing as today. **Titus
sells up to one tier above the player's own** (his tier = the highest tier whose level his Brawling has reached): at
Brawling 1–4 he sees tiers 0–1, at 5–9 up to tier 2, at 10–19 up to tier 3. Anything above shows greyed with "Brawling
20" instead of a price. New: the **Coolus helmet** (tier 3) and an **under-armour** slot for the two subarmales
(worn under any body armour; one at a time).

| Tier | Level | Piece (`id`) | Slot | Acc / Def / Hit / Block / Max HP | Titus d | Source | Recipe |
|---|---|---|---|---|---|---|---|
| 0 | Brawling 1 | Linen bindings (`linen`) | weapon | 0 / 0 / 0 / 0 / 0 | - | start | - |
| 0 | Brawling 1 | Courier's tunic (`tunic`) | armour | 0 / 0 / 0 / 0 / 0 | - | start | - |
| 0 | Brawling 1 | Felt vest (`vest`) | armour | 0 / 3 / 0 / 0 / 0 | - | Salt quay rivals | - |
| 0 | Brawling 1 | Felt cap (`cap`) | head | 0 / 1 / 0 / 0 / 0 | 32 | Titus; Cattle market rivals | - |
| 0 | Brawling 1 | Wool sagum (`sagum`) | cape | 0 / 0 / 0 / 0 / 3 | 57 | Titus | - |
| 1 | Brawling 5 | Dock gloves (`gloves`) | weapon | 2 / 0 / 1 / 0 / 0 | - | Salt quay rivals | - |
| 1 | Brawling 5 | Indigo bindings (`indigo`) | weapon | 4 / 0 / 1 / 0 / 0 | - | Subura rivals | - |
| 1 | Brawling 5 | Hide jerkin (`hide`) | armour | 0 / 5 / 0 / 0 / 0 | - | Subura rivals | - |
| 1 | Brawling 5 | Victor's gloves (`prize`) | weapon | 6 / 0 / 2 / 0 / 0 | - | North road rivals | - |
| 1 | Brawling 5 | Hobnailed boots (`boots`) | feet | 0 / 0 / 0 / 0 / 2 | 41 | Titus; Cattle market rivals | - |
| 1 | Brawling 5 | Wrist guards (`guards`) | hands | 3 / 0 / 0 / 0 / 0 | 95 | Titus; Argiletum rivals | - |
| 1 | Brawling 5 | Studded cingulum (`cingulum`) | cape | 2 / 2 / 0 / 0 / 0 | 86 | Titus; Argiletum rivals; Feud prize | - |
| 1 | Brawling 5 | Leather cap (`leathercap`) | head | 0 / 2 / 0 / 0 / 0 | 48 | Titus | - |
| 1 | Missile 5 | Balearic sling (`sling`) | weapon | 4 / 0 / 1 / 0 / 0, speed 3, reach 7 | 45 | Titus; Subura rivals | - |
| 2 | Brawling 10 | Bronze greaves (`greaves`) | legs | 0 / 3 / 0 / 0 / 0 | 160 | Titus; Argiletum rivals | greaves (Metalwork 10) |
| 2 | Brawling 10 | Painted parma (`parma`) | shield | 0 / 4 / 0 / 9 / 0 | 200 | tutorial gift; Titus; Janiculum rivals | - |
| 2 | Brawling 10 | Crested galea (`galea`) | head | 0 / 5 / 0 / 0 / 0 | 220 | Titus; Esquiline road rivals | - |
| 2 | Brawling 10 | Veteran's coat (`bronze`) | armour | 0 / 8 / 0 / 0 / 0 | - | North road rivals | - |
| 2 | Brawling 10 | Ash hasta (`hasta`) | weapon | 6 / 0 / 3 / 3 / 0, speed 3, reach 2.6 | 175 | Titus; North road rivals | - |
| 2 | Brawling 10 | Carnelian ring (`signet`) | ring | 0 / 0 / 1 / 0 / 0 | 250 | Titus | - |
| 2 | Brawling 10 | Drill phalerae (`phalerae`) | cape | 1 / 2 / 0 / 0 / 3 | - | The Muster Line (first win) | - |
| 2 | Brawling 10 | Montefortino helmet (`montefortino`) | head | 0 / 4 / 0 / 0 / 1 | 185 | Titus | montefortino (Metalwork 10) |
| 2 | Brawling 10 | Bronze pectorale (`pectorale`) | armour | 0 / 7 / 0 / 0 / 0 | 265 | Titus | pectorale (Metalwork 10) |
| 3 | Brawling 20 | Iron pugio (`pugio`) | weapon | 7 / 0 / 1 / 2 / 0, speed 2, reach 1.45 | 195 | Titus; Esquiline road and Janiculum rivals | pugio (Metalwork 20) |
| 3 | Missile 20 | Heavy pilum (`pilum`) | weapon | 8 / 0 / 6 / 0 / 0, speed 4, reach 5 | 285 | Titus; Janiculum rivals; Feud prize | pilum (Metalwork 20) |
| 3 | Brawling 20 | Oval scutum (`scutum`) | shield | 0 / 7 / 0 / 15 / 0 | 365 | Titus; Appian tombs rivals | scutum (Metalwork 20) |
| 3 | Brawling 20 | Gladius hispaniensis (`gladius`) | weapon | 10 / 0 / 4 / 6 / 0, speed 3, reach 1.85 | 420 | Titus; Appian tombs and Caelian rivals | gladius (Metalwork 20) |
| 3 | Brawling 20 | Lorica hamata (`mail`) | armour | 0 / 11 / 0 / 0 / 0 | 510 | Titus; Caelian and Flavian sand rivals | mail (Metalwork 20) |
| 3 | Brawling 20 | Coolus helmet **new** (`coolus`) | head | 0 / 6 / 0 / 0 / 2 | 290 | Titus; Caelian rivals (proposed: add to kit.js prizes[8]) | coolus (Metalwork 20) |
| 2 | Brawling 10 | Linen subarmalis **new** (`subarmalis`) | under | 0 / 0 / 0 / 0 / 2 | - | Weaving 15 | subarmalis (Weaving 15) |
| 3 | Brawling 20 | Padded subarmalis **new** (`padded`) | under | 0 / 1 / 0 / 0 / 4 | - | Weaving 20 | padded (Weaving 20) |

### 4. The M2 quests (W2 text, W7 wiring)

Fixed XP is paid on completion; in-quest XP by the steps named. Introductions follow §7.4: a minor one (500 XP) goes
to a skill at 10 or more, the player's choice (the model gives it to the skill furthest short of a gate ahead:
**Scribing** for every profile on 1.4, 1.5 and 1.6); the great one on 1.7 needs a skill at 40, so it is **kept as a
letter of introduction** until one is.

| # | Quest | Tier | Fixed XP | In-quest XP | Intro | Dignitas | Denarii | Minutes fast / typical | Gate |
|---|---|---|---|---|---|---|---|---|---|
| 3.1 | Water for Vesta | Tiro | Pietas 400, Athletics 200 | Athletics 150 (the carry) | - | 1 | 20 | 15 / 20 | (Pietas open) |
| 6.1 | The Muster Line | Miles | Brawling 1,500, Missile 500, Athletics 500 | Brawling ~180 (`legion.js`, first win) | - | 2 | 60 | 10 / 15 | - |
| 1.4 | Letters for Formiae | Miles | Scribing 1,200, Streetwise 600, Oratory 500, Athletics 200 | Scribing 300 (cipher); each road event ~100 in the skill used (talk Oratory 150, bribe Streetwise 150, outrun Athletics 100 in all) | minor | 2 | 60 | 30 / 38 | 1.3, Feud ch. 1 |
| 1.5 | The Bearers' Strike | Miles | Oratory 1,500, Streetwise 1,000 | Oratory 300, Streetwise 100 | minor | 2 | 60 | 25 / 32 | Oratory 12 |
| 3.2 | Mola Salsa | Tiro | Pietas 350, Harvest 125, Cooking 125 | Harvest 100, Cooking 100 | - | 1 | 20 | 18 / 22 | 3.1, **Harvest 5, Cooking 3** |
| 1.6 | The Auction of the Absent | Optio | Scribing 3,000, Streetwise 2,000, Oratory 1,000 | Streetwise 600 (spotting shills is crowd reading), Scribing 400 (the initials), Oratory 300 (the bids) | minor | 3 | 150 | 40 / 50 | 1.4, Scribing 20 |
| 1.7 | The Doors of Saturn | Centurio | Scribing 6,000, Streetwise 4,000, Oratory 2,000 (spec) | Scribing 1,000 (the inventory), Streetwise 1,000 (hiding the ledger) | great (held) | 4 | 350 | 70 / 85 | 1.6, *The Muster Line*, Brawling 20, Scribing 28, Streetwise 25 |
| 1.8 | Under Lepidus | Optio | Scribing 2,500, Oratory 2,000 | Scribing 900 (the petitions) | - | 3 | 150 | 40 / 50 | 1.7 |

Ink and Wax still totals Dignitas 18. Every award is inside its §7.4 band (the test checks).

**The Feud chapter-end awards (W7, needed).** The M0 table gives each Feud chapter an end award that the code does
not pay yet: odd chapters Streetwise 200, Brawling 150, Oratory 100; even chapters Streetwise 200, Scribing 150,
Oratory 100. Without them a typical player trains Oratory 56 min before 1.5 and 27% of M2 in all (variant below).

**The gates, played** (levels after any training; the M1 typical player starts M2 at Brawling 11, Pietas 13,
Scribing 9, Streetwise 11, Oratory 7, with 532 d):

| Before | Typical: Bra / Pie / Ath / Scr / Str / Ora | Trained first (typical) | Efficient | Low |
|---|---|---|---|---|
| 1.4 | 18 / 14 / 9 / 10 / 14 / 10 | - | Scr 10, Str 14 | Scr 10, Str 14 |
| 1.5 (Oratory 12) | 20 / 14 / 11 / 15 / 17 / **12** | - | Ora 12, no training | Ora 12, no training |
| 3.2 (Harvest 5, Cooking 3) | 21 / 14 / 11 / 16 / 19 / 16 | Harvest 4 → 5 (2 min), Cooking 2 → 3 (1 min) | same | 3 + 1 min |
| 1.6 (Scribing 20) | 23 / 15 / 12 / **20** / 21 / 16 | Scribing 17 → 20 (24 min) | 20 min | 33 min |
| 1.7 (Bra 20, Scr 28, Str 25) | **25** / 15 / 13 / **28** / **25** / 19 | Scribing 24 → 28 (61 min), Streetwise 24 → 25 (5 min) | 49 + 5 + 1 min | 81 + 7 min |
| after 1.8 | 26 / 15 / 14 / 31 / 28 / 21 | | | |

| Profile (from the end of M1) | Series h | M2 total h | Training h (share) | Longest block |
|---|---|---|---|---|
| efficient (100% rate, fast minutes, no side play) | 4.1 | 7.7 | 1.3 (17%) | 55 min before 1.7 |
| typical (80%, 15% side play) | **5.2** | **10.7** | **1.6 (15%)** | 66 min before 1.7 |
| low (60%, slow, 10% side play) | 6.2 | 12.6 | 2.1 (17%) | 88 min before 1.7 |
| typical, no copy desk or auctions | 5.2 | 32.5 | 23.4 (72%) | 17 h before 1.7: **a wall** |
| typical, no Feud chapter-end awards | 5.2 | 12.5 | 3.3 (27%) | 105 min before 1.7 |
| typical, skips Feud ch. 2–12 | 5.2 | 10.4 | 3.8 (37%) | 2.4 h before 1.7 |

M2 total = series + the twelve Feud chapters and the grain story (2.7 h typical) + side play + training. Brawling 20
is never a problem: the rivals pay far above the band (below), so a typical player is at 20 by 1.5.

**Options for the PM.**
- *Keep the spec gates* (recommended, with the copy desk and the auctions): the numbers above.
- *1.7 Scribing 28 → 26*: halves the one real block (Scribing training before 1.7 26 min instead of 61; typical
  training 10%). Only if the hour of copying before the set piece feels wrong in playtests.
- *Fallback, if the two methods are not built:* **1.6 Scribing 16; 1.7 Scribing 22, Streetwise 24**. Typical then
  trains 3 minutes in all; efficient (no side play) 46 min of odd jobs for Scribing 22; the gates are no longer a
  test of anything.

### 5. Vows and Pietas (W3)

- **Vow to Mars** (Pietas 10) and **Vow to Apollo** (Pietas 15), as `vows.js`: offering **2 d** each (or one bag
  offering); changing vow at an arena shrine costs another offering; a broken obligation costs Favour −10 and amends
  of one more offering at a temple; a kept vow +2 Favour. (`vows.csv` said 3 d for Apollo; corrected to 2.)
- **Reachable without training:** the M1 player starts M2 at Pietas 13 (3,100 XP), so Mars is usable from the first
  M2 fight. 3.1 (400) and 3.2 (350) bring him to 3,850 ≥ 3,806: **Pietas 15 after Mola Salsa** for every profile,
  so Apollo is usable from 1.6 on. Do not cut either award without re-running the model.
- **Where they are learned (proposal for W2/W7):** Mars from *The Muster Line*, at the altar of Mars on the Campus
  Martius [H: the Ara Martis stood there]; Apollo from *Mola Salsa*, Cornelia sending the meal to the temple of Apollo
  Medicus by the Flaminian meadows [H: dedicated 431 BC].
- Pietas training costs: an offering round with bought wine ~100 d/h, with own lamps or libum nothing but time.

### 6. Shortcuts and Athletics (W3)

Athletics comes from the running trickle (the model counts 40% of play at a run for a typical player) and quest
awards (3.1, 6.1, 1.4): typical **9** at 1.4, **11** by 1.5, **13** at 1.7, **14** at the end of M2 (efficient 14,
low 14). Minutes of laps and the Campus course from the end-of-M2 level to each shortcut (spec levels kept):

| Shortcut | Athletics | Efficient | Typical | Low |
|---|---|---|---|---|
| Velabrum wall gap | 6 (W10: was 10; the blind review ended M2 at about Athletics 8) | reached in M2 | reached | reached |
| Subura roofs (west) | 15 | 4 min | under 1 min (28 XP short) | 8 min |
| Basilica Julia scaffold | 18 | 26 min | 27 min | 43 min |
| Swim the Tiber | 20 | 42 min | 48 min | 71 min |
| Aventine stair | 22 | 61 min | 71 min | 102 min |
| Tarpeian descent (+ *The Open Door*) | 25 | 94 min | 112 min | 157 min |
| Subura roofs (east) | 30 | 166 min | 202 min | 277 min |

So the Velabrum gap opens by playing M2, the Subura roofs (west) are minutes away at the end of it, and the rest are
visible goals of 0.5–4.5 h, none needed by any M2 quest.

### Found, not changed (for the PM)

- **Rivals overpay.** From the end of M1 the real rivals (`field.js`, `kit.js`, the 30 s rest) pay 4,500 XP/h at
  Brawling 11 and **7,000–16,000 XP/h** from 12 to 23 (§7.2: 4,500), and **~3,000 d/h** in purses (§8.5: 150–300).
  It keeps Brawling 20 off the critical path, but it makes Titus's tier-3 prices (2,065 d for the set) 40 minutes of
  rivals. Suggested for an economy pass (M3): purse 1 + ⌊rival level / 5⌋ d and 1 d for a duplicate item.
- **Unlimited sales** (section 2) and the **Insula** exploit (section 1).
- The model's money is conservative (quest purses, 60 d/h of side play, no rival purses): a typical player ends M2
  with ~3,300 d, enough for Titus's tier-3 set after 1.7 even without forging.

### Spec numbers changed by this model

- None of the M2 gates (1.5 Oratory 12; 1.6 Scribing 20; 1.7 Brawling 20, Scribing 28, Streetwise 25) or shortcut
  levels, **provided** the copy desk / cipher table and the auctions are built (else the fallback gates above).
- §8.5 imported metals "10–120 d per bar" → **about half a denarius** for bronze and iron bars (copper 4 as, tin 3, iron
  bloom 5, charcoal 1); keep 10–120 d for the Noric and Hispanic steel of tiers 4–5.
- §7.3 band placement, so every use the brief names sits inside the ladder to 20: seal moulds 25–40 → 15; padded
  under-armour 25–40 → 15 and 20; travel rations 25–40 → 15; festival cakes (savillum) → 20; antefixes 40–60 → 20.
- `vows.csv` Apollo offering 3 → 2 d (as `vows.js`).
- Invented M0 numbers changed: 3.2 gates Harvest 5 / Cooking 5 → 5 / 3; the awards of 1.4, 1.5, 1.6, 3.1, 3.2 and
  6.1 raised to the top of their bands, three minor introductions added, 1.7's in-quest Brawling 500 dropped (no
  fight in the vaults) (table above). Re-running the M0
  routes with them: every route still finishes; typical training 8.5–16.6 h (was 9.3–17.7).
