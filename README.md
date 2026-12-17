# Via Sacra · The Feud

January 49 BC. Word reaches Rome that Caesar has crossed the Rubicon. As Pompey and the consuls leave, two crews claiming the old colours of Clodius and Milo are collecting tolls in the streets. You are Lucius, a courier with a list of households to warn.

<img src="screenshots/opening-title.png" width="245" alt="The city on 17 January"> <img src="screenshots/phone-hit.png" width="245" alt="A street encounter"> <img src="screenshots/phone-caldarium.png" width="245" alt="Inside the hot room">

## Play on iPhone

On this Mac, open Terminal and run the following command.

```sh
cd ~/rome-game && npm run phone
```

Connect both devices to the same trusted home Wi-Fi. Scan the terminal QR code with the iPhone camera and open it in Safari in portrait. Keep the Mac awake and the terminal open. Stop with Control-C. The command serves the game to devices on the private network while it runs. It needs no internet connection after installation. No account, cloud save or public host is involved.

The QR uses the Mac’s local name when possible. If your network cannot resolve it, type the numeric address printed above the code into Safari. Guest networks may isolate devices. Use the **same address and browser** each time. Before changing addresses, use **Settings → Backup to file**.

For this Mac alone, run `npm start` in the project folder and visit [the local game](http://127.0.0.1:4173/). This folder already contains the packages. A clean checkout requires Node 22+ and `npm ci` once.

## Static HTTPS build

Run `npm run build` in this folder. **The entire public site is in `dist/`.** Use the contents of that folder as the document root for rometerra.tirothepa.com. The build uses relative paths, so a subdirectory with a trailing slash also works. Keep `vendor/`, the manifest, icon, Cinzel font and licence intact. The game needs only a static HTTPS host serving index.html, JavaScript modules and CSS with their usual MIME types. There’s no server process, package installation or network service required at runtime. Opening index.html with a file URL won’t load modules reliably. The build is local and does not publish anything.

The HTTPS address will have separate storage. Use **Settings → Backup to file** on the old address and **Restore file** on the new one.

## Your first run

1. Tap **Begin**, then **Go** to meet Flavia. Follow the missing grain to Livia. **Go** now takes you to each missing ingredient, then to the oven, then to the handover. Check the counts in the quest strip. Gaius needs his own loaf.
2. For the civil war campaign, tap the quest title and choose **Track dispatches**. Follow **Go** to the messenger and choose **Fight**. Tap a rival or their name and Lucius runs into reach and fights automatically. Tap paving to break off. A nearby rival can still strike until you move clear. A red torch marks Clodius’s gang and an indigo shield marks Milo’s. Drive off both to secure the street.
3. Each tick lasts 600 ms. Lucius and the red crew strike every three ticks, the indigo crew every four. Each side rolls from zero up to one below its accuracy or defence rating. The attacker must beat the defender. A miss shows **0**. A hit rolls from one to the maximum, capped by remaining health, and earns one Brawling XP per damage dealt. Use spare food or medicine to recover. **Withdraw** pauses for confirmation. Leaving resets the fight. A defeat costs up to ten denarii.
4. **Tactics** is a second way through the same encounter. Tap adjacent tiles to move or fight. Brace counters and builds focus. Rally hits nearby rivals. Pay dismisses an opponent. Complete the objective and reach the green exit. Close to pause and tap Play to resume.
5. On wax tablets, turn pieces until every line joins the central seal. Begin at the edges. **Align piece** solves one fragment. Scribing levels grant free hints.
6. **Go** follows the next requirement, including training for a locked recipe. Tap a person, workshop, crop or street directly to explore. Use the journal to switch to the grain investigation. Visit Titus to sell goods or buy equipment. Panniers double gathering, sandals speed travel, and wraps and padding help in street encounters.
7. **Map → Places → Balneum** walks you through the doorway. Search the pegs. Tap the floor to walk or the action at the bottom to follow the evidence through the cold, warm and hot rooms. Decide what to do with the collector’s tally. **Map → Voices** introduces eleven neighbours, each with a story worth Oratory XP.

### Walking through Rome

Drag to orbit or change the camera height. Pinch inward for a rooftop view. **Menu** has a one-handed zoom slider and a camera reset. You can also change text size, reduce motion or adjust volume. Tap Begin or Continue to start the original synthesised score, street ambience and effects. Hold a person, supply, landmark or rival to examine it. Short taps show a pulse. Supported browsers can also vibrate. Touch actions work without vibration on iPhone.

Tap the rectangular minimap or **Map** to choose a layer. Tap a street or destination to walk there. On long trips **Skip ahead** takes you to the final stretch. **Stop** cancels a journey. The Curia, Basilica Aemilia, Pompey’s theatre and the baths share the same streets and camera. Walk through a striped shop entrance for bread, olives, fish or herbs. A single price button buys one item.

Tap the location at top left for Skills, the quest title for the Journal, the bag for Inventory and the menu for Settings. Desktop shortcuts are I, S, J, M and O for the five menus, Q/E for rotation, R for reset, Space for repeat work and Esc for close or stop.

### Quick actions and open doors

- **Eat** uses spare food or medicine to heal during a street fight. Before a fight it prepares up to 12 extra HP for your next real-time brawl. A stronger meal replaces the earlier bonus. Items needed for the current dispatch are reserved from eating and neighbourhood exchanges.
- **Equip** puts on the strongest available gloves and armour. **Run** and **Walk** show the current pace. Tap the sandal to change it.
- **Bag → Pin** gives one item its own button in the **Use** slot. Tap the slot for a recipe, a delivery or a meal. If you run out, it leads back to the source. With an empty bag and no pin, **Use** goes to a nearby gathering spot. Your pin and pace survive a reload.
- Walk into any of 65 open neighbourhood buildings. In addition to 28 shops, look for **CAUPONA** for stew, **INSVLA** to give a linen band for 12 Oratory XP, **DOMVS** to deliver a painted vase for 52 denarii and **AEDES** to offer an oil lamp. The temple’s laurel token gives one extra item on each of the next eight harvests. At starting prices, a loaf costs two asses and fish stew five. Sixteen asses make one denarius. The Tyrian mantle earns one more denarius on fine crafts sold to Titus. Bread and stew are everyday goods.

<img src="screenshots/phone-roofs-forum.png" width="245" alt="Forum and rooftops"> <img src="screenshots/phone-roofs-subura.png" width="245" alt="Subura from above"> <img src="screenshots/phone-temple.png" width="245" alt="An oil lamp offering">

### Street rivals and kit

Choose **Map → Rivals** or **Inventory → Find rivals**. A name and level appear over each opponent. At rooftop height, tap a coloured level marker to approach and start a brawl. A street tap ends a practice fight. Each hit earns two Brawling XP per damage point. Losing pushes Lucius back. These fights are separate from the 96 campaign stops.

| Turf | Crew | Levels | Local drops |
| --- | --- | --- | --- |
| Salt quay | Clodius’s dock runners | 1–2 | Dock gloves, felt vest |
| Subura | Milo’s collectors | 4–5 | Indigo bindings, hide jerkin |
| North road | Clodian veterans | 8–9 | Victor’s gloves, veteran’s coat |

Tap the purse on the ground to take its contents. The first win guarantees equipment. The first two purses also contain bread. After that, purses have a 60% chance of coins alone, 32% of coins and local kit, and 8% of coins and kit from the next tier, capped at the north road tier. Duplicates convert to five extra denarii. The opponent returns 30 seconds after collection.

In **Inventory**, compare ratings and tap **Equip**. The weapon slot holds boxing bindings or gloves. Armour improves defence. Both apply in real-time fights, including campaign brawls. Titus’s upgrades remain permanent.

## Progress and saves

The Feud follows 12 chapters with 96 stops, including 72 street encounters, 24 wax puzzles and 12 decisions. Choices bring allies and health or extra income, and influence the final account. The grain investigation has two endings. Two side errands and five rotating contracts stay available alongside the campaign.

Nine skills gain experience from use. Harvest speeds gathering. Cooking, Pottery, Weaving and Medicine each unlock recipes at levels two and three. Oratory raises sale prices. Brawling improves health and damage, Streetwise increases mission pay, and Scribing reduces hint costs.

Open **Journal → Courier posts** to see each chapter’s rewards. After every eight dispatches you can open another post if you meet the listed skill requirement and pay the fee (45 to 265 denarii). Pick up supplies or kit and use **Ride** to return to that district. All districts are open on foot from the start.

Watch for **Join** over small groups on the street. Help with a spilled load, an auction, a lost message, a disputed purse, a fire or a funeral. Tap the marks in the order given, then decide who should benefit. Every third completed event pays another 15 denarii.

<img src="screenshots/opening-water.png" width="245" alt="Gathering supplies"> <img src="screenshots/ward-join.png" width="245" alt="A chance encounter"> <img src="screenshots/ward-relay.png" width="245" alt="Courier post requirements">

**Continue** shows your objective, level and time played since this update. For a standalone window on iPhone, open the HTTPS site in Safari and choose Share → Add to Home Screen. Back up first in case the new window uses separate storage. The game requests persistent storage where available. Browsers can still remove local data. Backups are available from the return screen and Settings.

The game saves on the device after actions and on hiding the tab. Use one tab at a time. Existing v1 and v2 saves migrate when opened at the same origin. Reloading during a campaign street fight preserves health, XP and cooldowns. Tap a rival to re-engage. Free-roam encounters reset on departure or reload. Earned XP, kit, unclaimed purses and respawn times persist. To transfer a save or protect against clearing Safari data, download the JSON backup to Files, then choose **Settings → Restore file** and confirm. Private browsing or restricted storage may prevent persistence. New game requires confirmation.

## History and scope

The journal includes **History**. The flight from Rome is real. The rival crews are fictional successors to the factions of 52 BC. Clodius was dead and Milo in exile by the time of the game. The street contracts, families, routes, choice of colours and grain conspiracy are invented. The map compresses hills and streets. Building shapes, scenery and prices are artistic interpretations. Twelve of the 77 neighbourhood buildings, the hills and some monuments are exterior scenery. Pedestrians, carts and animals choose new routes and pauses as they go. Streets can be retraced and the six kinds of event recur. The bath is an imagined neighbourhood establishment inspired by Republican Pompeii, with exaggerated vaults for dramatic effect. The four-room investigation sets one route through it. Most historical figures are glimpsed through the neighbours’ reports.

See [PLAN.md](PLAN.md) for sources, [CHANGELOG.md](CHANGELOG.md) for measurements and [screenshots](screenshots/) for captures with spoilers. Art, writing and sound cues were created for this game. Cinzel Latin is bundled from @fontsource/cinzel under the [SIL Open Font License](Cinzel-LICENSE.txt). Three.js, Playwright and qrcode-terminal are pinned in the lockfile.

## Verification commands

Run `npm run webkit` once after a clean install to download Playwright WebKit inside the project. Chromium checks use installed Google Chrome. Browser tests use isolated profiles and temporary local ports.

| Command | Checks |
| --- | --- |
| `npm test` | Rules, reachability, migration, battle and puzzle outcomes |
| `npm run opening` | WebKit first visit, bread guidance, handover and Continue at 393 × 659 |
| `npm run wards` | WebKit audio signal and mute, settings, courier post, ride, random interaction and reload |
| `npm run mobile` | Normal-speed WebKit and Chromium portrait touch journeys |
| `npm run long` | Four full rules simulations across both combat styles and a full accelerated WebKit board journey |
| `npm run record` | Build, serve dist on loopback HTTPS with a temporary OpenSSL certificate, record three WebKit videos and measure frame intervals |
| `npm run backup` | WebKit save download, restart, import, street withdrawal and second bath ending |
| `npm run walk` | WebKit shop, bath entry, shortcut, gestures and rival districts |
| `npm run city` | WebKit pin and reload, meals, kit, pace, touch sizes, rooftop targeting and four interior exchanges |
| `npm run tour` | WebKit landmark views from prepared approach positions |
| `npm run controls` | Chrome world picking, camera and touch controls |
| `npm run playtest` | Chrome grain story, equipment, reload and restart |
| `node tests/launch.js` | Phone launcher and QR with a simulated private address, bound only to loopback |

Prefix the opening, wards, mobile, city, tour, walk, long, record or playtest command with `CAPTURE=1` to refresh its screenshots. The record command also refreshes the WebM files and timing data in [recordings](recordings/). Normal runs write to the ignored `.playtest` folder.
