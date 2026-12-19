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

**Gates.** The plate's gates are those of the Aurelian Wall (AD 271–275), so they are anachronistic [63]. The street-card facts name the Servian gate each road used in 49 BC [62]:
- Porta Capena: Appia, Latina
- Porta Collina: Salaria, Nomentana
- Porta Esquilina: Tiburtina, Praenestina, Labicana
- Porta Fontinalis: Flaminia
- Porta Trigemina: Ostiensis
- Porta Naevia: Ardeatina
- Porta Flumentana side: Aurelia and Campana

`viae.js` has the list (`SERVIAN_GATE`). The gate markers on the map were not renamed in this round.

## Where it lives in the code

- `viae.js`: the named sections, widths, facts, milestones, crossings, boards and point queries.
- `paving.js`: the road meshes, built per 256 m tile.
- `traffic.js`: the pure simulation and its caps.
- `traffic-view.js`: instanced drawing.
- `viacard.js` and `roads.css`: the street card.
- Tests are `tests/viae.test.js`. The WebKit/Chrome tour is `npm run round14-roads`.
