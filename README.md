# Rometerra

A browser RPG set in a reimagined ancient Rome, built with JavaScript and Three.js.

It’s January 49 BC. Caesar has crossed the Rubicon and two rival gangs are collecting tolls in the streets. As Lucius, a courier, you have a list of households to warn. Take the long way through the city and you can investigate a grain shortage, train in the arena or join a chariot race.

[Explore the Rometerra catalogue](https://cameronfleet.github.io/rometerra/) · [Player guide](PLAYING.md) · [Code map](docs/CODE-MAP.md) · [Contributing](CONTRIBUTING.md) · [MIT license](LICENSE)

<img src="screenshots/opening-title.png" width="30%" alt="Rome at the start of the campaign"> <img src="screenshots/phone-hit.png" width="30%" alt="A street encounter"> <img src="screenshots/phone-caldarium.png" width="30%" alt="The hot room of a Roman bathhouse">

## Explore the city

[Browse the catalogue on GitHub Pages](https://cameronfleet.github.io/rometerra/) to inspect 3D models, meet the people of Rome and search animations, quests and places. Try searching for the Colosseum to see how it was built.

The catalogue is also available on [Tiro](https://tirothepa.com/scratch/rometerra/). GitHub Pages serves the static files from the [gh-pages branch](https://github.com/CameronFleet/rometerra/tree/gh-pages).

## Play locally

Install Git and Node.js 22 or later with npm. From a terminal, run

```sh
git clone https://github.com/CameronFleet/rometerra.git
cd rometerra
npm ci
npm start
```

Open [localhost on port 4173](http://127.0.0.1:4173/). Choose **Begin**, then **Go** to find Flavia. Tap or click the ground to move, drag to turn the camera and select a person to talk. The single-player campaign runs locally. Shared encounters and chat require a separate multiplayer service.

To play on a phone, stop the server and run `npm run phone` on a trusted Wi-Fi network. Scan the QR code from a device on the same network. Your browser saves progress for each site address separately. Use **Settings → Backup to file** before switching devices or addresses.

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
| Game rules and progression | [game.js](game.js) and [progression notes](docs/PROGRESSION.md) |
| Stories and dialogue | [stories/](stories/) and [quest guide](docs/QUESTS.md) |
| Controls and rendering | [main/](main/), [view/](view/) and [art/](art/) |
| Streets and landmarks | [Street tools](tools/street/) and [landmark tools](tools/landmarks/) |

Run `npm test` for the automated suite. The [code map](docs/CODE-MAP.md) explains generated files and how to trace a line to its source. [Development notes](DEVELOPMENT.md) cover additional playtests.

## Contributing

Bug reports, documentation fixes and pull requests are welcome. [Open an issue](https://github.com/CameronFleet/rometerra/issues) or follow the [contribution guide](CONTRIBUTING.md) to propose a change.

## License

Rometerra is available under the [MIT License](LICENSE). The bundled Cinzel font is distributed under the [SIL Open Font License 1.1](Cinzel-LICENSE.txt). Third-party dependencies retain their respective licenses.
