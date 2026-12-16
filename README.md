# Via Sacra · The Feud

January 49 BC. Word reaches Rome that Caesar has crossed the Rubicon. As Pompey and the consuls leave, two crews claiming the old colours of Clodius and Milo are collecting tolls in the streets. You are Lucius, a courier with a list of households to warn.

<img src="screenshots/phone-forum.png" width="245" alt="Lucius in the Forum"> <img src="screenshots/phone-street.png" width="245" alt="A street encounter"> <img src="screenshots/rome-theatre.png" width="245" alt="Pompey’s theatre">

## Play on iPhone

On this Mac, open Terminal and run the following command.

```sh
cd ~/rome-game && npm run phone
```

Connect both devices to the same trusted home Wi-Fi. Scan the terminal QR code with the iPhone camera and open it in Safari in portrait. Keep the Mac awake and the terminal open. Stop with Control-C. The command serves the game to devices on the private network while it runs. It needs no internet connection after installation. No account, cloud save or public host is involved.

The QR uses the Mac’s local name when possible. If your network cannot resolve it, type the numeric address printed above the code into Safari. Guest networks may isolate devices. Use the **same address and browser** each time. Before changing addresses, use **Settings → Backup to file**.

For this Mac alone, run `npm start` in the project folder and visit [the local game](http://127.0.0.1:4173/). This folder already contains the packages. A clean checkout requires Node 22+ and `npm ci` once.

## Your first run

1. Tap **Go** to meet Flavia. Choose **Enter street**. The other conversation starts a separate investigation into Rome’s grain supply.
2. Tap a bright adjacent tile to walk or brawl. Red C counters belong to the Clodian crew, blue M to Milo’s followers. The numbers show remaining health. They also fight each other. Collect the seals and reach the green arrow.
3. **Brace** counters adjacent attackers and builds focus. **Rally** spends three focus to hit nearby enemies. **Pay** dismisses the nearest rival. **Heal** consumes spare food or medicine. Defeat costs up to ten denarii. You keep your skills and supplies.
4. On wax tablets, turn pieces until every line joins the central seal. Begin at the edges. **Align piece** solves one fragment. Scribing levels grant free hints.
5. **Go** follows the next requirement, including training for a locked recipe. You can also tap a person, workshop, crop or street directly. Tap the quest text to switch stories. In the map, browse **Places**, **People** or **Supplies** and tap a name or the corresponding button.
6. Visit Titus to sell goods or spend denarii. Panniers double gathering, sandals speed travel, and wraps and padding help in street encounters. Extra food and medicine are useful on the longer routes.

Drag to orbit, pinch to zoom, and tap the compass to reset. Close an encounter to pause it and press **Play** to resume. You can gather more supplies while paused. A confirmed withdrawal restarts the encounter. Desktop shortcuts are I, S, J, M and O for the five menus, Q/E for rotation, R for reset, Space for repeat work and Esc for close or stop.

## Progress and saves

The Feud follows 12 chapters with 96 stops, including 72 street encounters, 24 wax puzzles and 12 decisions. Choices bring allies and health or extra income, and influence the final account. The grain investigation has two endings. Two side errands and five rotating contracts stay available alongside the campaign.

Nine skills gain experience from use. Harvest speeds gathering. Cooking, Pottery, Weaving and Medicine each unlock recipes at levels two and three. Oratory raises sale prices. Brawling improves health and damage, Streetwise increases mission pay, and Scribing reduces hint costs.

The game saves on the device after actions and on hiding the tab. Use one tab at a time. Existing v1 saves migrate when opened at the same origin. If you were already playing, open the journal and choose The Feud. To transfer a save or protect against clearing Safari data, download the JSON backup to Files, then choose **Settings → Restore file** and confirm. Private browsing or restricted storage may prevent persistence. New game requires confirmation.

## History and scope

The journal includes **History**. The flight from Rome is real. The rival crews are fictional successors to the factions of 52 BC. Clodius was dead and Milo in exile by the time of the game. The street contracts, families, routes, choice of colours and grain conspiracy are invented. The map compresses hills and streets. Building shapes, scenery and prices are artistic interpretations. Street fights use a turn-based board within the 3D city.

See [PLAN.md](PLAN.md) for sources, [CHANGELOG.md](CHANGELOG.md) for measurements and [screenshots](screenshots/) for captures with spoilers. Art, writing and sound cues were created for this game. Three.js, Playwright, qrcode-terminal and Fontsource’s Cinzel and Lora packages are pinned in the lockfile.

## Verification commands

Run `npm run webkit` once after a clean install to download Playwright WebKit inside the project. Chromium checks use installed Google Chrome. Browser tests use isolated profiles and temporary local ports.

| Command | Checks |
| --- | --- |
| `npm test` | Rules, reachability, migration, battle and puzzle outcomes |
| `npm run mobile` | Normal-speed WebKit and Chromium portrait touch journeys |
| `npm run long` | Two full rules simulations and a full accelerated WebKit UI journey |
| `npm run backup` | WebKit save download, restart, import and resume |
| `npm run tour` | WebKit landmark views from prepared approach positions |
| `npm run controls` | Chrome world picking, camera and touch controls |
| `npm run playtest` | Chrome grain story, equipment, reload and restart |
| `node tests/launch.js` | Phone launcher and QR with a simulated private address, bound only to loopback |

Prefix the mobile, tour, long or playtest command with `CAPTURE=1` to refresh its screenshots. Normal runs write to the ignored `.playtest` folder.
