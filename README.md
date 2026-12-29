# Rometerra

[![Tests](https://github.com/CameronFleet/rometerra/actions/workflows/tests.yml/badge.svg?branch=main)](https://github.com/CameronFleet/rometerra/actions/workflows/tests.yml)

<p align="center">
  <a href="https://vibetropolis.com/?play&amp;at=-62,187,1.5708"><img src="docs/vibetropolis.svg" width="320" alt="Vibetropolis"></a><br>
  <strong><a href="https://vibetropolis.com/?play&amp;at=-62,187,1.5708">Play Rometerra in Vibetropolis →</a></strong><br>
  You’ll arrive facing the tower at 9 Main Thread St. Walk straight through the arch to enter Rome.
</p>

[Explore the 3D catalogue](https://cameronfleet.github.io/rometerra/) · [Play locally](#play-locally) · [Player guide](PLAYING.md) · [Contribute](CONTRIBUTING.md)

It’s January 49 BC. Caesar has crossed the Rubicon, and two rival gangs are collecting tolls in the streets of Rome. You’re Lucius, a courier with a list of households to warn. Take a detour and you might uncover a grain shortage, train in the arena or join a chariot race.

[![The Colosseum in Rometerra, with its striped awning and three tiers of arches](screenshots/catalogue-colosseum.jpg)](https://cameronfleet.github.io/rometerra/model.html#colosseum)

## A short tour of Rome

[Open the Colosseum](https://cameronfleet.github.io/rometerra/model.html#colosseum) and drag to turn it. Choose **Go inside** to step onto the sand, then **Notes** to read about the building. The [catalogue](https://cameronfleet.github.io/rometerra/) runs in your browser with no installation.

[![Lucius, Flavia, Titus, Nysa and Gaius in the character catalogue](screenshots/catalogue-people.jpg)](https://cameronfleet.github.io/rometerra/#people)

[Meet the neighbours](https://cameronfleet.github.io/rometerra/#people), from Flavia the copyist to Nysa the ferry keeper. You can also [watch the animations](https://cameronfleet.github.io/rometerra/#animations), [browse the quests](https://cameronfleet.github.io/rometerra/#quests) or [find a place](https://cameronfleet.github.io/rometerra/#places).

The catalogue is also [available on Tiro](https://tirothepa.com/scratch/rometerra/). Its files live on the [gh-pages branch](https://github.com/CameronFleet/rometerra/tree/gh-pages).

## Play locally

Rometerra is a browser RPG built with JavaScript and Three.js. Install Git and Node.js 22 or later with npm. From a terminal, run

```sh
git clone https://github.com/CameronFleet/rometerra.git
cd rometerra
npm ci
npm start
```

Open [localhost on port 4173](http://127.0.0.1:4173/). Choose **Begin**, then **Go** to find Flavia. Tap or click the ground to move, drag to turn the camera and select a person to talk. The single-player campaign runs locally. Shared encounters and chat require a separate multiplayer service.

To play on a phone, stop the server and run `npm run phone` on a trusted Wi-Fi network. Scan the QR code from a device on the same network. Your browser saves progress for each site address separately. Use **Settings → Backup to file** before switching devices or addresses.

<img src="screenshots/opening-title.png" width="30%" alt="Rome at the start of the campaign"> <img src="screenshots/phone-hit.png" width="30%" alt="A street encounter"> <img src="screenshots/phone-caldarium.png" width="30%" alt="The hot room of a Roman bathhouse">

## Build a static site

The production build streams buildings from precomputed files. Install Playwright WebKit once per checkout and generate those files before building. Run these commands in a POSIX shell.

```sh
npm run webkit
ROME_MAP=2 node tools/stream-bake.js
npm run build
```

Repeat the generation step when the city plan or building geometry changes. Serve the complete `dist/` directory over HTTP or HTTPS. Keep the versioned assets and license files together. See [how releases are packaged](docs/ONE-BUILD.md).

## Work on the game

| To change | Start here |
| --- | --- |
| Game modules and styles | [Feature folders](src/) and [stylesheets](styles/) |
| Game rules and progression | [game.js](src/game/game.js) and [progression notes](docs/PROGRESSION.md) |
| Stories and dialogue | [stories/](stories/) and [quest guide](docs/QUESTS.md) |
| Controls and rendering | [main/](main/), [view/](view/) and [art/](art/) |
| Streets and landmarks | [Street tools](tools/street/) and [landmark tools](tools/landmarks/) |

The [code map](docs/CODE-MAP.md) explains generated files and how to trace a line to its source. [Development notes](DEVELOPMENT.md) cover additional playtests.

## Tests

[GitHub Actions](https://github.com/CameronFleet/rometerra/actions/workflows/tests.yml) runs **Game tests** on every pull request and push to `main`. The badge above shows the latest result on `main`.

To run all checks locally, use Node.js 26 and a full Git checkout. Save compatibility tests load older releases from Git history. If you cloned with `--depth`, run `git fetch --unshallow` first.

```sh
npm ci
npm run webkit
ROME_MAP=2 node tools/stream-bake.js
npm test
```

CI splits the main suite across six Linux runners. A separate job checks the older map with `ROME_MAP=1`. The city job tests the production build using Chromium software rendering on Linux. Local generation defaults to WebKit. Once you have [generated the city](#build-a-static-site) locally, you can reuse it for `npm test` until the plan or geometry changes. Additional [browser playtests](DEVELOPMENT.md) are optional.

## Contributing

Bug reports, documentation fixes and pull requests are welcome. [Open an issue](https://github.com/CameronFleet/rometerra/issues) or follow the [contribution guide](CONTRIBUTING.md) to propose a change.

## License

Rometerra is available under the [MIT License](LICENSE). The bundled Cinzel font is distributed under the [SIL Open Font License 1.1](Cinzel-LICENSE.txt). Third-party dependencies retain their respective licenses.

## Publishing to Vibetropolis

[Deploy Rometerra to Vibetropolis](.github/workflows/deploy-vibetropolis.yml) follows pushes to main. Protect main and review changes to the workflow and publisher. The build job runs the tests, bakes the city and packages the game. A separate job uses GitHub OIDC to submit the build against the live version. Vibetropolis reapplies its saved integration, reviews the update and keeps the previous release live until approval.

One submission is allowed per rolling 24 hours. An hourly check picks up the latest main after a deferral. Run workflow manually to retry an interrupted upload. See the Actions summary and **My games** for a held review. A broken integration needs repair before another submission.

After the initial import and verification, connect CameronFleet/rometerra in **My games → Rometerra → GitHub Actions** and set the repository Actions variable `VIBETROPOLIS_ENABLED` to `true`. No publishing secret is needed. Clear the variable to pause new runs. Disconnect the repository to revoke access.
