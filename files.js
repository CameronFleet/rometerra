import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { flights } from './src/audio/flyovers.js'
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
  json: 'application/json',
  svg: 'image/svg+xml',
}
export const publicFiles = new Set(
  'index.html boom.js movement.js multiplayer.js presence.js multiplayer.css desktop.js desktop.css flyovers.js tutorial.js roads.js testing.js stories.js facts.js conversation.js jobs.js impact.js preview.js seal.png cinzel.woff2 Cinzel-LICENSE.txt app.webmanifest style.css phone.css games.js thermae.js campus.js castra.js architecture.js monuments.js main.js civic.js audio.js kit.js field.js brawl.js baths.js street-view.js icons.js game.js streets.js chronicle.js campaign.js view.js camera.js animation.js art.js world.js satchel.js item-tip.js geography.js landscape.js east.js west.js north.js south.js map.js node_modules/three/build/three.module.js node_modules/three/build/three.core.js minigames.js minigames-ui.js minigames.css slice-games.js slice-games-ui.js legion.js legion-view.js boss.js boss-data.js foes.js viae.js paving.js traffic.js traffic-view.js viacard.js roads.css lemures-data.js lemures-view.js xp.js gates.js save-v3.js calendar.js registry.js quests.js quests/index.js quests-view.js quests.css vows.js city-mood.js crowd-pool.js gear.js training.js quests/text-slice.js quests/ink-and-wax.js ink-view.js quest-places.js'.split(
    ' ',
  ),
)

for (const k of narration) publicFiles.add(k)
// The score: its code, and whatever lies in music/ (a new batch is only new files there).
for (const k of ['music.js', 'music-view.js', 'music-place.js', 'music.css', ...readdirSync(new URL('music/', import.meta.url)).filter((f) => /\.mp3$/.test(f)).sort().map((f) => 'music/' + f)]) publicFiles.add(k)
for (const f of ['folk.js', 'folk-bench.js', 'folk-kit.js', 'folk-street.js', 'folk-crowd.js', 'folk-cast.js', 'folk-roles.js', 'folk-lucius.js']) publicFiles.add(f) // people with a look of their own
publicFiles.add('quarters.js') // what each part of the bigger city is called
publicFiles.add('city-turn.js') // the part of the bigger city that its plan has turned
publicFiles.add('marks.js') // what stands at the plan's marks
// M1 W6b: The Hearth quests (and the slice text they read).
for (const k of ['hearth-view.js', 'quests/hearth.js', 'quests/text-slice.js']) publicFiles.add(k)
// M1 fix round (F4): speaker roles, the purse label, dusk and night looks.
for (const k of ['presentation.js', 'lighting.js', 'look.js']) publicFiles.add(k)
// M2-W4: crafting ladders, Metalwork and the workshop/outfitter views.
for (const k of ['ladders.js', 'workshop-view.js']) publicFiles.add(k)
// M2 (W3): Athletics and Pietas (stamina, courses, shortcuts, crossroads shrines, the skills stage).
for (const k of ['tuning.js', 'stamina.js', 'courses.js', 'shortcuts.js', 'pietas.js', 'skills-view.js', 'quests/text-ink2.js']) publicFiles.add(k)
// M2-W5: the Ink and Wax 1.4–1.8 set-piece mini-games and their canvas UI.
for (const k of ['ink2-games.js', 'ink2-games-ui.js', 'ink2-jobs.js', 'quests/text-ink2.js']) publicFiles.add(k)
// Easter egg: Bernese mountain dogs (roaming and milk carts).
for (const k of ['berners.js', 'berner-model.js']) publicFiles.add(k)
// M2-W12: the Muster Line's legionaries, officers and drill kit.
publicFiles.add('legion-models.js')
// M3 trim: the city's meshes with shared corners.
publicFiles.add('dense.js')
publicFiles.add('senate.js')
// The bigger city's map (map 2): its words, where the names go, the painted city, and the view.
for (const k of ['atlas-text.js', 'atlas-names.js', 'atlas-paint.js', 'atlas-view.js']) publicFiles.add(k)
// M2 W6: the Aerarium vaults and The Doors of Saturn (and the M2 text they read).
for (const k of ['aerarium.js', 'aerarium-view.js', 'doors-games.js', 'doors-games-ui.js', 'quests/text-ink2.js', 'arrival-film.js', 'arrival-film-view.js', 'horse-model.js']) publicFiles.add(k)
for (const k of ['switch', 'old', 'runtime', 'ring', 'follow', 'street', 'opening', 'line', 'engine', 'store', 'ctx', 'count', 'saturn/rules', 'saturn/props', 'saturn/count', 'sparrow', 'saturn/fights/sparrow', 'saturn/fights/paving']) publicFiles.add('stories/' + k + '.js')
// The arrival film's voiceover (Gemini TTS, Charon, recorded 19 Dec 2026 from text-ink2 arrival.film).
for (const id of ['news', 'exodus', 'march', 'caesar', 'treasury']) publicFiles.add('assets/narration/arrival-' + id + '.mp3')
// M2 (W7): the series wiring (quest fights, cutscenes, the M2 places and jobs, The Muster Line record).
for (const k of ['ink2-view.js', 'quest-fights.js', 'cutscene.js', 'cutscene-set.js', 'quest-cast.js', 'quests/road.js']) publicFiles.add(k)
for (const k of ['arena.js', 'arena-view.js', 'fight-marks.js', 'roadends.js', 'junctions.js']) publicFiles.add(k) // quest arena (20 Dec)
for (const k of ['berners.js', 'berner-model.js', 'otto.js', 'otto-view.js', 'otto-model.js']) publicFiles.add(k)
// Questlog round: the quest list/log (quest-status.js) and the ?dev=1 testing tools (dev-tools.js).
for (const k of ['quest-status.js', 'dev-tools.js', 'quest-skip.js', 'journal.js', 'journal.css', 'errands.js', 'errands-view.js']) publicFiles.add(k)
// One big notice at a time (clarity round, 21 Dec 2026).
publicFiles.add('notices.js')
for (const k of ['done-view.js', 'done.css']) publicFiles.add(k) // the end of a quest (24 Dec)
// Mini-game guidance: first-time cards, ghost hand and hints (guide.js, guide-ui.js).
for (const k of ['guide.js', 'guide-ui.js']) publicFiles.add(k)
// M2-W11: the streets' lines and the houses' turns, and the open ground they keep clear.
for (const k of ['streetplan.js', 'clearings.js']) publicFiles.add(k)
// M3: the vertex diet, regions outside the walls and Ostia.
for (const k of ['pack.js', 'regions.js', 'stow.js', 'ostia.js', 'ostia-view.js', 'ostia-pick.js', 'ostia-town.json', 'ostia-mesh.js', 'ostia-ground.js', 'ostia-crowd.js', 'ostia-signs.js', 'barge.js', 'barge-view.js', 'abroad.js', 'region-map.js', 'quests/text-ostia.js']) publicFiles.add(k)
for (const k of ['pack.js', 'drape.js', 'ground.js', 'compita.js', 'yards.js', 'savespot.js']) publicFiles.add(k) // graphics round
// 22 Dec: the three landmark buildings: where they stand, how they are drawn, and their models.
for (const k of ['landmarks.js', 'landmark-view.js', 'landmark-far.js', 'landmark-near-portunus.js', 'landmark-near-round.js', 'landmark-near-tabularium.js']) publicFiles.add(k)
// The size of the city, and which map a save was made on.
for (const k of ['extent.js', 'mapsave.js', 'map-1.js', 'places-2.js']) publicFiles.add(k)
publicFiles.add('one-tab.js') // the same journey open in two tabs
// Served by the local dev server only, never built or deployed.
export const devFiles = new Set(['mg-dev.html', 'mg-dev.js'])
export const songs = 'export default ' + JSON.stringify(JSON.parse(readFileSync(new URL('music/music.json', import.meta.url), 'utf8'))) // music-list.js: written by server.js and build.js
export const manifest = 'window.narrationFiles=' + JSON.stringify(narration)
// 22 Dec: the houses with shops (houses.js): which stands where, the batch that draws them, the models near and far.
for (const k of ['houses.js', 'houses-view.js', 'room-kit.js', 'room-goods.js', 'houses-far.js', 'houses-near.js', 'house-kit.js', 'plants.js', 'big-trees.js', 'sprouts.js', 'city-houses.js', 'city-houses-near.js', 'town-mesh.js', 'town-batch.js', 'squares.js', 'laying.js', 'city-plan.js', 'plan-code.js', 'stairs.js', 'land.js', 'retaining.js', 'hill-view.js', 'hill-kit.js', 'level-base.js', 'hills-far.js', 'hills-near.js', 'city-data.js']) publicFiles.add(k)
publicFiles.add('ludus.js') // the Ludus Magnus: its measures and its switch
// The kits: whole groups of buildings from a few baked pieces (kit-view.js).
for (const k of ['kit-baths.js', 'kit-baths-far.js', 'kit-baths-near.js']) publicFiles.add(k)
for (const k of ['kit-arenas.js', 'kit-arenas-far.js', 'kit-arenas-near.js']) publicFiles.add(k)
for (const k of ['kit-bigbaths.js', 'kit-bigbaths-far.js', 'kit-bigbaths-near.js']) publicFiles.add(k)
for (const k of ['kit-tombs.js', 'kit-tombs-far.js', 'kit-tombs-near.js']) publicFiles.add(k)
for (const k of ['kit-arches.js', 'kit-arches-far.js', 'kit-arches-near.js']) publicFiles.add(k)
for (const k of ['kit-theatres.js', 'kit-theatres-far.js', 'kit-theatres-near.js']) publicFiles.add(k)
for (const k of ['kit-oneoffs.js', 'kit-oneoffs-far.js', 'kit-oneoffs-near.js']) publicFiles.add(k)
for (const k of ['kit-view.js', ...['gates', 'wall', 'temples', 'farms', 'fountains', 'bridges'].flatMap((q) => ['kit-' + q + '.js', 'kit-' + q + '-far.js', 'kit-' + q + '-near.js'])]) publicFiles.add(k)
for (const k of ['bout.js', 'bout-net.js', 'bout-net-view.js', 'gladiator-poses.js', 'bout-specials.js', 'bout-types.js', 'bout-types-view.js', 'bout-odds.js', 'gladiator-kit.js', 'bout-record.js', 'bout-view.js', 'sand-sound.js', 'quests/sand.js', 'quests/text-sand.js']) publicFiles.add(k) // games: bouts in the Colosseum
for (const q of ['', '-far', '-near']) publicFiles.add('kit-porticoes' + q + '.js')
for (const q of ['', '-far', '-near']) publicFiles.add('kit-street' + q + '.js') // (stalls, statues, street fountains, shrines, workplaces)
publicFiles.add('detail.js') // the sliders for how far and how finely the city is drawn
for (const k of ['way-home.js', 'home-gate.js', 'home-gate-view.js', 'home-gate-mesh.js']) publicFiles.add(k) // a way home for somebody who came from elsewhere
publicFiles.add('whole.js') // 22 Dec: one build's files only

// Streaming spike (?stream=1).
for (const k of ['three-core.js', 'yards-draw.js', 'yards-models.js', 'stream-plan.js', 'stream-make.js', 'stream-worker.js', 'stream-baked.js', 'stream-early.js', 'stream-steps.js', 'stream.js']) publicFiles.add(k)
// The great buildings of the bigger city: what they are, how they are drawn, their distant versions and their full pieces.
for (const k of ['great.js', 'crowd-mood.js', 'great-view.js', 'great-far.js', 'tools/street/plan/pantheon.js', 'tools/street/plan/colosseum.js', 'tools/street/kit/crowd.js', ...['outside', 'inside', 'awning', 'shut', 'crowd'].map((q) => 'great-colosseum-' + q + '.js'), ...['outside', 'within', 'shut', 'sunlight', 'shaft'].map((q) => 'great-pantheon-' + q + '.js')]) publicFiles.add(k)
for (const k of ['tools/street/plan/augustus.js', ...['temple', 'court', 'cliff', 'wall-caesar', 'wall-trajan', 'wall-nerva', 'halls', 'colossus', 'cella', 'shut'].map((q) => 'great-forumaugustus-' + q + '.js')]) publicFiles.add(k)
for (const k of ['tools/street/plan/nerva.js', ...['colonnade', 'temple', 'ends', 'wall-peace', 'halls', 'cella', 'shut'].map((q) => 'great-nerva-' + q + '.js')]) publicFiles.add(k)
for (const k of ['tools/street/plan/caesar.js', ...['temple', 'court', 'side', 'wall-trajan', 'halls', 'cella', 'shut'].map((q) => 'great-caesarforum-' + q + '.js')]) publicFiles.add(k)
for (const k of ['tools/street/plan/trajan.js', ...['square', 'walks', 'front', 'edge', 'courts', 'vestibule', 'shut'].map((q) => 'great-forumtrajan-' + q + '.js')]) publicFiles.add(k)
for (const k of ['tools/street/plan/peace.js', ...['garden', 'walks', 'front', 'hall', 'plan', 'shut'].map((q) => 'great-peace-' + q + '.js')]) publicFiles.add(k)
for (const k of ['tools/street/plan/curia.js', ...['body', 'front', 'roof', 'lictors', 'shut', 'hall', 'hallfront', 'ceiling', 'sunlight', 'shafts', 'crowd'].map((q) => 'great-curia-' + q + '.js')]) publicFiles.add(k)
for (const k of ['tools/street/plan/aemilia.js', ...['front', 'shops', 'terrace', 'body', 'roof', 'scaffold', 'stair-shut', 'shut', 'hall', 'galleries', 'works', 'sunlight', 'shafts'].map((q) => 'great-aemilia-' + q + '.js')]) publicFiles.add(k)
for (const k of ['tools/street/plan/titus.js', ...['outside', 'panels'].map((q) => 'great-arch-titus-' + q + '.js')]) publicFiles.add(k)
for (const k of ['tools/street/plan/saturn.js', ...['podium', 'temple', 'roof', 'tablets', 'things', 'people', 'shut', 'cella'].map((q) => 'great-saturn-' + q + '.js')]) publicFiles.add(k)
for (const k of ['vault', 'vaulting', 'fittings', 'treasure', 'leaf']) publicFiles.add('great-aerarium-' + k + '.js') // the treasury's vaults (aerarium-view.js)
for (const k of ['tools/street/plan/julia.js', ...['steps', 'front', 'upper', 'roof', 'shops', 'scaffold', 'shut', 'hall', 'galleries', 'courts', 'sunlight', 'shafts', 'crowd'].map((q) => 'great-works-' + q + '.js')]) publicFiles.add(k)
for (const k of ['tools/street/plan/juturna.js', ...['basin', 'twins', 'shrine', 'people'].map((q) => 'great-juturna-' + q + '.js')]) publicFiles.add(k)
for (const k of ['tools/street/plan/divi.js', ...['podium', 'temple', 'roof', 'people'].map((q) => 'great-divi-' + q + '.js')]) publicFiles.add(k)
for (const k of ['tools/street/plan/moneta.js', ...['temple', 'yard'].map((q) => 'great-moneta-' + q + '.js')]) publicFiles.add(k)
for (const k of ['tools/street/plan/consentes.js', ...['house', 'columns', 'gods', 'court'].map((q) => 'great-consentes-' + q + '.js')]) publicFiles.add(k)
for (const k of ['tools/street/plan/castor.js', ...['podium', 'temple', 'roof', 'riders', 'vaults', 'people', 'cella'].map((q) => 'great-castor-' + q + '.js')]) publicFiles.add(k)
for (const k of ['great-seen.js', 'great-vesta-shrine.js', 'tools/street/plan/vesta.js', ...['atrium', 'regia', 'publica'].flatMap((q) => ['tools/street/plan/' + q + '.js', 'great-' + q + '-house.js'])]) publicFiles.add(k)
for (const k of ['tools/street/plan/mark4.js', ...['arch', 'statues', 'beside'].map((q) => 'great-mark4-' + q + '.js')]) publicFiles.add(k)
for (const k of ['tools/street/plan/gates.js', 'tools/street/plan/mark138.js', 'tools/street/plan/mark129.js', ...['mark138-gate', 'mark138-spring', 'mark138-portico', 'mark138-people', 'mark129-gate', 'mark129-water', 'mark129-people'].map((q) => 'great-' + q + '.js')]) publicFiles.add(k)
for (const k of ['tools/street/plan/villa.js', ...['house', 'garden', 'people'].map((q) => 'great-villa-' + q + '.js')]) publicFiles.add(k)
for (const k of ['tools/street/plan/mark3.js', ...['arch', 'bronzes'].map((q) => 'great-mark3-' + q + '.js')]) publicFiles.add(k)
for (const k of ['tools/street/plan/mark1.js', ...['podium', 'temple', 'roof', 'things'].map((q) => 'great-mark1-' + q + '.js')]) publicFiles.add(k)
for (const k of ['tools/street/plan/mark2.js', ...['round', 'front', 'halls', 'things'].map((q) => 'great-mark2-' + q + '.js')]) publicFiles.add(k)
for (const k of ['tools/street/plan/concord.js', ...['podium', 'temple', 'roof', 'crowning', 'guards', 'people', 'cella'].map((q) => 'great-concord-' + q + '.js')]) publicFiles.add(k)
for (const k of ['tools/street/plan/vespasian.js', ...['podium', 'temple', 'frieze', 'roof', 'people', 'cella'].map((q) => 'great-vespasian-' + q + '.js')]) publicFiles.add(k)
for (const k of ['tools/street/plan/lapisniger.js', 'great-lapisniger-stone.js', 'tools/street/plan/mensae.js', 'great-mensae-tables.js']) publicFiles.add(k)
for (const k of ['tools/street/plan/rostra.js', ...['platform', 'bronzes', 'things'].map((q) => 'great-rostra-' + q + '.js')]) publicFiles.add(k)
for (const k of ['tools/street/plan/severus.js', ...['outside', 'reliefs'].map((q) => 'great-arch-severus-' + q + '.js')]) publicFiles.add(k)
for (const k of ['tools/street/plan/jupiter.js', ...['temple', 'terrace', 'wallFront', 'wallRight', 'wallBack', 'wallLeft', 'rooms', 'shut'].map((q) => 'great-capitol-' + q + '.js')]) publicFiles.add(k)
publicFiles.add('great-houses.js')
for (const k of ['tools/street/plan/cicero.js', ...['house', 'court', 'terrace', 'hall', 'study', 'dining', 'service', 'shut'].map((q) => 'great-house-cicero-' + q + '.js')]) publicFiles.add(k)
for (const k of ['tools/street/plan/clodia.js', ...['house', 'garden', 'hall', 'plants', 'quiet', 'dining', 'kitchen', 'guests', 'shut'].map((q) => 'great-house-clodia-' + q + '.js')]) publicFiles.add(k)
for (const k of ['tools/street/plan/scaurus.js', ...['house', 'garden', 'hall', 'left', 'right', 'shut'].map((q) => 'great-house-scaurus-' + q + '.js')]) publicFiles.add(k)
for (const k of ['tools/street/plan/catulus.js', ...['house', 'garden', 'courts', 'hall', 'chamber', 'dining', 'kitchen', 'poets', 'shut'].map((q) => 'great-house-catulus-' + q + '.js')]) publicFiles.add(k)
for (const k of ['tools/street/plan/circus.js', ...[...['stand', 'under', 'shut'].flatMap((k) => ['west', 'midwest', 'middle', 'mideast', 'bend'].map((s) => k + '-' + s)), 'gates', 'barrier-west', 'barrier-east', 'sand', 'shut-gates', 'crowd'].map((q) => 'great-circus-' + q + '.js')]) publicFiles.add(k)
for (const k of ['tools/street/plan/hortensius.js', ...['house', 'garden', 'shut', 'hall', 'court'].map((q) => 'great-house-hortensius-' + q + '.js')]) publicFiles.add(k)
for (const k of ['tools/street/plan/quintus.js', ...['house', 'shut', 'hall', 'mended', 'sunlight', 'shafts'].map((q) => 'great-house-quintus-' + q + '.js')]) publicFiles.add(k)
for (const k of ['tools/street/plan/caelius.js', ...['house', 'shut', 'hall', 'party'].map((q) => 'great-house-caelius-' + q + '.js')]) publicFiles.add(k)
for (const k of ['tools/street/plan/griffins.js', ...['house', 'court', 'hall', 'kitchen', 'ways', 'griffins', 'columns', 'yellow', 'cubes', 'shut'].map((q) => 'great-house-griffins-' + q + '.js')]) publicFiles.add(k)
for (const k of ['tools/street/plan/pompey.js', ...['theatre', 'portico', 'seats', 'garden', 'curia', 'crowd', 'shut', 'shutCuria'].map((q) => 'great-theatre-' + q + '.js')]) publicFiles.add(k)
for (const k of ['tools/street/plan/ulpia.js', ...['shell', 'porches', 'column', 'court', 'hall', 'ends', 'library-greek', 'library-latin', 'shut', 'sunlight', 'shafts'].map((q) => 'great-ulpia-' + q + '.js')]) publicFiles.add(k)
for (const k of ['tools/street/plan/constantine.js', ...['outside', 'panels'].map((q) => 'great-arch-constantine-' + q + '.js')]) publicFiles.add(k)
publicFiles.add('ready.js') // shaders made ready before they are wanted
publicFiles.add('first-look.js') // the first picture, in portions
publicFiles.add('corners.js') // 22 Dec: the bigger map's paving with shared corners
publicFiles.add('loose.js') // 24 Dec: its loose triangles, in pieces used again
publicFiles.add('thrift.js') // 22 Dec: what the city holds in memory, and for how long
publicFiles.add('stats-panel.js') // ?stats=1: a readout for a test on a real phone; fetched only then
publicFiles.add('sunrise.js') // sunrise over Rome while it loads; build.js puts its pictures into it (assets/loading/, made by tools/dawn/ on the branch loading)
for (const m of ['night', 'dawn']) for (const k of 'RAHEBCD') publicFiles.add(`assets/loading/wide/${m}-${k}.webp`) // the same pictures for a wide window
publicFiles.add('walls-written.js') // the hills' walls, the same way
publicFiles.add('written.js') // answers that never change, written down by build.js
publicFiles.add('ground-cells.js') // the bigger city's ground, written down by build.js
publicFiles.add('put-down.js') // lets the big arrays go when a world closes Rome
publicFiles.add('lean.js') // the smaller start after a page that died
publicFiles.add('turns.js') // the city built in steps, so that the title goes on moving
publicFiles.add('quest-pill.js') // the followed quest's line over the bottom bar
publicFiles.add('room-shot.js') // the lens in a story's talk under a roof
publicFiles.add('contract.js') // whether he chose the public contract
publicFiles.add('taps.js') // what a tap opens while he follows a story
publicFiles.add('packed.js') // (reads the large models as text)
publicFiles.add('great-cells.js') // the great buildings' closed cells, worked out beforehand
publicFiles.add('way.js') // where the arrow points
publicFiles.add('map-ladder.js') // the city map's filters
publicFiles.add('litters.js') // the bearers' two stands and the ride
publicFiles.add('walk-card.js') // the quest card on a walk to a place picked on the map
for (const k of ['great-baths.js', 'tools/street/plan/caracalla.js', ...['block', 'range', 'garden', 'back', 'pool', 'cold', 'yards', 'hot', 'library', 'shut', 'shutlib', 'sunlight', 'shafts'].map((q) => 'great-caracalla-' + q + '.js')]) publicFiles.add(k)
for (const k of ['great-constantine.js', 'tools/street/plan/basilicaconstantine.js', ...['outside', 'shut', 'nave', 'sunlight', 'shafts'].map((q) => 'great-basilicaconstantine-' + q + '.js')]) publicFiles.add(k)
for (const k of ['tools/street/plan/diocletian.js', ...['block', 'front', 'sides', 'back', 'garden', 'shut', 'pool', 'cold', 'round', 'sunlight', 'shafts'].map((q) => 'great-diocletian-' + q + '.js')]) publicFiles.add(k)
for (const k of ['great-marcellus.js', 'tools/street/plan/marcellus.js', ...['outer', 'house', 'seats', 'show'].map((q) => 'great-marcellus-' + q + '.js')]) publicFiles.add(k)
for (const k of ['great-market.js', 'tools/street/plan/holitorium.js', ...['janus', 'juno', 'spes'].flatMap((id) => ['tools/street/plan/' + id + '.js', ...['temple', 'roof', 'market'].map((q) => 'great-' + id + '-' + q + '.js')])]) publicFiles.add(k)
for (const k of ['great-cattle.js', ...['mark48', 'maxima', 'southmarket'].map((id) => 'tools/street/plan/' + id + '.js'), 'great-mark48-arch.js', 'great-maxima-altar.js', 'great-southmarket-market.js']) publicFiles.add(k)
for (const k of ['great-claudius.js', 'tools/street/plan/divusclaudius.js', 'great-divusclaudius-terrace.js', 'great-divusclaudius-temple.js', 'great-divusclaudius-garden.js']) publicFiles.add(k)
for (const k of ['great-mausoleum.js', 'tools/street/plan/hadrian.js', ...['tomb', 'fence', 'shut', 'rooms', 'ramp', 'urns', 'mass', 'sunlight', 'shafts'].map((q) => 'great-hadrian-' + q + '.js')]) publicFiles.add(k)
for (const k of ['great-roma.js', 'tools/street/plan/roma.js', ...['yard', 'walks', 'temple', 'roof', 'life'].map((q) => 'great-roma-' + q + '.js')]) publicFiles.add(k)
for (const k of ['great-octavia.js', 'tools/street/plan/octavia.js', ...['gate', 'portico', 'temples', 'court'].map((q) => 'great-octavia-' + q + '.js')]) publicFiles.add(k)
for (const k of ['great-apollo.js', 'tools/street/plan/apollo.js', ...['temple', 'roof', 'relief', 'people'].map((q) => 'great-apollo-' + q + '.js')]) publicFiles.add(k)
for (const k of ['great-titus.js', 'tools/street/plan/tituspool.js', ...['front', 'terrace', 'block'].map((q) => 'great-tituspool-' + q + '.js')]) publicFiles.add(k)
for (const k of ['gardens.js', 'garden-paths.js', 'garden-view.js', 'gardens-far.js', 'gardens-near.js', 'tools/street/plan/gardens.js', ...['lucullus', 'sallust', 'maecenas', 'hortipompey', 'agrippina', 'domitia', 'pallas', 'westvilla', 'westgardens'].map((q) => 'tools/street/plan/garden-' + q + '.js')]) publicFiles.add(k)
for (const k of ['small-gardens.js', ...['court', 'grove', 'walk', 'nook'].map((q) => 'tools/street/plan/garden-small-' + q + '.js')]) publicFiles.add(k)
// The chariot races in the Circus.
for (const k of ['circus-race.js', 'chariot-record.js', 'quests/races.js', 'chariot.js', 'chariot-bots.js', 'chariot-view.js', 'chariot-models.js', 'chariot-sound.js', 'chariot.css', 'quests/text-races.js', 'tools/street/plan/circus.js']) publicFiles.add(k)

// The people of the great baths, and what Lucius does there with them.
for (const k of ['routines.js', 'routines-view.js', 'routines-lot.js', 'living.js', 'seated.js', 'bathe.js', 'bath-record.js', 'trigon.js', 'trigon-view.js', 'wrestle.js', 'wrestle-view.js', 'bath-game.js', 'quests/text-bath.js']) publicFiles.add(k)
// What Lucius does himself in the ship-sheds, the counting hall, the Saepta and two theatres.
for (const k of ['lend-door.js', 'lend.js', 'quests/text-living.js', 'living-quay.js', 'lend-quay.js', 'quests/text-quay.js', 'living-shops.js', 'shop-yards.js', 'lend-shops.js', 'quests/text-shops.js', ...['forum', 'baths', 'walks', 'games', 'halls', 'fora', 'trade', 'homes'].flatMap((k) => ['living-' + k + '.js', 'lend-' + k + '.js', 'quests/text-' + k + '.js'])]) publicFiles.add(k)

// Only enabled story registrations ship. Doors uses the shared adapters above.
import { on } from './stories/switch.js'
import { storyFiles, wageFiles } from './tools/story-files.js'
export const oldStories = {}
if (Object.keys(on).some(id => on[id] || existsSync(new URL('stories/' + id + '/wages.js', import.meta.url)))) publicFiles.add('stories/parts/wages.js')
if (Object.values(on).some(Boolean)) {
  publicFiles.add('stories/parts/props.js')
  publicFiles.add('stories/parts/sight.js')
  publicFiles.add('stories/parts/close.js')
  publicFiles.add('stories/parts/touch.js')
  publicFiles.add('stories/parts/door.js')
  publicFiles.add('stories/parts/along.js')
  publicFiles.add('stories/parts/bout.js')
  publicFiles.add('stories/parts/paving.js')
  publicFiles.add('stories/parts/fight.js')
  const { registered } = await import('./stories/index.js')
  for (const file of storyFiles(registered, publicFiles)) publicFiles.add(file)
  for (const { id, replaces } of registered) oldStories[id] = replaces
}

// Retain replacement IDs and pure wage code when a slot is switched off.
for (const id of Object.keys(on)) {
  if (on[id]) continue
  const path = 'stories/' + id + '/wages.js'
  if (!existsSync(new URL(path, import.meta.url))) continue
  const { story } = await import('./stories/' + id + '/story.js')
  if (!story) continue
  if (story.id !== id || !story.files.includes(path)) throw Error('Undeclared wages: ' + path)
  oldStories[id] = story.replaces
  for (const file of wageFiles(path, publicFiles)) publicFiles.add(file)
}
