import { existsSync } from 'node:fs'
import { flights } from './flyovers.js'
export const narration = flights
  .flatMap((f) => [f.audio, f.audio.replace('.mp3', '.m4a')])
  .filter((k) => existsSync(new URL(k, import.meta.url)))
export const types = {
  mp3: 'audio/mpeg',
  m4a: 'audio/mp4',
  html: 'text/html',
  js: 'text/javascript',
  css: 'text/css',
  woff2: 'font/woff2',
  png: 'image/png',
  webmanifest: 'application/manifest+json',
  txt: 'text/plain',
  svg: 'image/svg+xml',
}
export const publicFiles = new Set(
  'index.html boom.js movement.js multiplayer.js presence.js multiplayer.css desktop.js desktop.css flyovers.js tutorial.js roads.js testing.js stories.js facts.js conversation.js jobs.js impact.js preview.js seal.png cinzel.woff2 Cinzel-LICENSE.txt app.webmanifest style.css phone.css games.js thermae.js campus.js castra.js architecture.js monuments.js main.js civic.js audio.js kit.js field.js brawl.js baths.js street-view.js icons.js game.js streets.js chronicle.js campaign.js view.js camera.js animation.js art.js world.js satchel.js geography.js landscape.js east.js west.js north.js south.js map.js node_modules/three/build/three.module.js node_modules/three/build/three.core.js minigames.js minigames-ui.js minigames.css slice-games.js slice-games-ui.js legion.js legion-view.js boss.js boss-data.js foes.js viae.js paving.js traffic.js traffic-view.js viacard.js roads.css lemures-data.js lemures-view.js xp.js gates.js save-v3.js calendar.js registry.js quests.js quests/index.js quests-view.js quests.css vows.js city-mood.js gear.js training.js quests/text-slice.js quests/ink-and-wax.js ink-view.js quest-places.js'.split(
    ' ',
  ),
)

for (const k of narration) publicFiles.add(k)
// M1 W6b: The Hearth quests (and the slice text they read).
for (const k of ['hearth-view.js', 'quests/hearth.js', 'quests/text-slice.js']) publicFiles.add(k)
// M1 fix round (F4): speaker roles, the purse label, dusk and night looks.
for (const k of ['presentation.js', 'lighting.js']) publicFiles.add(k)
// Easter egg: Bernese mountain dogs (roaming and milk carts).
for (const k of ['berners.js', 'berner-model.js', 'otto.js', 'otto-view.js', 'otto-model.js']) publicFiles.add(k)
// Questlog round: the quest list/log (quest-status.js) and the ?dev=1 testing tools (dev-tools.js).
for (const k of ['quest-status.js', 'dev-tools.js']) publicFiles.add(k)
// Mini-game guidance: first-time cards, ghost hand and hints (guide.js, guide-ui.js).
for (const k of ['guide.js', 'guide-ui.js']) publicFiles.add(k)
// Served by the local dev server only, never built or deployed.
export const devFiles = new Set(['mg-dev.html', 'mg-dev.js'])
export const manifest = 'window.narrationFiles=' + JSON.stringify(narration)
