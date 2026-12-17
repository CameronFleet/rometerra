# Rome · registration audit

**82 / 84 checks (97.6%)**. This is a score for the sampled plan features below. It measures agreement with the supplied drawing at game scale. It cannot establish archaeological accuracy or a percentage of all Roman structures.

[Republican plan alongside the in-game overhead](screenshots/compare-republic.png) · [Imperial extent alongside the full world](screenshots/compare-extent.png)

Run `npm run fidelity` to recompute this file. With both supplied plates in reference/, `CAPTURE=1 node tests/compare.js` renders the comparisons from the game map in WebKit. North is up. The imperial drawing checks coverage only. The playable edges extend past the Republican crop into the Vatican plain, Janiculum farms, northern orchards, eastern fields and southern roads. The later imperial monuments do not transfer.

## Method and limits

The Republican sheet is reduced to 779 × 1080. The main map ends at row 765. Coordinates are plate pixels from the upper left, with game (0,0) at (414,394) and 1.5 game units per pixel on both axes. The printed scale is about 5 metres per pixel. The first pair is the reference, the second the game. Δ is distance in pixels, followed by the limit. Curves use the largest distance from a hand-read sample to the indicated polyline. The limits allow for broad shaded hill crests (30), schematic labels and enlarged site footprints (18), line generalisation (14) and water, walls and gates (12). Each row is one point. Footprint checks require both dimensions within 25%, bearings within 10°. Bearings increase clockwise from east.

The Forum has its own enlarged inset. The two basilicas keep their original east-west orientation to preserve playable doorways and the quest plaza. Its tests use adjacency directions rather than the city scale. The Curia represents the Republican senate house, the basilicas are works in progress, and the voting pens are timber. The later Curia Julia and completed Caesarian forum are excluded. Terrain heights, local paths, lesser buildings and interiors are artistic reconstructions. Aqueduct lines are map annotations. Walls have extra gaps for walkable paths. The overall placement test does not guarantee every road is clear in a straight line.

Visual iteration shortened the theatre complex, narrowed the Circus Maximus, rotated the southern warehouses, enlarged the voting enclosure and moved Ceres and Diana towards the river market. The paired views preserve the map's actual placement and disable pins for legibility.


## Relief and water

| Feature | Check | Point |
| --- | --- | --- |
| Velia | 512, 415 → 501, 416 · Δ 11.4 / 30 | 1 |
| Capitol | 365, 365 → 363, 365 · Δ 2.4 / 30 | 1 |
| Palatine | 460, 480 → 458, 479 · Δ 2.1 / 30 | 1 |
| Aventine | 340, 635 → 357, 629 · Δ 17.6 / 30 | 1 |
| Caelian | 655, 565 → 653, 560 · Δ 5.3 / 30 | 1 |
| Oppian | 615, 360 → 593, 359 · Δ 21.7 / 30 | 1 |
| Esquiline | 730, 325 → 712, 325 · Δ 18.0 / 30 | 1 |
| Viminal | 544, 232 → 551, 229 · Δ 7.2 / 30 | 1 |
| Quirinal | 517, 47 → 517, 73 · Δ 25.7 / 30 | 1 |
| Janiculum | 42, 600 → 27, 601 · Δ 14.7 / 30 | 1 |
| Tiber · bend | 7 samples · worst Δ 3.3 / 12 | 1 |
| Tiber · Campus to island | 6 samples · worst Δ 3.4 / 12 | 1 |
| Tiber · Aventine to gardens | 7 samples · worst Δ 2.1 / 12 | 1 |
| Tiber Island | 261, 421 → 265, 423 · Δ 4.6 / 12 | 1 |
| Island crossing | 272, 423 → 272, 423 · Δ 0.3 / 12 | 1 |
| Pons Aemilius | 289, 448 → 290, 448 · Δ 1.0 / 12 | 1 |
| Pons Sublicius | 304, 492 → 304, 492 · Δ 0.0 / 12 | 1 |

## Servian circuit and openings

| Feature | Check | Point |
| --- | --- | --- |
| Capitol and western scarp | 7 samples · worst Δ 9.2 / 12 | 1 |
| Northern ridge | 7 samples · worst Δ 2.9 / 12 | 1 |
| Agger and eastern return | 7 samples · worst Δ 2.8 / 12 | 1 |
| Caelian and southern salient | 7 samples · worst Δ 11.3 / 12 | 1 |
| Aventine and quay | 6 samples · worst Δ 5.1 / 12 | 1 |
| Colline | 643, 39 → 643, 41 · Δ 2.4 / 12 | 1 |
| Esquiline | 684, 305 → 684, 305 · Δ 0.3 / 12 | 1 |
| Eastern saddle | 652, 480 → 654, 480 · Δ 2.0 / 12 | 1 |
| Capena | 501, 575 → 500, 574 · Δ 1.4 / 12 | 1 |
| SE salient | 464, 682 → 467, 679 · Δ 4.3 / 12 | 1 |
| Aventine | 367, 676 → 367, 668 · Δ 8.0 / 12 | 1 |
| Ostian approach | 304, 642 → 306, 642 · Δ 2.0 / 12 | 1 |
| Lower western | 415, 273 → 411, 265 · Δ 8.5 / 12 | 1 |
| Upper western | 414, 212 → 412, 212 · Δ 2.0 / 12 | 1 |
| Capitol ascent | 386, 324 → 386, 318 · Δ 6.0 / 12 | 1 |
| Quirinal | 495, 145 → 492, 145 · Δ 3.0 / 12 | 1 |
| Southern Caelian | 587, 550 → 589, 544 · Δ 6.4 / 12 | 1 |
| Western spur | 432, 287 → 425, 285 · Δ 6.9 / 12 | 1 |
| River market | 316, 524 → 318, 519 · Δ 5.1 / 12 | 1 |

## Road axes and water lines

| Feature | Check | Point |
| --- | --- | --- |
| Flaminia | 4 samples · worst Δ 3.8 / 14 | 1 |
| Argiletum | 6 samples · worst Δ 8.2 / 14 | 1 |
| Aurelia | 4 samples · worst Δ 11.2 / 14 | 1 |
| Appia | 4 samples · worst Δ 5.3 / 14 | 1 |
| Ostiensis | 4 samples · worst Δ 12.4 / 14 | 1 |
| Road through Carinae | 3 samples · worst Δ 2.4 / 14 | 1 |
| Via Sacra eastward | 3 samples · worst Δ 6.8 / 14 | 1 |
| Aqua Marcia | 4 samples · worst Δ 3.8 / 14 | 1 |
| Anio Vetus | 4 samples · worst Δ 4.5 / 14 | 1 |
| Aqua Appia | 7 samples · worst Δ 11.3 / 14 | 1 |

## Landmarks and proportions

| Feature | Check | Point |
| --- | --- | --- |
| Voting Enclosure | 288, 260 → 286, 260 · Δ 2.0 / 18 | 1 |
| Theatre of Pompey | 208, 315 → 204, 314 · Δ 4.1 / 18 | 1 |
| Pompey’s portico | 240, 314 → 241, 314 · Δ 0.7 / 18 | 1 |
| Circus Flaminius | 239, 366 → 234, 367 · Δ 5.2 / 18 | 1 |
| Juno Moneta | 372, 346 → 371, 343 · Δ 3.4 / 18 | 1 |
| Jupiter Capitolinus | 351, 386 → 349, 380 · Δ 6.2 / 18 | 1 |
| Ara Maxima | 351, 493 → 355, 490 · Δ 5.3 / 18 | 1 |
| Temple of Ceres | 344, 513 → 334, 519 · Δ 11.5 / 18 | 1 |
| Temple of Diana on the Aventine | 330, 569 → 341, 573 · Δ 11.5 / 18 | 1 |
| Circus Maximus | 412, 530 → 409, 535 · Δ 6.3 / 18 | 1 |
| Porticus Aemilia | 229, 651 → 237, 654 · Δ 8.2 / 18 | 1 |
| Caesar’s Garden Villa | 135, 634 → 121, 634 · Δ 14.3 / 18 | 1 |
| Gardens of Caesar | 134, 648 → 121, 657 · Δ 16.3 / 18 | 1 |
| Voting Enclosure footprint | 28 × 66 → 28.0 × 64.0 | 1 |
| Circus Maximus footprint | 126 × 25 → 120.0 × 20.7 | 1 |
| Porticus Aemilia footprint | 84 × 14 → 72.0 × 16.7 | 1 |
| Jupiter Capitolinus footprint | 14 × 17 → 14.2 × 18.9 | 1 |
| Theatre and portico combined | 73 × 34 → 71.7 × 36.0 | 1 |
| Circus Flaminius span | 91 → 76.6 | 1 |
| Porticus Aemilia bearing | -47° → -47.0° | 1 |
| Circus Maximus bearing | 35° → 32.1° | 1 |
| Circus Flaminius bearing | 30° → 29.8° | 1 |

## Forum inset · local relationships

| Feature | Check | Point |
| --- | --- | --- |
| Tabularium | W of Temple of Concord | 1 |
| Temple of Concord | W of Mundus | 1 |
| Mundus | N of Rostra | 1 |
| Curia | N of Rostra | 1 |
| Dei Consentes | W of Temple of Saturn | 1 |
| Temple of Saturn | W of Rostra | 1 |
| Basilica Aemilia | E of Curia | 1 |
| Basilica Julia works | S of Rostra | 1 |
| Castor and Pollux | E of Basilica Julia works | 1 |
| Lacus Juturnae | E of Castor and Pollux | 1 |
| Regia | S of Basilica Aemilia | 1 |
| Shrine of Vesta | S of Regia | 1 |
| Domus Publica | E of Shrine of Vesta | 1 |
| House of the Vestals | S of Shrine of Vesta | 1 |
| Basilica Julia works long axis | Inset about 28° clockwise → 0° | 0 |
| Basilica Aemilia long axis | Inset about 28° clockwise → 0° | 0 |

## Credits

[Ancient World Mapping Center, Rome in the Late Republic (2011)](https://commons.wikimedia.org/wiki/File:Rome_in_the_Late_Republic.pdf), [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). The cropped comparison, traced geographic data and adapted cartography share that licence. [Roma Plan](https://commons.wikimedia.org/wiki/File:Roma_Plan.jpg) is public domain. The reference scans stay out of the web build.
