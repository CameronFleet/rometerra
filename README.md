# Via Sacra · The Feud

In this Rome of legend the great buildings of many centuries stand together. The story begins in January 49 BC. Word reaches Rome that Caesar has crossed the Rubicon. As Pompey and the consuls leave, two crews claiming the old colours of Clodius and Milo are collecting tolls in the streets. You are Lucius, a courier with a list of households to warn.

<img src="screenshots/opening-title.png" width="245" alt="The city on 17 January"> <img src="screenshots/phone-hit.png" width="245" alt="A street encounter"> <img src="screenshots/phone-caldarium.png" width="245" alt="Inside the hot room">

<img src="screenshots/round9/arena-level.png" width="245" alt="The imperial box and banked seating"> <img src="screenshots/round9/interior-tepidarium.png" width="245" alt="Diocletian’s blue and gold vaults"> <img src="screenshots/round9/interior-baths.png" width="245" alt="The drum of the rotunda at Caracalla">

## Play on iPhone

On this Mac, open Terminal and run the following command.

```sh
cd ~/rome-game && npm run phone
```

Connect both devices to the same trusted home Wi-Fi. Scan the terminal QR code with the iPhone camera and open it in Safari in portrait. Keep the Mac awake and the terminal open. Stop with Control-C. The command serves the game to devices on the private network while it runs. It needs no internet connection after installation. No account, cloud save or public host is involved.

The QR uses the Mac’s local name when possible. If your network cannot resolve it, type the numeric address printed above the code into Safari. Guest networks may isolate devices. Use the **same address and browser** each time. Before changing addresses, use **Settings → Backup to file**.

For this Mac alone, run `npm start` in the project folder and visit [the local game](http://127.0.0.1:4173/). This folder already contains the packages. A clean checkout requires Node 22+ and `npm ci` once.

## Playing together

At https://rometerra.tirothepa.com, type a name on the opening card and you share the city with everyone else online: you see them in their kit with name tags and blue minimap dots, and chat with those nearby with Enter or the Chat button. Saves stay in your own browser; only your name, kit, position and chat lines go to the server, which keeps them in memory only. Leave the name blank to play alone. To try it, open the game in two tabs with different names.

Online, the street rivals are shared: tap the same thug as a friend and you fight one health bar together, and each of you gets your own purse when it falls. Rivals with a yellow edge and crossed swords attack on sight: those on the roads outside the walls, and the Subura's after dark (Rome time). Walk away to break off; they give up after about 16 m and heal. Offline, fights are your own as before.

## Static HTTPS build

Run `npm run build` in this folder. **The entire public site is in `dist/`.** Use the contents of that folder as the document root for rometerra.tirothepa.com. The build uses relative paths, so a subdirectory with a trailing slash also works. Everything of one build sits in `b/<build>/`, so a page never mixes two builds (`docs/ONE-BUILD.md`). Keep `vendor/`, the manifest, icon, Cinzel font and licence intact. The game needs only a static HTTPS host serving index.html, JavaScript modules and CSS with their usual MIME types. There’s no server process, package installation or network service required at runtime. Opening index.html with a file URL won’t load modules reliably. The build is local and does not publish anything.

The HTTPS address will have separate storage. Use **Settings → Backup to file** on the old address and **Restore file** on the new one.

## Your first run

1. Tap **Begin**, then **Go** to meet Flavia. Follow the missing grain to Livia. **Go** now takes you to each missing ingredient, then to the oven, then to the handover. Check the counts in the quest strip. Gaius needs his own loaf.
2. For the civil war campaign, tap the quest title and choose **Track dispatches**. Follow **Go** to the messenger and choose **Fight**. Tap a rival or their name and Lucius runs into reach and fights automatically. Tap paving to break off. A nearby rival can still strike until you move clear. A red torch marks Clodius’s gang and an indigo shield marks Milo’s. Drive off both to secure the street.
3. Each tick lasts 600 ms. Lucius strikes every two to four ticks depending on his weapon. The red crew strikes every three ticks and the indigo crew every four. Each side rolls from zero up to one below its accuracy or defence rating. After beating the defence roll, the attacker still has to get past any block from a shield or weapon. A miss shows a dash and a block shows a shield. A hit rolls from one to the maximum, capped by remaining health, and earns one Brawling XP per damage dealt. Use spare food or medicine to recover. **Withdraw** pauses for confirmation. Leaving resets the fight. A defeat costs up to ten denarii.
4. **Tactics** is a second way through the same encounter. Tap adjacent tiles to move or fight. Brace counters and builds focus. Rally hits nearby rivals. Pay dismisses an opponent. Complete the objective and reach the green exit. Close to pause and tap Play to resume.
5. On wax tablets, turn pieces until every line joins the central seal. Begin at the edges. **Align piece** solves one fragment. Scribing levels grant free hints.
6. **Go** follows the next requirement, including training for a locked recipe. Tap a person, workshop, crop or street directly to explore. Use the journal to switch to the grain investigation. Visit Titus to sell goods or buy equipment. Panniers double gathering, sandals speed travel, and wraps and padding help in street encounters.
7. **Map → Places → Balneum** walks you through the doorway. Search the pegs. Tap the floor to walk or the action at the bottom to follow the evidence through the cold, warm and hot rooms. Decide what to do with the collector’s tally. **Map → People** lists the eleven neighbours (Voices), each with a story worth Oratory XP.

### Walking through Rome

**Joystick (touch screens):** a faint ring sits at the lower left, just above the quest card. Put your thumb on it and drag: Lucius walks that way relative to the camera, slowly for a light push and at a run when you push to the rim. Let go to stop. Tapping and dragging anywhere else still walks and orbits as before. Turn it off (or back on) in **Settings → Joystick**. Tap-to-walk routes now run in straight lines across open ground instead of grid stair-steps, and walking into a wall at an angle glides along it.

Drag sideways to orbit. Inside a building, drag up to follow the columns to the ceiling. Drag down again to aim a tap at the floor. Spread two fingers to check your kit up close. Pinch inward outdoors for a rooftop view. **Settings** has a one-handed zoom slider and a camera reset. You can also change text size, reduce motion or adjust volume. Tap Begin or Continue to start the original synthesised score, street ambience and effects. Hold a person, supply, landmark or rival to examine it. Short taps show a pulse. Supported browsers can also vibrate. Touch actions work without vibration on iPhone.

Tap the minimap to walk to a street, person or story. Drag its lower left corner to resize it. Tap the expand arrow at top right, **Settings → Map** or press **M** for the full-screen city map: the rest of the game's HUD steps aside until you close it with the X (or Esc or M). Drag to pan (it glides when you let go), pinch or use + and −, double-tap to zoom in on a spot, ⌂ to frame Rome and ◎ to find Lucius; on a laptop scroll or pinch the trackpad and use the arrow keys. Zoomed out you see the landmarks, quests and rival districts; people, workshops and gates appear as you zoom in, then every stall and small site, and names never overlap. The sidebar (the **Filters · List** drawer on a phone) has a toggle with a count for each kind of place: Quests, Landmarks, People, Shops & bank, Supplies, Rivals (the districts marked hostile attack on sight), Players, Street events, Gates, Regions and Minor sites; **only** shows just that kind. Below it a searchable list, nearest first, covers everything shown: tap a name to fly to it and highlight its pin, or **Walk** to set off. Tap a pin or open ground and confirm **Walk there**. Tap the gold quest arrow, distance or world marker to follow your objective on foot. A cross and a flag mark your destination. **Stop** cancels a journey. The Curia, Basilica Aemilia, Pompey’s theatre and the baths share the same streets and camera. Walk through a striped shop entrance for bread, olives, fish or herbs. A single price button buys one item.

Choose **Map → Places → Colosseum**. From the sand, drag up about a third of the phone screen to frame the striped awning and the sky. Try the same gesture under the Pantheon’s oculus, in the nave of Basilica Aemilia or beside the Senate benches in the Curia. Drag back down to return to the arrival view.

Tap the location at top left for Skills and the quest title for the Journal. The four tabs are Inventory, Equipment, Skills and Quests. Track a story or job and choose **Walk there**. Tap dialogue to advance or skip to the decision. Tap the cog under the map for Settings. Tap a skill to see how to train it. Newly raised skills glow the next time you open the grid. Desktop shortcuts are I, S, J, M and O for the five menus, Q/E for rotation, R for reset, Space for repeat work and Esc for close or stop.

### Carrying goods and getting around

<img src="screenshots/atlas-map.png" width="245" alt="Districts and routes"> <img src="screenshots/atlas-inventory.png" width="245" alt="The thirty-slot bag"> <img src="screenshots/atlas-equipment.png" width="245" alt="Nine equipment slots">

- **Inventory** holds 30 slots including money, upgrades and worn gear. Staples stack. Each feast, care kit, sailcloth, painted vase and piece of equipment takes its own slot. Tap an item for details. Hold it for a moment or right-click for quick actions, including **Drop** and **Drop all**. Tap a dropped object or its name to retrieve it. A full bag leaves it in place. Up to 40 piles persist for 30 minutes of play, oldest out first. **Undo drop** is available until you leave the grid. The coin slot counts asses, sixteen per denarius.
- Select **Bank** to walk to the argentarius in the Forum. Store or withdraw goods there for free. New goods that won’t fit go there automatically, including excess items from older saves. You can also store unworn equipment. It remains yours and stays out of Equip best until you take it back.
- **Inventory → Eat** prepares up to 12 extra HP for the next brawl. A stronger meal replaces an earlier bonus. During a street fight, **Eat** heals with spare food or medicine. Required dispatch items are protected from eating and local exchanges.
- **Inventory → item → Pin** puts a shortcut in the bag. Use it for a recipe, a delivery or a meal. If you run out, it leads back to the source. **Settings** lets you switch running and walking. The pin and pace survive a reload.
- Walk into any of 963 neighbourhood buildings. In addition to 333 shops, look for **CAUPONA** for stew, **INSVLA** to give a linen band for 12 Oratory XP, **DOMVS** to deliver a painted vase for 52 denarii and **AEDES** to offer an oil lamp. The temple’s laurel token gives one extra item on each of the next eight harvests. At starting prices, a loaf costs two asses and fish stew five. Sixteen asses make one denarius. The Tyrian mantle earns one more denarius on fine crafts sold to Titus. Bread and stew are everyday goods.

<img src="screenshots/phone-roofs-forum.png" width="245" alt="Forum and rooftops"> <img src="screenshots/phone-roofs-subura.png" width="245" alt="Subura from above"> <img src="screenshots/phone-temple.png" width="245" alt="An oil lamp offering">

### Street rivals and kit

White radar dots are bystanders, yellow dots are contacts and red dots are opponents. Gold diamonds mark stories you can start. Follow the gold ring and the floating diamond, or their edge arrows, to the next ingredient, workshop or contact. The distance under the quest is measured in a straight line.

For early work, look for a yellow tag or open **Journal → Odd jobs**. Eight neighbours offer errands, from delivering figs to drawing water for temple steps. Each pays 1–3 denarii and 6 XP. The same neighbour will have work again after 90 seconds of play.

Choose **Map → Rivals** or **Equipment → Find rivals**. A name and level appear over each opponent. At rooftop height, tap a coloured level marker to approach and start a brawl. A street tap ends a practice fight. Each hit earns two Brawling XP per damage point. Losing pushes Lucius back. These fights are separate from the 96 campaign stops.

| Turf | Crew | Levels | Local drops |
| --- | --- | --- | --- |
| Salt quay | Pickpockets | 1–2 | Dock gloves, felt vest |
| Cattle market | Street thugs | 3–4 | Hobnailed boots, felt cap |
| Subura | Milo’s collectors | 4–5 | Indigo bindings, hide jerkin |
| Argiletum | Clodian bruisers | 6–7 | Wrist guards, bronze greaves |
| North road | Clodian veterans | 8–9 | Victor’s gloves, veteran’s coat |
| Esquiline road | Deserters | 10–11 | Iron pugio, crested helmet |
| Janiculum pass | Hill bandits | 12–13 | Iron pugio, painted parma |
| Appian tombs | Gladiators | 14–15 | Hispanic sword, oval scutum |
| Caelian school | Champions | 16–17 | Hispanic sword, lorica hamata |
| Flavian sand | Retiarii | 18–19 | Arena trident, lorica hamata |
| Praetorian drill | Praetorians | 20–21 | Arena trident, Praetorian cuirass |
| Aurelian frontier | Centurions | 22–23 | Eagle signet, Praetorian cuirass |

Red crossed swords identify attackable rivals. A gold **CRIT** star marks a critical hit. Successful rolls below maximum have a 5% chance to add half their damage, rounded up and capped at two above maximum. A gold **MAX** ribbon marks the highest possible roll, even when the rival had fewer hit points left. A white rim marks incoming blows. The Forum steps, Via Sacra, amphora yard, Subura lanes, Velabrum and market gardens have twelve extra level 1–5 rivals. Their purses can include bread or glandes and have a 14% kit chance after the guaranteed first win.

Tap the purse on the ground to take its contents. The first win guarantees equipment. The first two purses also contain bread. In the twelve districts above, subsequent purses have a 60% chance of coins alone, 32% of coins and local kit, and 8% of coins and kit from the next tier, capped at the Aurelian frontier. Duplicates convert to five extra denarii. The opponent returns 30 seconds after collection.

<img src="screenshots/round9/gear-armour.png" width="245" alt="Mail, greaves and crested galea"> <img src="screenshots/round9/anim-thrust.png" width="245" alt="A gladius thrust at the salt quay"> <img src="screenshots/round9/gear-sling.png" width="245" alt="Leather sling with a lead bullet">

Drag Lucius in **Equipment** to turn him, and double-tap to reset. The panel shows his kit, weapon reach and speed, block chance, accuracy, defence, maximum hit and health. A studded cingulum occupies the cape or belt slot. Tap a slot to change or remove an item, or **Equip best** to fill each slot. Gear affects free-roam and campaign street fights. Titus sells additional pieces and upgrades. A big gap between the rival’s level and your Brawling skill gives the rival an advantage.

On a first visit to **Ludus Magnus** you can claim a sling and 24 lead bullets. Lucius uses one per cast, then switches to weaker pebbles. A pilum purchase supplies a reusable set. The four-tick interval includes rearming. Keep a clear line to the target. Rivals can throw stones back. Titus sells ammunition, gear, bread, posca, wine and oil. The herbalist and loom supply salve and linen bands.

## The Muster Line (legion drill)

Cameron asked to fight in a legion against another legion in true formations. Rome saw no battle outside its walls in 49 BC, so this is a **drill battle on the Campus Martius**: in this Rome of legend, the January levy splits in two, and the half that stays drills century against century with the half that marches south to the consuls tomorrow. Wicker shields, wooden swords, real bruises.

Start it from **Quests → The Muster Line** (Track or Walk there) or by talking to **Decimus**, the citizen soldier at the muster on the Campus Martius. Lucius stands in the front rank of a century of 80 (ten files of eight, his contubernium is his file), in the centre maniple of the second cohort of a legion drawn up 4-3-3 in triplex acies. The other legion faces it the same way. Six orders, each with a short briefing card and a sourced note:

| Order | Centurion’s call | What you do |
| --- | --- | --- |
| 1 · Form the line | *Ad signa!* To the standards! | Take your place in your file quickly. |
| 2 · Advance | *Silete!* then *Signa inferte!* | Wait for the cornu. Stepping off early breaks the line. |
| 3 · Testudo | *Testudinem facite!* | Hold the scutum up through two arrow volleys until *Testudinem solvite!* |
| 4 · Pila | *Pila mittite!* / *Iterum!* | Two throws, timed to the green range band on the gauge. |
| 5 · Gladius | *Gladios stringite!* *Ferite!* | Shield when he swings or when the optio calls *Tege sinistram!*, stab only when he opens, never chase the man who feigns flight. Stabs use your Brawling level and kit. |
| 6 · Line relief | *Tenete!* then *Primi, recedite!* *Urgete!* | Wait for the cornu, then fall back through the files while the next rank steps up. |

Controls: big on-screen buttons on a phone. On a keyboard, Space or Enter is the main action (hold it in the testudo), A or ← shields, D or → stabs, C chases (don’t), Esc pauses. Breaking ranks gets you shouted at and costs **Ordo**, the line’s cohesion; each order scores up to three marks (18 in all). The line holds, and you win, if Ordo ends at 40 or more. A run takes about three to five minutes.

Rewards: Brawling XP every run (more for a win and for marks), 25 denarii and the **Drill phalerae** (cape slot, +2 defence, +1 accuracy, +3 HP, drawn on Lucius’s chest) on the first win, a few denarii on later wins. Pause (II or Esc) to leave the field: progress is saved at the start of the current order and Decimus offers **Resume** or **Start over**. Drill again from the result card or from Decimus. Saves keep an optional `legion` key; older saves load unchanged.

The scene is its own small three.js stage drawn with the city’s renderer: about 4,500 far soldiers in instanced blocks (one draw call per line), 480 nearby soldiers animated man by man (testudo, rank relief, lunges), detailed jointed figures for Lucius’s file and the men beside and opposite him, and instanced arrows and pila. Sources for the notes are in [FACTS.md](FACTS.md#the-muster-line-round-13-legion-drill). `npm run round13legion` plays it through in WebKit at iPhone size and Chrome at desktop size and saves [screenshots](screenshots/round13/legion/).

## Progress and saves

The Feud follows 12 chapters with 96 stops, including 72 street encounters, 24 wax puzzles and 12 decisions. Choices bring allies and health or extra income, and influence the final account. The grain investigation has two endings. Two side errands and five rotating contracts stay available alongside the campaign.

Nine skills gain experience from use. Harvest speeds gathering. Cooking, Pottery, Weaving and Medicine each unlock recipes at levels two and three. Oratory raises sale prices. Brawling improves health and damage, Streetwise increases mission pay, and Scribing reduces hint costs.

Open **Quests → Courier posts** to see each chapter’s rewards. After every eight dispatches you can open another post if you meet the listed skill requirement and pay the fee (45 to 265 denarii). Pick up supplies or kit and use **Walk** to return to that district. All districts are open on foot from the start.

**Journal → Witnesses of Rome** leads to 101 places. On the first visit, hear a local voice and earn 8 Oratory XP and six denarii, plus 30 denarii every fourth visit.

Watch for **Join** over small groups on the street. Each event is a short skill game of 20–60 seconds: measure spilled grain into a modius, spot real bids at an auction, decode a dispatch in Caesar’s letter shift, trap a cutpurse with handcarts, throw buckets at a bakery fire, keep a funeral in step with the pipers, herd Juno’s geese into their pen, or level a herb-seller’s balance with the libra’s fractions. Each has a timer, touch and keyboard controls, gets a little harder as the matching skill rises and ends with a sourced fact. Win, then decide who should benefit; fail and you can try again or leave it for a small XP award. Every third completed event pays another 15 denarii. Settings → Testing → Street events starts any of them on the spot (and marks a test save).

<img src="screenshots/opening-water.png" width="245" alt="Gathering supplies"> <img src="screenshots/ward-join.png" width="245" alt="A chance encounter"> <img src="screenshots/ward-relay.png" width="245" alt="Courier post requirements">

**Continue** shows your objective, level and time played since this update. For a standalone window on iPhone, open the HTTPS site in Safari and choose Share → Add to Home Screen. Back up first in case the new window uses separate storage. The game requests persistent storage where available. Browsers can still remove local data. Backups are available from the return screen and Settings.

The game saves on the device after actions and on hiding the tab. Use one tab at a time. Existing v1 and v2 saves migrate when opened at the same origin. Reloading during a campaign street fight preserves health, XP and cooldowns. Tap a rival to re-engage. Free-roam encounters reset on departure or reload. Earned XP, kit, unclaimed purses and respawn times persist. To transfer a save or protect against clearing Safari data, download the JSON backup to Files, then choose **Settings → Restore file** and confirm. Private browsing or restricted storage may prevent persistence. New game requires confirmation.

## History and scope

The journal includes **History**. The flight from Rome is real. The rival crews are fictional successors to the factions of 52 BC. Clodius was dead and Milo in exile by the time of the game. The street contracts, families, routes, choice of colours and grain conspiracy are invented. The map compresses hills and streets. Building shapes, scenery and prices are artistic interpretations. The arena and great baths, the Pantheon, imperial courts and other venues open as you walk in. At the imperial baths Lucius prepares six extra HP for the next fight, unless he already has a stronger bonus. The separate Balneum has the four-room investigation. Small sites may have a statue, fountain or arch. Some district landmarks remain exterior visits. Neighbourhood interiors reuse a small family of designs. Pedestrians, carts and animals choose new routes and pauses as they go. Streets can be retraced and the eight kinds of event recur. The bath is an imagined neighbourhood establishment inspired by Republican Pompeii, with exaggerated vaults for dramatic effect. The four-room investigation sets one route through it. Most historical figures are glimpsed through the neighbours’ reports.

The 2,760 × 2,194 world follows the supplied coloured **ROMA** plan, including the imperial buildings, all fourteen regions and the Aurelian circuit. Walking coordinates, cutaway buildings, the relief surface and map use the same north-up projection. The [district plan](SECTIONS.md), [294-point checklist](FIDELITY.md) and [native-scale comparison](screenshots/compare-imperial.png) document the layout and its limits. The scan is only used in the comparison. The previous round’s Republican and extent comparisons are historical snapshots.

See [PLAN.md](PLAN.md) for sources, [CHANGELOG.md](CHANGELOG.md) for measurements and [screenshots](screenshots/) for captures with spoilers. Art, writing and sound cues were created for this game. Cinzel Latin is bundled from @fontsource/cinzel under the [SIL Open Font License](Cinzel-LICENSE.txt). Three.js, Playwright and qrcode-terminal are pinned in the lockfile.

## Verification commands

Run `npm run webkit` once after a clean install to download Playwright WebKit inside the project. Chromium checks use installed Google Chrome. Browser tests use isolated profiles and temporary local ports.

| Command | Checks |
| --- | --- |
| `npm test` | Rules, reachability, migration, battle and puzzle outcomes |
| `npm run round13move` | Chrome 1440 × 900 and WebKit iPhone 15 / iPhone 13 sizes: diagonal keys, tap-to-walk across a plaza (few turns), the joystick (walk, run, HUD clearance, Settings toggle saved across reload), drag-to-orbit and tap-to-walk beside it, and orbiting next to shop, insula and temple walls with the camera eye never inside a building. Old fixture saves load. Screenshots to `OUT` (default `screenshots/round13-move`) |
| `npm run round10` | WebKit iPhone 13 at 390 × 844 and 2× scale. Saves 23 [phone captures](screenshots/round10/) or writes to `OUT`. Exercises the opening, Skills, equipment rotation, a weapon swap, drop and recovery, paid work and street combat. Checks the models of all droppable items. Test-only random draws force a miss, a critical hit, a maximum roll and simultaneous incoming and outgoing hits with a block. |
| `npm run round13legion` | The Muster Line: Journal → Walk there → Decimus, all six orders in WebKit at 390 × 844 (touch) and Chrome at 1440 × 900 (keyboard), an early step and a chase that break ranks, leave and resume after a reload, rewards, frame timings. Screenshots and `report.json` in [screenshots/round13/legion](screenshots/round13/legion/) or `OUT` |
| `npm run round9` | WebKit iPhone 13 at 390 × 844 and 2× scale. Saves to [screenshots/round9](screenshots/round9/) or `OUT`. Replays the 260 px upward drag and return at seven landmarks. Checks the arena image, every interior camera, the equipped save from `ceac67b`, gear clearance, attacks, projectile flight and recovery |
| `npm run armoury` | WebKit Ludus reward, merchant stock, healing and ranged kit |
| `npm run atlas` | WebKit map pin, grid, examination, drop and undo, equipment, deposits of kit and goods, reload, 25 locations and three index layers |
| `npm run rivals` | WebKit high-level fighter against the stronger rival in all twelve zones with accelerated ticks |
| `npm run fidelity` | Recalculate the registration checklist |
| `CAPTURE=1 node tests/compare.js` | Render the game map beside the coloured ROMA plan |
| `npm run opening` | WebKit first visit, bread guidance, handover and Continue at 393 × 659 |
| `npm run wards` | WebKit audio signal and mute, settings, courier post, ride, random interaction and reload |
| `npm run mobile` | Normal-speed WebKit and Chromium portrait touch journeys |
| `npm run long` | Four full rules simulations across both combat styles and a full accelerated WebKit board journey |
| `npm run record` | Build, serve dist on loopback HTTPS with a temporary OpenSSL certificate, record four WebKit videos and measure frame intervals |
| `npm run backup` | WebKit save download, restart, import, street withdrawal and second bath ending |
| `npm run walk` | WebKit shop, bath entry, shortcut, gestures and rival districts |
| `npm run city` | WebKit pin and reload, meals, kit, pace, touch sizes, rooftop targeting and four interior exchanges |
| `npm run vaults` | Eight WebKit views of the bath rooms, including checks for blocked light and Lucius’s teal clothing |
| `npm run tour` | WebKit landmark views from prepared approach positions |
| `npm run controls` | Chrome world picking, camera and touch controls |
| `npm run playtest` | Chrome grain story, equipment, reload and restart |
| `node tests/launch.js` | Phone launcher and QR with a simulated private address, bound only to loopback |

Prefix the atlas, vaults, opening, wards, mobile, city, tour, walk, long, record or playtest command with `CAPTURE=1` to refresh its screenshots. The record command also refreshes the WebM files and timing data in [recordings](recordings/). Those commands normally write to the ignored `.playtest` folder. Use `AUDIT=1 npm run round9` to run the geometry and rig checks without refreshing screenshots.

### Round 11 checks

**Settings → Testing** can grant items or set a skill to the start of levels 1–99. This changes your active save. Back up first. A successful change records its first use and marks the journey **TEST SAVE**, including in exported backups. Restore a clean backup to return to an unmarked journey.

Run `npm run round11-before` with commit 1af1a41 available locally to reproduce the baseline. Run `npm run round11` for the current iPhone 13 WebKit checks. Both accept an OUT directory. See [the historical notes](FACTS.md) for dialogue sources.

### First Day in Rome

Begin starts the optional tutorial. Tap Skip, hold anywhere or press Escape to leave a camera pass. Quests offers the tutorial and individual flyovers on existing journeys. Settings → Restart / New game offers a backup before erasing the local journey. See the [recording script and filenames](assets/narration/README.md) before adding narration.

## The Aventine fire pit · multiplayer

Enter a name and join Rome. In Map → Rivals choose **Cacus** or tap the C pin. The pit is on the Aventine at (−191, 308). One giant is shared by the whole server. He rises 30 minutes after server start or his last defeat and stays until beaten. After the first two minutes, two different players can wake him early. Both stand within six metres of the centre and tap **Offer flame** within 20 seconds. Stay there until the second flame. No items are spent.

Tap Cacus or the attack bar to approach and strike. Bring food. He starts at 180 HP plus 95 for each extra living player within 16 m at engagement, counting up to eight players. **Red is unsafe**, including the unfilled part. Gold fills as the strike approaches. Tap clear ground or use WASD, then attack again. The server checks your position at impact, so move early.

- **I** · Sidestep Furnace breath (2.4 s), get inside the hollow of Cinder crown or beyond its rim (2.5 s), and leave the five-metre Hammer fall circle (2.3 s).
- **II** · At 60% HP, Split earth adds a four-metre-wide lane (1.9 s).
- **III** · At 25%, Vulcan’s brand marks one player’s ground (1.8 s). Move away. Recovery between attacks falls from 2 s to 1.3 s to 0.7 s.

Stay connected through the kill. Anyone who dealt damage gets 12 denarii and an independent roll for Cacus’s mantle (10%, +4 HP and +2 defence) or Vulcan’s fang (2.5%, +12 accuracy, +6 hit, 2 m reach, 3 ticks, 4% block). Rewards go straight to Inventory with normal bank overflow. No last-hit advantage.

For a local recording run `npm run boss` with Bun, Chrome and Playwright WebKit installed. Set MP_SERVER to the matching mp.ts path if it is outside ~/little-stalling-server-boss/server/rome-mp. The harness uses loopback port 5594, MP_BOSS_NOW=1 (instant first spawn, 120 HP) and OUT for the capture folder. Never set that flag on the public service.
