# The plan of the Roman Forum: checked against the ruins

Plan versions v3.4.2, v3.5.4, v3.5.7 and v3.5.8. Checked on 22 December 2026.

## Where the outlines come from

- Outlines: OpenStreetMap, https://www.openstreetmap.org, the area round 41.892 N, 12.485 E, read through its map interface. Map data (c) OpenStreetMap contributors, ODbL.
- For each building: the middle and the angle of the smallest box round its outline.
- Scale: real metres times 0.625.
- Lining up: the two maps are laid over each other on five buildings, Castor, Basilica Julia, Vesta, the Regia and the House of the Vestals (median of their offsets, no turning).
- Accuracy: about 5 m for places, a few degrees for angles. The five anchors themselves disagree by up to 3 m east-west and 20 m north-south, because the plan is not an even shrinking.

Axes: x east, z south, metres. Yaw in degrees; the front looks towards (sin yaw, cos yaw).

## Table

| Building | True place | v3.4.1 | Off | v3.4.2 | Off now | Why it is accepted |
|---|---|---|---|---|---|---|
| Curia | (-5, -39) | (-36, -85), -45 | 56 m, 5° | (-1, -82), -45 | 43 m, 5° | north side too far north; nearly full size in a shrunken Forum |
| Arch of Severus | (-39, -30) | (-14.5, -33.5), 58 | 25 m, 4° | (-36, -64), 55 | 34 m, 1° | full size; now on the right side of the Curia |
| Rostra | (-45, -15) | (12, -22), -21 | 57 m, 86° | (-22, -36), 65 | 31 m, 0° | Saturn stands too far east |
| Basilica Aemilia | (30, -16) | (14, -60.5), -28 | 48 m, 5° | (29, -42.5), -28 | 27 m, 5° | keeps the square and the Via Sacra open before it |
| Mundus (the Umbilicus) | (-47, -22) | (-1.5, -28.5) | 46 m | (-17.5, -46.5) | 38 m | stands at the north end of the Rostra, as it does there |
| Saturn | (-73, -1) | (-46, -33), -21 | 42 m | same | 42 m | 20 m west it meets Concord and the street; two fights, the treasury door, Caesar and four quests hang on its place |
| Concord | (-67, -38) | (-73, -62), 33 | 25 m, 25° | same | same | tied to the walls of the Capitol and the clivus |
| Tabularium | (-100, -38) | (-97, -76), 33 | 38 m, 23° | same | same | the same |
| Basilica Julia | (-37, 31) | (-38, 18), -21 | 13 m, 3° | same | same | hemmed in by the streets and houses behind it |
| Castor | (8, 50) | (9, 44), -21 | 7 m, 4° | same | same | within the limit |
| Vesta | (36, 49) | (35, 56) | 7 m | same | same | within the limit; round |
| Regia | (48, 36) | (48, 39), -21 | 3 m, 3° | same | same | within the limit |
| House of the Vestals | (58, 69) | (58, 69), -21 | 0 m, 3° | same | same | place right, size not, see below |
| Lacus Curtius | (-21, 4) | (-0.5, 19) | 26 m | same | same | a shrine of the game beside the start |

Limit: more than about 10 m or 5 degrees is mended, or accepted by name with a reason.

Streets, distance from their true line: Vicus Tuscus within 4 m; foot of the Vicus Iugarius 1 to 7 m; Via Sacra within about 5 m from the Regia to the square, about 10 m at its west end. For the paving of the open square no outline was found.

The main cause: the whole north side of the plan, the Forum of Caesar included, stands 27 to 46 m too far north. Mending that would mean moving the imperial forums and the Capitol. v3.4.2 puts the sides and directions right, not the absolute places.

## Seen from the Curia's door

Degrees off straight ahead (minus = left, plus = right) and metres; true distances times 0.625.

| | True | v3.4.1 | v3.4.2 |
|---|---|---|---|
| Arch of Severus | +34, 27 m | -83, 52 m | +28, 25 m |
| Rostra | +11, 37 m | -93, 79 m | -29, 37 m |
| Saturn | +12, 68 m | -47, 41 m | -3, 51 m |
| Concord | +45, 54 m | +19, 29 m | +36, 62 m |
| Basilica Julia | -29, 68 m | -51, 93 m | -29, 93 m |
| Basilica Aemilia | -118, 46 m | -122, 63 m | -100, 50 m |

## Prices of the change

- The Curia covers about half the front of the Forum of Caesar, with one of its two pairs of front doors. The other pair is open, with a paved way from the Argiletum. In reality the Curia's back touched the south-west wall of that forum.
- From Cicero's terrace the Curia's steps are hidden behind the Basilica Aemilia.
- The arch has seven steps on both sides, so its middle bay is for people on foot; carts go round its north side.

## Four monuments (plans v3.5.7 and v3.5.8)

Three have ground, one stays out. Same measuring as above; nothing else was moved but `alley-7`.

| Monument | Real size | True place | Ours | Off | Why |
|---|---|---|---|---|---|
| Lapis Niger (`lapisniger`) | black paving about 4 x 3 m [1]; 3.5 x 4 m [2] | (-23.5, -23) | (-8, -63), yaw -45, lot 4.4 x 3.4 with its edging | 43 m; about 12 m measured from the Curia | the north side stands too far north; the true spot before the Curia is street here, and beside it is the way out of the arch |
| Bankers' tables (`mensae`) | no ruin | none on the map; north side, before the Basilica Aemilia [3] | (10, -30), yaw -28, open ground 14 x 2.4 | not measurable | before the shops, about 4 m clear of them |
| Temple of the deified Caesar | 26.97 x 30 m [4] | (27, 26) | **stays out** | | at 0.625 (16.9 x 18.8 m) it would stand at about (23, 18) and meet three game spots: titus, picket, den:forum-east. Without moving them only about 0.45 fits. At 0.625 and about 13.5 m high (the pediment guessed) it would also hide the Rostra from Cicero's terrace; so would the 0.45 one (about 9.7 m high) from the terrace, though not from the lookout, and it hides the ground before the Rostra from everywhere. Only a temple of about 6 m would clear all of it |
| Temple of Vespasian and Titus (`vespasian`) | 22 x 33 m [5] | (-82, -23) | (-95, -51), yaw 33, lot 13.75 x 20.6, floor 3.9, 15.5 m high | 31 m | true size x 0.625, beside Concord and before the Tabularium as it was; the Capitol's side of the plan stands too far north, like Concord and the Tabularium. In v3.5.8 `alley-7` bends round its front, 0.6 m clear of the temple and of the terrace wall |

- **Lapis Niger, fenced or walked on:** fenced. The paving lay square with the Curia, opposite its front [1]. The Italian article gives it a screen of white marble [6]; [1] speaks of a rough edging of white marble blocks that may be later. No height was found: 1 m is a guess.
- **Which bankers' side:** the shops on the north side were the *argentariae novae*, those on the south the *veteres*; later the bankers had offices in the basilicas, and "sub novis" and "sub veteribus" stayed as names of the two sides [3]. The south row gave way to the Basilica Julia, and the finished Basilica Aemilia already has its money changers, so the tables stand there. That tables stood in the open before the shops is our own picture.
- **Heights for later:** Temple of Caesar: podium 3.5 m at the front, at least 5.5 m elsewhere, columns probably 11.8 to 12.4 m [4]. Temple of Vespasian: columns 15.20 m, six on the front [5].

### Why the Temple of the deified Caesar stays out

Decided on 22 December 2026. Cicero's view from his terrace over the Forum was asked for and comes first, and in the January of our story Caesar is alive.

Measured from the three places at Cicero's house (sight line over the temple; minus = hidden), temple at about (23, 18), facing the square:

| Temple | Rostra: lookout, terrace middle, terrace east | Ground before the Rostra |
|---|---|---|
| 16.9 x 18.8 m, 13.5 m high (0.625) | -3.4, -4.7, -5.1 | -5.9, -7.0, -7.2 |
| 12.1 x 13.5 m, 9.7 m high (0.45) | +0.6, -0.7, -1.0 | -1.8, -2.6, -2.8 |
| 16.9 x 18.8 m, 7 m high | +3.1, +1.8, +1.4 | +0.6, -0.5, -0.7 |

So it could be only about 6 m high. The large one would also stand on three game spots: titus, picket and den:forum-east.

Sources opened: [1] Platner and Ashby, Sepulcrum Romuli, http://penelope.uchicago.edu/Thayer/E/Gazetteer/Places/Europe/Italy/Lazio/Roma/Rome/_Texts/PLATOP*/Sepulcrum_Romuli.html. [2] https://de.wikipedia.org/wiki/Lapis_Niger. [3] Platner and Ashby, Tabernae circa Forum, same site, Tabernae_circa_Forum.html. [4] https://en.wikipedia.org/wiki/Temple_of_Caesar. [5] https://it.wikipedia.org/wiki/Tempio_di_Vespasiano_e_Tito. [6] https://it.wikipedia.org/wiki/Lapis_niger.

## For after the first release

- **Which way Saturn's front should face.** Ours looks south-south-west (yaw -21). The real front is thought to look the other way, roughly north or north-east. NOT CONFIRMED: no page that was opened states it with a compass direction. One page quotes the facade of eight columns as standing opposite the temple of Vespasian, on the Clivus Capitolinus, which lies north-west of Saturn: https://www.keytoumbria.com/ROMAN_REPUBLIC/Temple_of_Saturn.html. The Italian article says that the street ran on round the facade as the Clivus Capitolinus: https://it.wikipedia.org/wiki/Tempio_di_Saturno. A measured plan should settle it. A turn touches the treasury door, two fights and four quests.
- **The true size of the House of the Vestals.** At our scale the whole house measures about 65 x 32 m; ours is 28.75 x 15 m.
