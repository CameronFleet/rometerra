# Roads of Rome, January 49 BC (round 14)

This note covers how the game's streets are named, paved and used, and where it simplifies. The full sourced research notes, with 73 numbered sources, are in [ROADS-RESEARCH-raw.md](ROADS-RESEARCH-raw.md). The bracketed numbers below refer to that file.

## What a Roman street looked like, and what the game draws

- **Terms.** A *via* took vehicles. An *iter* was a footway, and a *semita* a narrow path, "half an iter" (Varro, *LL* 5.35). A *vicus* was a street with buildings on both sides; a *clivus* was a sloping street; an *angiportus* was an alley [3]. **Inside the city, only the Sacra Via and the Nova Via were called *via* before the Empire** [23][24]. In the game, every other town street is a Vicus or Clivus, or carries its own old name (Argiletum, Subura).
- **Paving.** Near Rome the paving stone was *silex*, a basaltic lava laid as large, fitted polygonal blocks (Livy contrasts *silice sternere* with squared slabs) [2][1]. The roadway was crowned for drainage [1][74]. The tidy four-layer model (statumen, rudus, nucleus, pavimentum) comes from Vitruvius on *floors*; Poehler argues town streets often had only a shallow bed [4]. **In the game:** blue-grey polygon blocks with earth in the joints. This is a mipmapped colour texture plus a normal map, so it fades cleanly with distance and costs no extra triangles. The roadway is cambered, with a raised crown.
- **Kerbs and footways.** *Margines* or *umbones* were the edge-stones, and *crepidines* the raised footpaths [1][2]. Pompeii's kerbs average over 30 cm [6]; no figure is known for Rome. **In the game:** town streets have pale kerbs and raised slab footways (17 and 14 cm; people standing on them are lifted onto the slabs). Country roads have low edge-stones and gravel verges (*glarea*).
- **Ruts, drains, stepping stones.** More than 600 wear marks at Pompeii show traffic flow, and about 80% of its streets were single-lane [6]. Pompeii has 316 stepping stones, because its streets carried water and refuse and had few sewers; Rome's Cloaca Maxima was by then a vaulted drain under the Forum [6][15][16]. **In the game:** a worn rut pair in each lane of town roadways, grates at the roadway edge on town streets, and five stepping-stone crossings with gaps for wheels. They are only on the crowded valley streets (Subura, Clivus Suburanus, Vicus Longus, Alta Semita), not on the Sacra Via or the Argiletum, which had the Forum drains and the Cloaca. Rome had far fewer than Pompeii, so these are a nod to it. No source gives a wheel gauge (the "Roman gauge" story is a myth [72]), so rut spacing is a game choice.
- **Milestones.** A *miliarium* was a column on a base about five feet high [1]. The Via Appia had them before 250 BC [13]. Miles were counted from the Servian gates [11]. The golden milestone in the Forum is Augustan (20 BC), so it is **not** in the game [11][12]. Republican stones gave the numeral (and often a magistrate), not the road's name. **In the game:** one milestone with the numeral I stands on the verge of each consular road just beyond the plate's gate. Strictly, mile I stood about 1.5 km beyond the Servian gate, and the plate's gates and distances are later and compressed, so it is a marker, not a measured mile.
- **Widths.** The Twelve Tables set 8 feet (about 2.4 m) straight and 16 feet at bends [1]. The great highways were 13–15 feet (about 4–4.4 m) [2]. **In the game:** main town streets have a 6.4 m roadway with 2.3 m footways (11.3 m in all, wider than the old 10 m strips, to carry the traffic). Ordinary vici are 4.6 m plus footways, and narrow lanes 3 m. Consular roads have a 4.4 m roadway (about 15 Roman feet) with gravel verges. Main streets are wider than in reality so that the crowds, carts and camera fit.
- **Shops.** Tabernae opened wide onto the street and closed at night with boards slotted into a threshold groove [17][18]. These are the round 6–10 shopfronts, unchanged.
- **Street names.** Rome had no street-name signs. The painted boards (white with red letters, like the notices painted on Pompeii's walls) are a game convenience.

## Traffic and the cart curfew

- The *Lex Julia Municipalis* (Tabula Heracleensis §14–16) banned wagons from Rome's streets from sunrise to the tenth hour. It exempted materials for temples and public works, demolition rubble, sacred and triumphal or games wagons, and wagons leaving empty or carrying dung [8]. It is usually dated about 45 BC, and the attribution is disputed [9][10]. **That is after January 49 BC**, so the game uses it as flavour.
  - By day in town: handcarts, litters, and the odd ox wagon carrying squared stone for a temple (an exempt load).
  - From about the tenth hour (15:00 in December, Rome time) and through the night: mule carts and ox wagons, fewer people on foot.
  - Outside town: carts at any hour.
- Who is on the street:
  - Citizens, togate men, women, vendors with trays, porters and slaves carrying amphorae.
  - A few soldiers (the levy is in the city).
  - Litters on four bearers. Six or eight bearers was showy, and Caesar's later law restricting litters is after 49 BC [21][22].
  - Ox carts: the *plaustrum* had solid disc wheels and creaked [20].
  - Mule carts and handcarts. The research found no source for these, so they are generic.
  - Juvenal's night-wagon din is about AD 100 [19], so it is not quoted in the game.
- Time comes from the Rome clock (as the Subura's night rivals do), or from `?hour=N` in the address for testing.

## The named streets (game layout is the imperial-plan reference, so positions are fictionalised)

| In game | 49 BC status | Mapped onto |
|---|---|---|
| Sacra Via | Yes [23] | Plate route "Via Sacra" |
| Nova Via | Yes, the Republican street [24] (not Caracalla's) | Laid on open ground south of the Forum. The plate does not print it, so its line is approximate |
| Clivus Capitolinus | Yes; paved 174 BC [29] | Open ground from the Forum's west end up towards the Capitol |
| Argiletum | Yes [28] | Plate route |
| Vicus Tuscus, Vicus Iugarius | Yes [26][27] | Plate routes |
| Subura, Clivus Suburanus | Yes; "Clivus Suburanus" is attested in Martial [30][31] | Plate route "Subura", split 140 m from the Forum end |
| Alta Semita | Street yes; the name is known from the Regionary lists [32] | Inner (Servian) part of the plate's Nomentana route |
| Vicus Longus, Vicus Patricius | Yes / probably [33] | Plate routes. The extramural part of the plate's Vicus Longus is paved but unnamed |
| Clivus Publicius | Yes, c. 238 BC [30] | Plate route |
| Clivus Scauri | Name probably ancient, attested late [34] | Plate route, inner part |
| Vicus Pallacinae | Yes (Cicero, 80 BC) [36] | Plate route, whose line is uncertain |
| Via Flaminia | Yes, 220 BC [37] | Whole plate "Via Flaminia / Lata" route. "Via Lata" is 4th c. AD [37][25], so it is **not** used |
| Via Appia, Latina, Ardeatina, Ostiensis, Salaria, Nomentana, Tiburtina, Praenestina, Labicana, Aurelia | Yes [13][41]–[56] | Plate routes |
| Via Campana | Yes [61] | The plate's "Portuensis", which is Claudian [57] |
| Unnamed (paved only) | The name is imperial or unknown | The plate's Pinciana, Aurelia nova, Asinaria, Triumphalis [60], Vicus Capitis Africae (imperial [35]), Vicus Tiberinus, Vicus Trans Tiberim, Vicus Portae |

**Gates.** The plate's gates are those of the Aurelian Wall (AD 271–275), so their names are anachronistic for 49 BC [63]. Since this round each arch is called after the **Servian Wall** gate that its road left the city by in 49 BC, with the road: "Porta Capena · Via Appia". The gate still stands where the plate draws it (on the Aurelian line), so it marks where the road leaves the built city, not the Servian gate's own site. The plate's own labels for the Servian gates (Porta Capena, Collina, Esquilina, Viminalis, Salutaris, Sanqualis, Ratumena, Fontinalis, Querquetulana, Caelimontana, Raudusculana, Lavernalis, Navalis, Trigemina, Naevia, Minucia) are pins at their true sites, and both kinds are now under the map's **Gates** filter ("Road arch" and "Servian gate"). Miles were counted from the Servian gates [11], so each milestone records its arch and its Servian gate (`viae.js` `milestones[].arch`, `.gate`).

| Plate (Aurelian) gate | Road | Servian gate, 49 BC | Confidence |
|---|---|---|---|
| Flaminia | Via Flaminia | Porta Fontinalis | Usual modern view; older view Ratumena [37][39][40] |
| Pinciana | north road (the Pinciana is imperial) | Porta Salutaris | **Conjectural**: the Quirinal gate nearest its line; no source names a Republican road here |
| Salaria | Via Salaria | Porta Collina | Secure [43][44] |
| Nomentana | Via Nomentana | Porta Collina | Secure; it split from the Salaria just outside [45] |
| Tiburtina | Via Tiburtina | Porta Esquilina | Probable; some say Viminalis [47] |
| Praenestina | Via Praenestina (and Labicana) | Porta Esquilina | Secure [49][50][51] |
| Asinaria | Caelian road (the Asinaria is imperial) | Porta Caelimontana | **Uncertain** [62] |
| Metrovia (Metronia) | Tusculan road | Porta Querquetulana | **Uncertain**: the Querquetulana's site is disputed [62] |
| Latina | Via Latina | Porta Capena | Secure; it branched off the Appia outside the gate [42] |
| Appia | Via Appia | Porta Capena | Secure [13][41] |
| Ardeatina | Via Ardeatina | Porta Naevia | Probable; its city stretch was the Vicus Portae Naeviae [58][59] |
| Ostiensis | Via Ostiensis | Porta Trigemina | Secure, with branches from the Lavernalis and Raudusculana [52][53][54] |
| Portuensis | Via Campana (over the river) | Porta Flumentana | Probable: the river-side gate for the bridges [62][70] |
| Aurelia | Via Aurelia (over the river) | Porta Flumentana | Probable [55][62] |
| Septimiana | river road (the gate is Severan) | Porta Flumentana | **Conjectural**: Transtiberim had no wall in 49 BC |
| Aurelia nova | Vatican road | Porta Triumphalis | **Debated**: the Triumphalis's site and even its form are argued over [60] |

The names live in `geography.js` (`SERVIAN_GATES`, `gateLabels`); `gateNames` keeps the plate's labels for the plate-fidelity report. Map pins have positional ids (`index<n>`), and no save stores a gate name, so old saves load unchanged.

## Two-way traffic

Every street carries traffic both ways: on each footway, walkers go both ways, each keeping to one half; on roadways of 4 m or more, one lane each way either side of the crown, where the ruts are. On the narrow lanes (3 m: Nova Via, Vicus Capitis Africae, Vicus Trans Tiberim) there is one shared file. Oncoming handcarts both pull over 0.62 m, and the newer one waits until they are past. On a narrow footway the walker with the roadway on his side steps over to let the other pass. Nothing ever appears head-on to someone coming the other way. Lane counts on a shared strip are halved, so the density and the phone caps (64 people and 9 wheels) are unchanged.

**Which side?** No Roman rule is known. Poehler's study of the kerb and rut wear at Pompeii found that carts kept to the middle of the street where they could, and to the **right** where a street had two lanes (Poehler, *The Traffic Systems of Pompeii*, OUP 2017; Wikipedia, "Left- and right-hand traffic", Europe). The often-repeated claim that Romans drove on the left rests on deeper ruts on one side of a Roman quarry road near Swindon, and the original report can no longer be traced. The game keeps **left** because Cameron chose it (19 Dec 2026); the evidence either way is uncertain. `traffic.js` `KEEP` switches it (`-1` = keep left, `1` = keep right).

## Zoomed-out shimmer (fixed after round 14)

When the camera was pulled out, the roads crawled and flickered. The cause was z-fighting. The paving lies a few millimetres to centimetres above other flat ground: the Forum's flagstones (whose tops, at 4 cm, cross the cambered roadway), plazas and the Servian strip. With a fixed 0.2 m near plane, depth precision at 150 m is about 7 mm, so those surfaces swapped places pixel by pixel as the camera moved. The texture itself was already mipmapped with 8x anisotropy, and was not the problem. The fix has four parts:

- **Near plane.** The near plane moves out with a long boom (`view.js`: 6% of the distance beyond 30 m, at most 6 m, and never more than 8% of the eye's distance to Lucius, so an eye pulled in front of a building keeps a close near plane), giving up to 30 times more depth precision. Street and fight cameras keep 0.2 m.
- **Polygon offset.** The paving materials carry a polygon offset, so in a close depth tie the road wins every frame. The ruts are offset further. The slope term is used only beyond a 60 m boom, so closer in the road never covers the path dots or markers lying on it.
- **Ruts.** They are hidden beyond a 60 m boom.
- **Normal map.** Its relief fades to 30% between a 40 m and a 90 m boom.

`npm run round14-shimmer` measures this. It freezes the game, orbits the camera in sub-pixel steps and counts pixels that flip from one frame to the next. Over the Forum, pulled right out, the road went from 75 (iPhone) and 48 (desktop) flips per thousand road pixels per step to 3.3 and 4.2. It asserts at most 10, writes heat maps (red: whole picture, green: paving alone), and with `CLIP=1` records an orbit clip.

## Where it lives in the code

- `viae.js`: the named sections, widths, facts, milestones, crossings, boards and point queries.
- `paving.js`: the road meshes, built per 256 m tile.
- `traffic.js`: the pure simulation and its caps.
- `traffic-view.js`: instanced drawing.
- `viacard.js` and `roads.css`: the street name. One line at the top for 4.5 s; a name with a "?" opens its fact on a tap, and the fact closes on a tap, its × or Escape. A plain name lets taps through. None during the First Day (those streets stay new for later).
- Tests are `tests/viae.test.js`. The WebKit/Chrome tour is `npm run round14-roads`, the flicker metric `npm run round14-shimmer`, and the street-card check `npm run round14-card`.

## Streets clear of the buildings, houses facing them (M2-W11)

After playtesting, Cameron found that "the roads sometimes just go straight through buildings" and that the buildings "seem oriented with their entrances to the south". Both are fixed.

- **No street runs through a building.** The plate's lines were drawn without the monuments the game places on them. Before this change, 66 buildings were cut by a paved strip (47 landmarks or district lots, 19 houses), and traffic lanes ran through some of them. Now none are (`tests/streets.test.js` checks the roadway, kerbs, footways and every traffic lane against every footprint).
  - `streetplan.js` holds the sections (moved from `viae.js`). `world.js` reroutes each line round the landmarks, monuments and district lots before any house is placed. A street that would touch a lot (its paved width plus 0.6 m) goes round that lot's block on the cheaper side. The new bends are then pulled tight. A street that ends inside a lot stops at its edge: the Vicus Tuscus at the Circus Maximus's starting end, the Via Appia's town stretch at the Circus, the Clivus Capitolinus at the Capitol's precinct and the Labicana at the Colosseum.
  - **The Forum, laid by hand** (`LINES` in `streetplan.js`). The Sacra Via runs past the north side of the baths and the Regia, across the north of the square below the Rostra, and round Saturn's flank to the Clivus Capitolinus. It now starts at the Vicus Capitis Africae; the plate ran it on alongside that street. The Argiletum enters between the Basilica Aemilia and the Templum Pacis, because the game's Curia and Aemilia stand too close together for a main street. The Subura leaves the Argiletum, as it did in Rome. The Vicus Tuscus leaves the square between Castor and the Basilica Iulia site, at ordinary street width (4.6 m roadway) so it fits. The Vicus Iugarius leaves between Saturn and the Basilica Iulia site. The town end of the Via Flaminia passes between the Moneta and Caesar's forum to the Curia. The Nova Via starts behind the Atrium Vestae, as on the plate, and ends at the Vicus Tuscus in the Velabrum. A link north to the Sacra Via would turn a right-angle corner, and carts cannot pass each other there on a one-file roadway. The traffic has no rule for crossing streets either, so the Nova Via stops short of the Vicus Tuscus. The Argiletum runs on to meet the Sacra Via.
  - Houses keep 1 m clear of every paved strip. The landmarks themselves never move or turn: their places and orientations follow the plate (`FIDELITY.md`).
  - The map now draws the streets as paved, at their real widths, instead of the plate's lines.
- **Houses face their street.** Every house, shop, insula, domus and small temple of the infill turns its door towards the nearest street, square to it, or towards a square (the Forum, the fighting plazas) if one is nearer. A deterministic wobble of up to 3 degrees keeps a row from looking ruled. Along a curving street the turns follow the curve. The shopfront rows are laid a step back from the footway of each street as it now runs. Before this change every house faced south. Now 96% face their nearest street within 35 degrees, about 32% face south, and there are about 300 different headings.
  - Walls, counters and floors are laid out in each house's own frame. A turned wall blocks the whole-metre cells within 0.55 m of it, so a diagonal wall stays watertight and the striped door stays open.
  - Aquila's domus keeps its lot (-62, -131).
  - The quest places, compita, shrines, course gates and shortcut ends are kept as open ground (`clearings.js`; the test checks the list covers them).
  - Two houses now stand across the Velabrum gap shortcut, so it still saves a walk.
  - Loose props left standing on a street after the move (Forum stalls, standards, pots, two cypresses) step off it to the nearer side. The market-garden beds and their channel stop where a street crosses them.
