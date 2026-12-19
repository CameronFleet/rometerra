# Rometerra model and animation review

Line numbers refer to the edited worktree. Measurements are in local model units before the lot transform. The review preserves the city's mixed dates and all monuments.

## Circus Maximus obelisks

**FIXED** in `castra.js:597–601` and `campus.js:3–18`. Both four-sided cylinders passed π/4 to the Z roll argument. The shaft tipped off its base while the cap and markings stayed on a different axis. The shared builder sets roll to zero and yaw to π/4. It derives the corner radius from a base width of height divided by 9.5. The shafts start at 4.94 and retain their 18 and 24 unit heights. Each gold pyramidion starts on the shaft's top ring and rises one base width. Nine ochre diamonds follow the inclined plane on each track-facing side. The basins, metae, eggs, dolphins and statues remain.

## Smaller circuses

**FIXED** in `campus.js:357`. The shafts at Nero, Hadrian and Flaminius were upright but had a broad foot and a narrow, slightly mismatched cap. They use the same profile and sit at the water surface at 1.51.

## Mausoleum entrances

**FIXED** in `campus.js:252`. The paired shafts at Augustus and Hadrian were about six widths high. They now use the shared profile on the existing plinths at 1.4.

## Solarium

**FIXED** in `art.js:1663–1666`. The shaft ended in a narrow flat cut and stood corner-first on a rectangular base. It now has aligned faces and a matching gold cap. The shaft starts at the top of the trim at 1.005.

## Circus seating and stairs

**FIXED** in `castra.js:466–500,514–520`. The old stairs climbed at 0.575 radians, but each tread rises 0.88 over a run of 1.36. The stairs now follow the tread centres. Curved rows use shared radial edges instead of intersecting rectangular ends. The north rows stop at the imperial box's half-width of 10.5. The south entrance keeps its original width.

## Circus sails

**FIXED** in `castra.js:501–510`. The posts started above the top seat and inside the radius of the supporting wall. They now start in the wall at radius 26.85. Radial sail panels and hems follow the turn without overlapping their neighbours.

## Circus sand

**FIXED** in `castra.js:535–540`. The circular end and the straight had coplanar top faces over half a disc. Twelve wedge sections cover just the exposed semicircle, with the same rim resolution.

## Saturn, Castor and the Capitol

**FIXED** in `castra.js:135`. The winged pediment ornaments began 0.10 in front of the backing. Moving the feathers back 0.13 seats the relief in the painted gable. This also affects other sanctuaries using the same builder.

## Curia and Basilica Aemilia

**FIXED** in `art.js:1794`. The projecting front beam cleared the last capital by 0.065. Its lower face now reaches the columns. The public bath shares this beam.

## Court colonnades

**FIXED** in `architecture.js:78–79`. The default court columns ended at 6.51 under a roof starting at 6.725. The shafts and capitals now reach the soffit. This includes the Atrium Vestae and Campus Martius courts.

## Theatre of Pompey

**FIXED** in `art.js:1225,1257`. The five central columns started at 18.6 above the row at radius 35. They start at the tread height of 16.83 and keep their former tops. The two side galleries also lost a 0.15 air gap between beam and tile.

## Colosseum

**FIXED** in `games.js:165`. The inner canopy seams had the correct slope but were centred 0.22 below the cloth. Their midpoint is now 26.4, joining the rings at 25.2 and 27.6.

## Palatine

**FIXED** in `games.js:608–611`. Two horizontal statue bases straddled pitched tiles with an exposed downhill edge. Small level plinths now bridge the slope.

## Baths of Agrippa

**FIXED** in `thermae.js:207`. The aisle tiles stopped short of the vault's spring course. The thicker tile section meets the outer wall and the inner beam in the shared small bath model.

## Mule and carrus

**FIXED** in `traffic-view.js:107–160,220–233,380–383`. A rolled head primitive and detached legs gave the mule a long, low silhouette. The shorter back, sloping neck, upright mane, long ears, pale muzzle, slim legs and tufted tail are baked together. The saddle pad, loops and breast strap join the shafts at ±0.5. The sacks previously floated above the deck. Four sacks and a squat jar now rest on it.

## Ox team and plaustrum

**FIXED** in `traffic-view.js:113–121,205–217,374–377`. The flat pole stopped below the yoke and the old crosspiece missed the necks. The pole rises from the bed to the crosspiece at cart-local 3.56, which is agent-local 2.36. Both necks pass beneath it. The animals have lower heads, outward horns, heavier shoulders and less hoof lift. The simulation already gives them the slower speed.

## Four-beat draft walk

**FIXED** in `animation.js:17–31` and `traffic-view.js:138–150,332–333,371–382`. The old diagonal pairs trotted. Each pose lands one hoof in left hind, left fore, right hind, right fore order. The first pass used the ox beat of π / 6.8 metres for both animals, holding the mule's poses too long. The mule now advances 0.28 m per beat. The phase picker and support offsets use the same distance. At the normal 1.3–1.7 m/s, eight samples 110 ms apart cover all four poses. Each animal pose uses one merged geometry. At 40 m and beyond both species hold pose zero.

## Mule hoof and knee joins

**FIXED** in `art.js:3207–3216` and `traffic-view.js:138–158`. Rotated segment ends left a notch at the knee. The lifted hoof overlapped its planted partner in profile and the dark tail block resembled another hoof. Shearing each box leaves level ends. Both segments share one knee outline and each ankle finishes inside its hoof. The swing passes 0.20 m clear of the standing hoof's centre. A higher, tapered tuft clears the back legs. Each mule still uses 376 triangles.

## Traffic pedestrians

**FIXED** in `traffic-view.js:55–72,365` and `animation.js:11–15,169–173`. Recreating a person for every pose rerolled hair and sometimes clothing. One person now supplies all three poses. Equal quarter-cycle samples alternate the passing pose and opposite strides. The swing angle matches the baked leg length, and the interval follows body scale. Sandal height follows the contacting edge.

## Porters and handcarts

**FIXED** in `traffic-view.js:102–106,183–188,236–247,386–389`. The shoulder jar intersected the head. It now sits farther out with a supporting arm. The cart handles previously pointed down and extended through the porter. The revised handles meet a short arm swing, sharing the ordinary porter pool.

## Wheels

**FIXED** in `animation.js:33–43` and `traffic-view.js:207–247,316–321,375–387`. Each axle joins its cart bed. All wheels now rotate forward by distance divided by their own radius. Positive X rotation sends the bottom backward as the cart advances along +Z. The hub height uses the lowest vertex of the actual polygon, closing gaps of up to 2.1 cm on flat ground.

## Litter

**FIXED** in `art.js:1099–1117` and `traffic-view.js:74–95,193,250–260,391–393`. Opposite pairs originally walked out of phase. Synchronising them left both arms swinging below the poles. A baked left-right pair now bends the two inside elbows. The hands close over the rails at shoulder height, and the poles extend through the front grips. The same pair appears fore and aft, using two instance writes and one pool per stride pose. The four figures retain the same triangle count.

## Lucius's walk and run

**FIXED** in `animation.js:153–196,242–248,279–289`. The old eased leg reach shortened every support stroke and ignored the asymmetric heel and toe. The projection keeps the contacting edge stationary on level ground during steady straight walking. The first running pass raised both sandals by up to 7.8 cm while the torso dipped. Full-speed support now extends to 0.50 m either side of centre and the body and sandals rise together by at most 3.2 cm. The torso shifts back as it leans, covering the upper thigh at the rear hem. In 128 evenly spaced full-run samples the actual lowest sandal touched the ground in 74 samples. The ring sits 0.9 cm above that plane. Idle breathing and shortest-path turning retain their easing.

## Combat contact and recovery

**FIXED** in `animation.js:81–116,201–217,316–323,342–379`. A single delay missed the different attack arcs. The sword also passed wide on a straight thrust. Bringing the weapon arm inward and adjusting pole aim puts the strike across the target. Measured against a facing torso at the usual 1.72 or 2.14 m separation, the shield boss reaches it at 215 ms, thrust at 225 ms, fist at 230 ms and slash at 235 ms. These are animation cues for ordinary stances. Actual separation, movement and turning can shift the apparent frame. The guard rises before contact and the throwing arm recovers to its carry pose.

## Pilum and sling

**FIXED** in `animation.js:83–85,103–151`. The pilum travelled to the target grip-first in the calculation, leaving the point 2.295 m ahead at impact. The point now follows the trajectory from its release position. The shaft turns from the release orientation and stays behind the point. The sling stone already tracked its centre. Both reach their aim point at 540 ms, after 285 ms of wind-up and 255 ms of flight. `field.js:141–145,277–281` and `street-view.js:120–122` use the same returned delay as the defender's reaction. All cues fit the 600 ms tick.

## Cacus

**FIXED** in `animation.js:86–116`, `art.js:3188` and `boss.js:38–39,84–90`. The giant's position is local to the arena root. The old projectile target therefore pointed toward the city origin. Attacks now compare world positions and aim at torso height. The giant's independent rig consumes the contact delay and recoils briefly on a damaging hit.

## Legion march

**FIXED** in `legion-view.js:94–139,475–476,566,1059–1062` and `animation.js:177–190`. Random whole-body bobbing left the instanced legs rigid. Both sides and the detailed figures now share the phase from half the closing distance. The near ranks update one shared leg vertex range per side. Far ranks retain their low-detail geometry. A round two check of both meshes found one position update range per changed phase, starting at zero and covering 432 floats (144 vertices, 1,728 bytes). Repeating a phase left the buffer version and update ranges unchanged. No second-round legion changes.

## Testudo and detail changes

**FIXED** in `legion-view.js:481–496,558–566`. The kneel lowered feet below the field and passed the body's vertical compression into the shield transform. Feet now anchor the body and shields use a separate unscaled transform. Rig visibility is decided before writing instances to prevent a one-frame duplicate or hole.

## Remaining review notes

- **NOT FIXED** — The supplied Forum and Pantheon overview cameras are obstructed by foreground roofs. This limits visual verification of the Rostra, Vesta, Regia and rotunda. Those cameras belong to the capture script. No clear additional mesh fault emerged from the available views and builder checks, including Basilica Julia, Caracalla and Tiber Island.
- **NOT FIXED** — Some traffic frames show pedestrians intersecting the cart path and greenery crossing paving. Lane choice, crowd separation, landscaping and road surfaces are outside the permitted traffic drawing changes. The wider litter team merits particular attention in narrow lanes.
- **NOT FIXED** — Baked poses still step discretely, and a single vehicle transform follows the road height at the agent centre. Continuous hoof locking and individual wheel suspension over changing slopes would need more work and device profiling.

## Verification

`tests/model-fixes.test.js` exercises the builders, gait order, wheel projection, planted soles, turning, idle, running, combat and translated projectile targets. The Node path in `art.js:104–107` skips canvas textures. Tests inspect the actual ankle, knee, grip, sole and weapon geometry. The software projections omit terrain displacement, WebGL lighting and camera cutaways.

Against the original geometry, the Circus adds 240 triangles and the Palatine adds 24. The Solarium adds one four-sided cap. Each visible mule team saves 76 triangles. Each ox team or handcart adds 12. Traffic has 46 possible pools, up from 42, with four additional near animal poses. The buildings and drill add no draw calls. Round two adds no pools or per-vehicle triangles. Paired bearers store a second figure in each of three static geometries. The PM measured 5–6 ms median CPU frame time on the first-pass iPhone road tour. Round two device timing and in-game renders remain unverified.

## Horses (M2-W9)

**FIXED** in `horse-model.js:36–216`, `art.js:93–102,556` and `south.js:45–46,280`. The film's boxes, the Appian yard and the old Circus teams now share one horse. The withers stand at 1.51 m, the croup at 1.48 m. Tapered sections form the chest, arched neck, jaw, muzzle and jointed legs. The saddled horse uses 998 triangles near and 226 far. The cart horse trades the fringed cloth and four horns for a breast collar and traces at 900 and 222. Counts exclude rider and vehicle.

**FIXED** in `animation.js:25–32`, `horse-model.js:9–34` and `arrival-film.js:65–66,89–94,110–115`. The old bob lifted every foot. Carts walk 1.28 m per cycle, swinging left hind, left fore, right hind, right fore. The cavalry and courier trot 3.2 m per cycle with suspension between diagonals. Each gait blends eight poses by road distance. The supporting hoof retreats by the distance travelled. The courier stands on arrival.

**FIXED** in `aerarium-view.js:88–100,140–141` and `arrival-film-view.js:17–20,36–47,109–123,140–171`. The rider's thighs spread over the 1.54 m seat and the shins hang clear. Paired shafts meet the traces. The film switches detail beyond 41 m. Of 33 horse pools, two draw in the march or exodus and one in the news, at most one extra call per frame. Static horses stay in the lot batch.

`tests/horse-model.test.js` checks budgets, soles, gait order, hocks, travel and rider fit. All 7,350 horse placements sampled at 60 Hz retained their original X, Z and yaw. Across 1,875 interpolated contacts on straight stretches, sole centres moved less than 0.001 mm during support in the CPU projection. Software projections cover the poses, tack, rider and stable. WebGL and device timings remain unverified.

# M2 model review (M2-W9)

### Lucius's tier-3 kit

**FIXED** in `art.js:961–983,1054–1067,1373,3518–3522`. The horizontal hoops read as plate armour. A continuous grey shirt reaches the upper thigh. Staggered facets suggest rings, with doubled shoulders and a bronze fastening across the chest. The loot shirt uses fewer facets.

**FIXED** in `art.js:1319–1335,3523–3529`. The Coolus knob floated above the bowl, the cheek pieces flared out in front and the loot cheeks sank into the base. The socket enters the crown and both sets of cheek pieces follow the jaw.

**FIXED** in `art.js:831–842,853–876,1418–1429,1585–1596,3441–3455`. The pilum's collar hid its shank in the baked pose. A slim iron shank runs from a pinned wood block to a small pyramid. The point stays at local Z 2.295. The gladius and pugio had stepped edges and skewed tips. Both blades taper around a central ridge. The empty sheath hangs close to the right hip, clear of the heel. Weapon loot rests on the plinth.

**FIXED** in `art.js:891–931,1525–1537,1591–1596`. The scutum had stair-stepped ends and the pickets carried flat discs. Curved strips share a continuous oval rim around a raised spina and boss. The static hero holds the shield forward. Pickets use eight strips to Lucius's twelve.

### Aerarium and Legio XIII

**FIXED** in `aerarium-view.js:60–68,249–327,528–542,913–914`. The side vaults crossed the aisle and hid the roof in the far-bay shot. Each stops at its jamb. The main barrel runs from door to end wall, with the stone courses unrolled around the curve. The paving meets at one edge. The threshold clears the sandals and both door leaves swing inward from the inner jambs.

**FIXED** in `aerarium-view.js:330–454,488–518`. Racks crossed their contents, scrolls overlapped, bars floated apart and the three-layer limit lost silver. Shelves follow the walls, rolls lie across the boards and tapered bars stack at their actual height. Bay three now contains 45 plus 12 gold bars, 90 silver and 24 sacks. Separated the overlapping piles, seated the chest, jars and flames, supported the oil bench, hung both scale pans and cut the grate to the drain.

**FIXED** in `art.js:1057–1065,1511–1537` and `aerarium-view.js:88–141,163–170,553`. The levy had a short breastplate, a hovering spear and a cloak above the shoulders. The shirt extends below the belt, the cloak meets the shoulders and the spear reaches the ground. Carriers no longer wield a spear through their loads. The centurion's crest clears the skull. The standard's finial and cloth meet the staff and crossbar.

### Velabrum and shortcuts

**FIXED** in `art.js:743–779`. The forge hood missed its supports, the bellows hung in air and the horn widened away from the anvil. Four piers reach the hood. A trestle supports the bellows, the nozzle reaches the coals and the anvil has a waist, pointed horn and crossed tongs. Bars lean on the quench trough.

**FIXED** in `skills-view.js:94–145`. Identical posts stood in the traversal line. Both ends now have broken masonry, ladders with tile caps, braced scaffold decks, blue mooring rails, steps or a hanging rope. All use the existing post pool, away from the centre line. No route or collision changes.

### Ink and Wax and The Hearth

**FIXED** in `ink2-view.js:63–102,108–143` and `hearth-view.js:98–104`. Solid blocks stood in for desks and the litters floated between detached rails. Writing tables have four legs, tablets and styli. The three parked couches rest on trestles with shoulder-height poles, cushions, curtains and canopies. The sail now folds over Paccius's face. The spring has a stone lip, roofed spout and falling water. The Apollo priest loses the altar offset on bare ground.

**FIXED** in `art.js:1054–1067,1122–1161,1203–1219`. Hair and a second headband broke through the veil. The Vestal wears a long white stola, wool fillet, paired ties and a purple-edged veil pinned at the chest. The priest's hair also stays covered. The city keeps its random sequence.

The auction spear in `ink2-view.js:103–107` already stands upright with its foot at zero and point up. No change.

### M2 model checks

Triangle counts compare the original and edited builders. Lucius in Coolus and mail with gladius and scutum goes from 3,048 to 2,484 (−564), with pilum from 2,392 to 2,176 (−216). Loot deltas are mail +364, Coolus 0, gladius −44, pugio −44, pilum −72 and scutum −376. Each standing picket gains 84. The full default vault scene goes from 86,114 to 85,764 (−350), including hidden actors. The tour renders 85,564 in 22 calls. The forge gains 72, shortcut markers gain 552 across 14 ends, and the merged Ink and Wax mesh drops from 19,882 to 19,434 (−448). No new city draws. The detailed Muster Line hero stays at 1,742.

**NOT FIXED** in `legion-models.js:385–439`. The reported pre-existing Muster Line overrun remains outside this spot check. The drill replaces the torso, blade and shield, and reads the unscaled sheath geometry. Device frame time and full drill scene totals were not measured.

The three focused suites passed 37 tests and `npm test` passed all 487.

### Caesar and the lictors

**FIXED** in `aerarium-view.js:645–655`, `arrival-film-view.js:8,129` and `art.js` (Caesar's head). The lictors were the praetor's figure, toga with the purple border (the magistrate's toga praetexta, never the lictor's) and grey hair. They now wear the plain toga, dark-haired, and the fasces is a bundle of five rods tied with red thongs, no axe (inside the city). The film uses the same `lictor()`. Caesar lost the laurel wreath (the right to wear it always was voted in 45-44 BC, not 49); his thin hair is combed forward instead.

Renders: `node tests/m2-astra.js` (close-ups on a plain stage and in-game shots); before and after in `~/tiro/assets/rome-game/m2/astra/`.
