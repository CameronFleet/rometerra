# Via Sacra

Rome, January 49 BC. Pompey has left the city. A clerk has a list of hungry families, a baker has an empty sack, and the man who made the seal on it would very much like some lunch.

![Lucius at the Forum fountain](screenshots/01-forum.png)

## Play

Start the local server from this folder.

```sh
npm start
```

Open [Via Sacra on this Mac](http://127.0.0.1:4173/) in Chrome with graphics acceleration enabled. Leave the terminal running while you play. Stop it with Control-C. All game resources are served locally. No sign-in or internet connection is needed once the dependencies are installed.

This workspace already has the packages. For a clean checkout with Node 22 or newer and npm, the first-run command is `npm ci && npm start`. Use the server URL above because the game loads modules and local fonts over HTTP.

## First steps

1. Select the gold diamond over Flavia. Accept her request, then open the journal and choose **Visit Livia**.
2. Look for ingredients in the journal. Selecting a source walks Lucius there. Try the fountain, wheat field and oven. Bake two loaves to save a return trip.
3. Explore the river and Subura. Titus buys goods and sells permanent upgrades. The notice board outside the temple offers work throughout the story and after the ending.

| Action | Mouse or touch | Keyboard |
| --- | --- | --- |
| Travel or interact | Click or tap the ground, a person, a station or a map label | |
| Orbit and zoom | Drag, scroll, pinch or use the corner buttons | Q / E to turn, R to reset |
| Repeat the last gathering or crafting action | Select the repeat button when available | Space |
| Manage items and skills | Satchel or medal | I / S |
| Track a quest or plan travel | Journal, quest tracker or map | J / M |
| Toggle sound or start over | Settings | O |
| Dismiss a panel or interrupt work | Close the panel or select a new destination | Esc |

The four skills improve through use. Harvest reduces gathering time up to a speed limit. Cooking and Pottery unlock more recipes at levels two and three. Oratory increases sale prices. The character level combines experience from all four.

## Saves and scope

One automatic save lives in this browser profile at the address above. Changing the host, port or profile gives you a different save. Clearing site data or confirming **New game** erases progress. If browser storage is unavailable, play lasts only for that session. Keep one game tab open at a time.

This is a short single-player story with two endings, two optional errands and five rotating contracts. Its compact outdoor city, people and grain scandal are fictional. The geography and economy take liberties with history. Play focuses on civilian trades, exploration and conversation. There is no combat, multiplayer or cloud service.

## Development

- `npm test` runs the rules, save and route checks in Node.
- `npm run controls` tests world picking, camera movement and mobile touch input.
- `npm run playtest` plays the main story in headless Chrome and checks saves and the ending. Use `CAPTURE=1 npm run playtest` to regenerate the [screenshots](screenshots/), which include spoilers. Normal test captures go to the ignored `.playtest` folder.

Browser tests use Playwright with installed Google Chrome in temporary profiles on separate loopback ports. They do not use the player's save. Allow a few minutes for software rendering. Desktop Chrome is the primary target. A WebGL 2 browser is required.

See [PLAN.md](PLAN.md) for research and design, and [CHANGELOG.md](CHANGELOG.md) for test coverage. The world, characters, illustrations, writing and sound cues were made for this game. The engine is Three.js (MIT). Cinzel and Lora are delivered via Fontsource (SIL Open Font License). Package versions are pinned in the lockfile.
