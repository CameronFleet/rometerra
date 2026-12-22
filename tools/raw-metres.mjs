// Every place in the code that holds the city's own metres, sorted for the day the city grows (docs/RAW-METRES.md):
//   node tools/raw-metres.mjs > docs/RAW-METRES.md
// MULTIPLY: positions that go through extent.js (city, spots, settle, bank, SCALE), found by their use of it.
// LEAVE: sizes, offsets and models in their own metres, and numbers about old saves.
// DECIDE: works at any scale but may be wrong for the new city: a person has to say.
import { readFileSync, readdirSync } from 'node:fs'
const root = new URL('..', import.meta.url).pathname
const files = [...readdirSync(root), ...readdirSync(root + 'quests').map((f) => 'quests/' + f)].filter((f) => f.endsWith('.js') && !/^(landmark-(far|near)|ostia-town|map-1|extent|mapsave|build|server|files)/.test(f))
const WHY = {
  'aerarium.js': 'the treasury’s own metres', 'aerarium-view.js': 'the treasury’s own metres', 'arena.js': 'an arena’s own metres', 'arena-view.js': 'an arena’s own metres',
  'lemures-data.js': 'the pits’ own metres', 'lemures-view.js': 'the pits’ own metres', 'boss.js': 'offsets round Cacus', 'boss-data.js': 'offsets and sizes in the fight',
  'castra.js': 'a building in its own metres', 'campus.js': 'a building in its own metres', 'games.js': 'a building in its own metres', 'thermae.js': 'a building in its own metres',
  'architecture.js': 'a building in its own metres', 'east.js': 'a building in its own metres', 'west.js': 'a building in its own metres', 'north.js': 'a building in its own metres', 'south.js': 'a building in its own metres',
  'legion.js': 'the drill ground’s own metres', 'legion-view.js': 'the drill ground’s own metres', 'legion-models.js': 'a model', 'art.js': 'a model, or an offset from its building',
  'hearth-view.js': 'offsets from a quest place', 'ink-view.js': 'offsets from a quest place', 'ink2-view.js': 'offsets from a quest place', 'skills-view.js': 'offsets from a site', 'quest-places.js': 'offsets from a quest place',
  'baths.js': 'offsets in the Baths', 'game.js': 'the first city’s metres, for the oldest saves', 'savespot.js': 'map 1 cells, read only on map 1',
  'ostia.js': 'Ostia', 'ostia-ground.js': 'Ostia', 'ostia-view.js': 'Ostia', 'ostia-crowd.js': 'Ostia', 'ostia-signs.js': 'Ostia', 'region-map.js': 'Ostia', 'barge.js': 'Ostia, or an offset from the quay', 'barge-view.js': 'offsets on the barge', 'abroad.js': 'Ostia',
  'landmarks.js': 'the landmark’s own metres', 'landscape.js': 'an offset, or a size in the ground sheet', 'geography.js': 'plan units (at() turns them into metres), or an offset',
  'audio.js': 'sound', 'otto.js': 'seconds', 'main.js': 'the screen', 'cutscene-set.js': 'a film set', 'icons.js': 'a drawing', 'map.js': 'offsets on the map', 'pack.js': 'not a place', 'tuning.js': 'not a place', 'ladders.js': 'prices', 'quests.js': 'not a place', 'facts.js': 'not a place',
  'minigames.js': 'a game board', 'minigames-ui.js': 'a game board', 'slice-games.js': 'a game board', 'slice-games-ui.js': 'a game board', 'ink2-games.js': 'a game board', 'ink2-games-ui.js': 'a game board', 'doors-games.js': 'a game board', 'doors-games-ui.js': 'a game board',
  'monuments.js': 'plan units (at() turns them into metres)', 'viae.js': 'plan units, or an offset', 'world.js': 'plan units, a size, or the first city’s units times five',
  'streetplan.js': 'plate points (already scaled) or a width', 'clearings.js': 'a radius', 'yards.js': 'an offset',
}
const HELPER = /\b(city|metre|spots|settle|bank|stand|high)\(|\.map\((settle|stand|plain|metre)\)|\bSCALE\b|\bplain\(|bathOrigin/
const PAIR = /\[\s*-?\d{2,4}(\.\d+)?,\s*-?\d{1,4}(\.\d+)?(,|\s*\])|\bx: -?\d{2,4}|\bz: -?\d{2,4}|\b[xz] ?[<>]=? ?-?\d{2,4}|\.[xz] [-+] \d{2,4}|position\.set\(-?\d{2,}/
// [file, text on the line, what has to be settled]
const DECIDE = [
  ['courses.js', 'gates: [[-40, 13]', 'The Circus lap is 128 m out and 13 m across from the middle. The new Circus is 362.5 x 84.5 m: every gate is still inside it, but the lap no longer goes round its spina. Lay it again; best times in s.athletics.best are for today’s lap.'],
  ['courses.js', "start: { x: -230, z: -560 }", 'The Campus lap grows by a quarter, so today’s best times cannot be matched. Reset them, keep them apart, or bring the gates in. The swim line must be checked against the new bank.'],
  ['tuning.js', 'courses:', 'Par times for both laps.'],
  ['streetplan.js', 'const SPEC', 'Which stretch of each route is paved, as metres along it (multiplied). The new plan’s roads.json replaces this.'],
  ['geography.js', 'Math.round(w * 1.5), Math.round(d * 1.5), h]', 'The hills’ own width and depth are left as they are, so slopes are no gentler and gaps between hills wider. hills.json replaces them.'],
  ['geography.js', 'sheer = 0.6', 'How steep a step in the ground counts as a wall (0.6 m between points): look again at 30 m hills.'],
  ['world.js', 'i < 4200', 'Houses are sprinkled over spreads of 200 to 360 m round each centre (not multiplied): the 1.25 city is sparser between. plots.json replaces this.'],
  ['world.js', 'const aquilaLot', 'At 1.25 no house could be built on Aquila’s lot, and his household moved to the next domus, at -110, -164.'],
  ['world.js', "for (const s of [-1, 1])", 'The two houses of the Velabrum gap stand a stride apart, whatever the scale (an offset).'],
  ['world.js', "'aquila-saturn'", 'At 1.25 the cast member below the Temple of Saturn lands inside or against the plan’s bigger temple.'],
  ['shortcuts.js', 'for (const c of shortcuts)', 'The shortcuts’ ends move with the city, but not what they jump over: at 1.25 the Aventine stair saves 17 m instead of its promised walk.'],
  ['vows.js', 'export const teachers', 'Teachers stand near a temple: they are multiplied as places, so they end up a quarter further from its wall.'],
  ['quest-places.js', 'const frame', 'Props stand round quest places by offsets; next to a building that grew they can be inside it.'],
  ['arrival-film.js', 'export const EXODUS', 'Settled: the crowd, the rider and Caesar cover the same ground in the same seconds as today.'],
  ['arrival-film.js', 'export const GATE', 'Camera stands are multiplied, heights are not. Look at every shot.'],
  ['barge.js', 'const TOW', 'Tow-path distances along the river, in metres: the film covers less of the trip on a longer river.'],
  ['flyovers.js', 'x: city(x)', 'The centre moves; the flight’s radius does not. Look at every flight.'],
  ['view.js', 'sun.shadow.camera', 'The sun’s shadow covers 372 x 480 m about the Forum. At 1.25 the outer streets of the centre lose their shadows; a bigger box makes them coarser.'],
  ['art.js', 'export const sunless', 'Must match the shadow box in view.js.'],
  ['art.js', 'const LANES', 'Settled: as many people as today in all; the busy quarters keep one lane every 31 m and the rest thins out.'],
  ['landscape.js', 'const NX', 'The ground sheet keeps its 5 m squares, so it has 1.56 times the triangles.'],
  ['extent.js', 'up)', 'Heights keep a point every 1.5 m: 1.56 times as many. The plan’s hills.json has one every 3 m, which would need a quarter of the memory but softer terraces.'],
  ['tuning.js', 'run', 'His pace is not changed: every errand is a quarter longer on foot.'],
  ['traffic.js', 'export', 'Settled: what is simulated and drawn near Lucius is already capped (CAPS), whatever the size of the city.'],
  ['main.js', 'plain(p.x) > 52', 'The Forum’s sounds change at lines that move with the city.'],
  ['map.js', 'export const streetSpan', 'The map opens on 450 m across, whatever the scale.'],
  ['savespot.js', 'const FRESH', 'Cells of map 1 only. saveFile() (mapsave.js) skips it on map 2; it goes when no build older than 22 December can come back.'],
]
const mult = [],
  leave = [],
  decide = []
for (const f of files) {
  const text = readFileSync(root + f, 'utf8'),
    lines = text.split('\n'),
    scaled = /from '\.\.?\/extent\.js'|import \{[^}]*\bbathOrigin\b/.test(text)
  const taken = new Set()
  lines.forEach((l, i) => {
    if (l.length > 2000 || /^\s*(import|\/\/)/.test(l) || !scaled || !HELPER.test(l) || /\b(function|const) (settle|spots|bank)\b|=> bank\(\)/.test(l)) return
    // The end of a table: the whole table, from the line that opens it.
    if (/^\s*\]\s*\.map\((settle|stand)\)/.test(l) || (/^\]\.map/.test(l) && /city|settle/.test(l))) {
      let a = i
      while (a > 0 && !/= \[\s*$|^for \(const .*of \[\s*$/.test(lines[a])) a--
      for (let k = a; k <= i; k++) taken.add(k)
      mult.push([f, a + 1, i + 1, lines[a].trim()])
    } else if (!taken.has(i)) taken.add(i), mult.push([f, i + 1, i + 1, l.trim()])
  })
  // Tables turned a line or two below them.
  for (const [i, l] of lines.entries()) {
    if (l.length > 2000 || taken.has(i) || /^\s*(import|\/\/|\*)/.test(l) || !PAIR.test(l) || /\bsound\??\.?\(/.test(l)) continue
    leave.push([f, i + 1, l.trim(), WHY[f] || 'an offset or a size'])
  }
}
for (const [f, text, say] of DECIDE) {
  const at = readFileSync(root + f, 'utf8').split('\n').findIndex((l) => l.includes(text) && !l.startsWith('import'))
  if (at < 0) console.error('NOT FOUND', f, text)
  decide.push([f, at + 1, say])
}
// Tables that are multiplied by a loop beneath them, not on their own lines.
const LOOPED = [['world.js', 'core = {'], ['shortcuts.js', 'export const shortcuts'], ['streetplan.js', 'const SPEC'], ['streetplan.js', 'const LINES'], ['quests/ink-and-wax.js', 'const warningPlaces'], ['quests/ink-and-wax.js', 'const ink2Places'], ['quests/hearth.js', 'const hearthPlaces'], ['north.js', 'const lots'], ['courses.js', 'campus: {'], ['world.js', 'export const sites'], ['world.js', 'export const residents'], ['art.js', 'const lanes']]
for (const [f, text] of LOOPED) {
  const lines = readFileSync(root + f, 'utf8').split('\n'),
    a = lines.findIndex((l) => l.includes(text))
  if (a < 0) { console.error('NOT FOUND', f, text); continue }
  const pad = lines[a].match(/^\s*/)[0]
  let b = a + 1
  while (b < lines.length && !new RegExp('^' + pad + '[}\\]]').test(lines[b])) b++
  for (let i = leave.length - 1; i >= 0; i--) if (leave[i][0] === f && leave[i][1] > a && leave[i][1] <= b + 1) leave.splice(i, 1)
  if (!mult.some((m) => m[0] === f && m[1] <= a + 1 && m[2] >= b + 1)) mult.push([f, a + 1, b + 1, lines[a].trim()])
}
const by = (a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : a[1] - b[1])
mult.sort(by), leave.sort(by), decide.sort(by)
const code = (s) => '`' + s.slice(0, 110).replaceAll('`', "'").replaceAll('|', '\\|') + '`'
const span = (m) => m[0] + ':' + m[1] + (m[2] > m[1] ? '-' + m[2] : '')
const rows = mult.reduce((n, m) => n + m[2] - m[1] + 1, 0)
console.log(`# Raw metres of the city

Made by \`node tools/raw-metres.mjs\`; line numbers are of the commit it was run on. How the scale works: docs/BIGGER-ROME.md.

| Kind | Places |
|---|---|
| Multiply (done, through extent.js) | ${mult.length} (${rows} lines) |
| Needs a person's decision | ${decide.length} |
| Leave alone | ${leave.length} lines in ${new Set(leave.map((l) => l[0])).size} files |

Found by a search for pairs of numbers of two digits or more in the shape of a position, and by the 1.25 trial. A place
written as one bare number in the middle of a sum could still be missed.

## Needs a person's decision

${decide.map((d) => `- **${d[0]}:${d[1]}** ${d[2]}`).join('\n')}

## Multiply

Positions in the city, multiplied by SCALE (nothing happens while it is 1).

${mult.map((m) => `- ${span(m)} ${code(m[3])}`).join('\n')}

## Leave alone

Sizes, offsets from something that moves, models in their own metres, other places.

${[...new Set(leave.map((l) => l[0]))].map((f) => `- **${f}** (${WHY[f] || 'an offset or a size'}): ` + leave.filter((l) => l[0] === f).map((l) => l[1]).join(', ')).join('\n')}`)
