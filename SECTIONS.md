# Rome, January 49 BC · district plan

North is negative Z. The AWMC reference reduced to 779 × 1080 including its inset gives x = (u − 414) × 1.5 and z = (v − 394) × 1.5. One game unit approximates a long stride. Bounds −820 to 810, −730 to 750 extend beyond the Republican plate for the outer extent in the German plan. Use the latter only for extent. The centre of the Forum stays near (0,0). Use the larger inset for its streets. Keep the eye level, clear doorways, warm flat-shaded colours and large silhouettes of Via Sacra. Work in independent branches.

| File | Limits and architectural commissions | Story and dangers |
| --- | --- | --- |
| west.js | West of the Tiber. Janiculum (−580,310), trans-Tiber workshops (−350,175), Caesar’s gardens and villa (−440,360), Vatican plain (−650,−490), Via Aurelia tombs and farms | Ferry crossing, garden courier, bandits 12–13 |
| north.js | Campus and northern hills. Circus Flaminius (−270,−40), voting enclosure (−200,−200), field muster (−336,−329), Quirinal (160,−475), Viminal (205,−245), northern orchards (−75,−610) | Muster, North road veterans 8–9 |
| east.js | Eastern city and edges. Oppian (290,−50), Esquiline (465,−100), Via Tiburtina outskirts (640,−165), Caelian (350,260), eastern farms (630,130), south-east funerary road (570,525) | Potters, deserters 10–11, gladiators 16–17 |
| south.js | River market (−117,145), Ceres (−124,260), Diana on Aventine (−104,339), Porticus Aemilia (−300,404), south warehouses (−348,515), Via Appia departure (148,410), southern farms (−70,630) | Merchant delivery, thugs 3–4, fighters 14–15 |
| Main integration | Tiber, bridges, Servian circuit and gates, roads, populations, infill, terrain. Forum and Capitol, Subura, Pompey theatre, island, Palatine and Circus Maximus | Grain enquiry and Feud, quay 1–2, Milo 4–5, Clodius 6–7 |

## Shared kit

Each district file is a standalone ES module with one export, an array named lots. Each lot is {id,name,job,x,z,w,d,draw}. Use a unique lowercase id prefixed by the section, English name, one vivid sentence of first-person local lore in job, integer centre and dimensions. draw({box,cyl,rock,stone,ivory,trim,shadow,brick,red,wine,gold,wood,dark,leaf}) emits local geometry around (0,0,0), +Z front. Signatures as in art.js, boxes use full dimensions, rock uses radii, leaf is an array. No imports, textures or globals. Stay inside w × d. One solid footprint per lot, main game handles collision, approach, pick, culling, naming and a visit quest. Compose courtyards and streets by separating buildings into lots. Keep 8 units between lots. Build detailed architectural vignettes with purposeful goods and furnishings. Use credible heights (person 2, house 6–11, temple 14–23). No floating type, no modern objects or later imperial structures. Budget 2200 primitives per district total. Integrator adds pedestrian lanes, usable shops, trees and street life, crossings and enemies. No remote publication.
