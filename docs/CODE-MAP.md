# Code map

Game modules live in `src/`, grouped by feature. For example, look in `src/city/` for world layout, `src/buildings/` for building kits, `src/player/` for equipment and `src/arena/` for combat. Styles live in `styles/`.

Use normal relative imports between modules. Keep filenames unique across feature folders and add new public files to `files.js` by filename. The server and build use `tools/source.js` to serve these files at their original URLs. To locate a browser script in the checkout, run `node tools/source.js where game.js`.

**Three scripts are cut into parts.** `main.js`, `view.js` and `art.js` are put together from `main/`, `view/` and `art/` and are not in git. Change the parts. A part is a piece of one text, not a module: it shares every name with the others and cannot run alone.

- `node tools/source.js` puts them together again. `node build.js`, `node server.js` and `npm test` do it by themselves; before a single test (`node --test tests/x.test.js`) run it yourself, or the test stops and says so.
- An error at `main.js:2740`: `node tools/source.js where main 2740` says which part and line.
- A branch from before the split: apply its change to the whole `main.js`, then `node tools/source.js take main` puts it into the parts.

**`models/` is written by tools.** Never read or change it by hand; one file is a single line of up to 11 MB. Houses, kits, hills, gardens: `tools/street/bake.mjs`. Great buildings: `tools/landmarks/great.mjs` from `tools/street/models/`. The city's plan: `tools/new-city/convert.mjs`. The finished game has these files beside the others, under their plain names (`tools/source.js`).

| Job | Look in |
|---|---|
| Saves, two tabs, backup | `main/03-saves-and-tabs`, `main/02-journey-and-city`, `src/game/game.js`, `src/map/mapsave.js` |
| Start, title page, Begin | `main/23-begin`, `main/02-journey-and-city`, `src/graphics/sunrise.js` |
| The followed quest, the arrow | `main/07-followed-quest-and-arrow`, `src/quests/quest-pill.js`, `src/map/way.js` |
| A quest (story) | `stories/<name>/`, `stories/runtime.js`, `stories/street.js`; what its buttons do: `main/16-acts-quests-map-bag` |
| Older quests | `src/quests/quests.js`, `quests/`, `main/09-stages` |
| HUD, messages, levels | `main/08-hud-and-messages`, `main/04-levels-and-health` |
| Panels, dock, bag, equipment | `main/05-panels-and-dock`, `main/12-items`, `main/13-pages` |
| City map | `main/10-map-page`, `main/11-map-acts`, `src/map/map.js`, `src/map/atlas-view.js`; the corner map: `main/06-corner-map` |
| Talking to people | `main/14-talk`; the lens for it: `view/05-talk-lens`, `view/06-talk-faces`, `src/buildings/room-shot.js` |
| Walking somewhere, Ostia | `main/15-travel-and-arrival`, `src/map/roads.js` |
| Shops, crafting, fights begun by a button | `main/17-acts-shops-fights` |
| Controls | touch `main/18-taps`, keys `main/19-keys`, joystick `main/20-stick-and-look`; what a tap hits: `view/04-taps-and-stances` |
| Every frame | `main/21-loop`, then `view/08` to `view/11` |
| Settings | `main/22-settings`, `src/graphics/detail.js` |
| Camera in the street | `view/08-frame-lens-street`, `view/09-frame-lens-walls`, `src/graphics/boom.js` |
| Camera indoors | `view/07-lens-indoors` |
| What fades before the camera | `view/10-frame-see-through`, `view/02-moods-and-walls` |
| Lucius and others as they move | `view/11-frame-people`, `src/graphics/animation.js` |
| Rome and Ostia as two worlds | `view/12-worlds` |
| What other scripts may ask of the view | `view/13-what-others-call`, `view/14-blows-and-camera-hands` |
| How people look | `art/07-person-body`, `art/08-person-heads`, `art/09-person-gear`, `folk*.js` |
| Weapons, fighters, Cacus | `art/06-weapons-and-shields`, `art/21-fighters`, `art/22-cacus-and-altar` |
| Street crowd | `art/16-crowd`, `art/17-crowd-drawn`, `src/city/traffic.js` |
| Putting the city up | `art/14-city`, `art/15-city-more`, `view/01-start`, `src/streaming/turns.js` |
| Old buildings and things in the street | `art/03` to `art/05`, `art/11` to `art/13`, `art/18` to `art/20` |
| Great buildings | `src/landmarks/great.js`, `src/landmarks/great-view.js`, `tools/street/plan/` |
| Houses and kits | `src/buildings/houses.js`, `src/buildings/houses-view.js`, `src/buildings/kit-view.js`, `kit-*.js` |
| Streets, ground, yards | `src/terrain/paving.js`, `src/map/viae.js`, `src/map/geography.js`, `src/terrain/ground.js`, `src/buildings/yards.js` |
| Build | `build.js`, `files.js` (a new file must be named there), `tools/source.js` |
