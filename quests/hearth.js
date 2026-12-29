// M1 (W6b): The Hearth series in the slice. 3.3 The Birds Will Not Be Hurried (7 Jan, before
// dawn) and 3.4 Nine Black Beans (9 May, a page written out of order) with the Lemures of the
// Puticuli. Every player-facing word comes from quests/text-slice.js. Pure: no DOM. The 3D
// people and props, the boss wiring (vows, wake at the gate, kill count) and the walk-up
// trigger live in hearth-view.js.
import { lay } from '../src/city/city-turn.js'
import { moved } from '../src/map/places-2.js'
import { day } from '../src/game/calendar.js'
import { registerPlace, registerPaper, registerMinigame } from '../src/game/registry.js'
import { sliceGames } from '../src/minigames/slice-games.js'
import { vowModifiers } from '../src/quests/vows.js'
import { arena, wake, ledger } from '../src/arena/lemures-data.js'
import { text, cast } from './text-slice.js'

const { birds, beans } = text
// [speaker, line] pairs from text-slice.js, with the cast's display names (the runner's
// speak() shows one speaker per line; 'Lucius' lines show as his replies).
const who = (k) => (k === 'lucius' ? 'Lucius' : k === 'narrator' ? 'Commentarii' : cast[k]?.name || k)
export const lines = (pairs) => pairs.map(([k, line]) => [who(k), line])

// ---- Places (world.js has no sites here; walkable cells are whole metres). The auguraculum stood on the Arx, the northern
// summit of the Capitoline; the puticuli outside the Esquiline gate (lemures-data.js).
export const hearthPlaces = {
  'treasury-steps': { name: 'Steps of the Temple of Saturn', x: -30, z: -15 },
  auguraculum: { name: 'The Auguraculum', x: -130, z: -67 },
  coops: { name: 'The sacred chickens', x: -124, z: -59 },
  'fuller-house': { name: 'House of Publius Minucius', x: 593, z: -232 },
  'pits-shrine': { name: 'Shrine at the pits', x: 628, z: -218 },
  puticuli: { name: 'The Puticuli', x: arena.x, z: arena.z },
  'esquiline-gate': { name: 'Porta Esquilina', x: wake.x, z: wake.z },
  // M2 (W7): 3.1 and 3.2. The House of the Vestals' grille by the Aedes Vestae; the spring of the
  // Camenae in its grove just outside the Porta Capena; Apollo Medicus by the Flaminian meadows.
  'vestals-house': { name: 'House of the Vestals · the grille', x: 52, z: 44 },
  'camenae-spring': { name: 'Spring of the Camenae', x: 170, z: 470 },
  'apollo-medicus': { name: 'Temple of Apollo Medicus', x: -211, z: 4 },
}
// radius: how close the Go walk stops (world.js route() needs it for an id'd destination).
for (const [id, spec] of Object.entries(hearthPlaces)) if (id !== 'puticuli' && id !== 'esquiline-gate') Object.assign(lay(spec), moved('place:' + id)) // (those two come from lemures-data.js)
for (const [id, spec] of Object.entries(hearthPlaces)) registerPlace(id, { radius: 1.5, ...spec })

// A camera's mark beside the coops.
const by = (dx, dz) => ({ x: hearthPlaces.coops.x + dx, z: hearthPlaces.coops.z + dz })

// ---- Papers.
const paper = (p) => [...p.text, ...(p.note ? [p.note] : [])].join('\n')
registerPaper(ledger, { name: text.papers.chiefLedger.title, kind: 'Ledger', date: day(5, 9), text: paper(text.papers.chiefLedger) })

// ---- The sacred chickens: W3's puzzle (testimonies, coops, answer) in W4's game shape
// (suspects, coops, evidence, answer { feeder, coop }). Coop ids are single letters so the
// keyboard picks them (l, r, b). W3's corrected rule: a bird counts if it comes from the
// keeper's cage and is hungry, so the right-hand coop (sealed, empty crops) is the answer.
const coopId = { left: 'l', right: 'r', basket: 'b' }
const coopBirds = { left: 'speckled', right: 'white', basket: 'black' }
// Corax came up at dawn with the consul, so he is no suspect (and four names fit a phone row).
const suspectOf = ['pullarius', 'keeper', 'rival', 'grainseller']
export const chickensData = {
  xp: 0,
  suspects: suspectOf.map((k) => ({ id: k, name: cast[k].name.split(' ').pop() })),
  coops: birds.coops.map((c) => ({ id: coopId[c.id], name: c.label, label: birds.coopLabels[c.id], birds: coopBirds[c.id] })),
  evidence: [
    ...birds.testimonies.map((t) => ({ who: cast[t.speaker].name + ', ' + roleOf(t.speaker), text: '“' + t.line + '”' })),
    ...birds.coops.map((c) => ({ kind: 'sign', text: c.label + ': ' + c.birds + ' birds. Seal: ' + c.seal + '. Crops: ' + c.crops + '.' })),
  ],
  answer: { feeder: birds.answer.culprit, coop: coopId[birds.answer.birds] },
  wrong: {
    feeder: birds.wrong.culprit[0][1],
    coop: { l: birds.wrong.left[0][1], b: birds.wrong.basket[0][1] },
  },
  hints: birds.hints,
  hens: birds.coops.find((c) => c.id === birds.answer.birds).birds,
  // The fed birds of the other coop scratch about the yard too (three of them, to keep it readable).
  fed: Math.min(3, birds.coops.find((c) => c.id !== birds.answer.birds && c.cage).birds),
  omen: birds.omen,
}
// The quest splits the game (F2 fix): naming first, then the ruling and the silence, and only
// then the cage opens and the hungry birds are fed.
export const namingData = { ...chickensData, feed: false }
export const feedData = { ...chickensData, start: 'feed' }
function roleOf(k) {
  return { pullarius: 'the pullarius', keeper: 'night keeper', rival: 'the rival', grainseller: 'grain-seller', augur: 'the augur', 'consul-man': 'the consul’s freedman' }[k] || ''
}
export const riteData = { words: [beans.steps.riteBarks.bean, beans.steps.riteBarks.words] }
// The quest's own copies of the slice games, fed the story's words (W4's defaults are a
// stand-alone version of the puzzle).
const withData = (id, data) => ({ ...sliceGames[id], create: (opts = {}) => sliceGames[id].create({ ...opts, data }) })
registerMinigame('birds-chickens', withData('chickens', namingData))
registerMinigame('birds-feed', withData('chickens', feedData))
registerMinigame('beans-rite', withData('rite', riteData))

// ---- The Lemures: vows.js modifiers in the shape lemures-data.js expects.
// localLemures calls vowMods({ vow, phase, lapsed }) and wants { drainMul, accMul };
// vows.js vowModifiers gives { id, damage: { drain, ... }, accuracy }.
export const lemuresVowMods = (s) => (ctx = {}) => {
  const m = vowModifiers(s, { fight: { id: ctx.vow ?? s.vows?.active ?? null, lapsed: !!ctx.lapsed } })
  return { drainMul: m.damage.drain, accMul: m.accuracy }
}
// The event that breaks each vow in vows.js, when the fight reports it broken.
export const breaks = { jupiter: { type: 'exchange', first: false }, carna: { type: 'swap' }, mars: { type: 'retreat' }, vesta: { type: 'lamp-out' } }
// Kills of the Lemures so far (bad-luck protection for the Shroud pieces), counted by
// lemures-view.js on each win: s.collection.lemures.kills (save v3 reserved key).
export const lemuresKills = (s) => s.collection?.lemures?.kills || 0
// The reading the player chose ("What did you see?"), or null.
export const reading = (s) => s.quests?.beans?.flags?.reading || null

const card = (id, [title, body], extra = {}) => ({ id, type: 'card', title, text: body, ...extra })

export const quests = [
  {
    id: 'birds',
    series: 'hearth',
    tier: 'Miles',
    name: birds.title,
    date: day(1, 7),
    dayOrder: -1, // dawn, before Seven Copies the same day
    requires: { quests: ['morning-call'] },
    steps: [
      card('title', birds.card, { at: 'treasury-steps' }),
      { id: 'brief', type: 'talk', at: 'treasury-steps', lines: lines(birds.steps.brief), reply: 'Climb the Capitol', hint: 'Aquila on the treasury steps' },
      { id: 'climb', type: 'reach', site: 'auguraculum', radius: 5, hint: 'Up to the augur on the Arx' },
      { id: 'arrive', type: 'talk', at: 'auguraculum', lines: lines(birds.steps.arrive), hint: 'Speak to the augur' },
      { id: 'pulcher', type: 'scene', at: 'auguraculum', lines: lines(birds.steps.pulcher), reply: 'Look at the coops' },
      { id: 'puzzle', type: 'minigame', game: 'birds-chickens', at: 'coops', skill: 'Pietas', hint: birds.steps.puzzleHelp, grant: { xp: { Streetwise: 100 } }, lose: lines(birds.wrong.culprit) },
      { id: 'accuse', type: 'talk', at: 'coops', lines: lines(birds.steps.accuse), hint: 'Name Zoilus' },
      { id: 'ruling', type: 'talk', at: 'coops', lines: lines(birds.steps.ruling), hint: 'The augur rules' },
      // M1 puzzle audit (W7): the feeding was a second round of the same puzzle; now a cutscene of
      // the omen (the naming stays the puzzle). 'birds-feed' stays registered for old tests.
      { id: 'feed', type: 'cutscene', at: 'coops', hint: 'The hungry birds are fed', title: birds.title, lines: lines(T2.wiring.audit.feed), shots: [
        // Lucius's own eyes (pov): he stands right there and would fill the lens.
        // The hens on the meal, over it from the front; the ring of faces waiting, across the cages; the hens again, close.
        { pov: true, ...by(-0.2, -0.7), r: 3.1, h: 3.4, from: 0.05, turn: -0.1, r2: 2.8, h2: 2.7, aimY: 0.45 },
        { pov: true, ...by(0.4, 2), r: 6.8, h: 3.2, from: 3.3, turn: -0.25, r2: 6, h2: 2.8, aimY: 0.3 },
        { pov: true, ...by(0, -0.7), r: 3, h: 1.6, from: 0.3, turn: -0.25, r2: 2.6, h2: 1.3, aimY: 0.25 },
      ] },
      { id: 'sign', type: 'scene', at: 'coops', lines: lines([...birds.steps.sign, ['narrator', birds.close]]), hint: 'The sign' },
      { id: 'reward', type: 'talk', at: 'auguraculum', lines: lines(birds.steps.reward), reply: 'Learn the vow', hint: 'The augur', grant: { xp: { Pietas: 100 } } },
      card('vow', [birds.vow.name, birds.vow.words + ' Obligation: ' + birds.vow.obligation]),
    ],
    // M0 model: Pietas 1,200, Streetwise 300, Oratory 300, 60 d, Miles (2 Dignitas). In-quest:
    // Streetwise 100 (the puzzle), Pietas 100 (the augur), paid by the steps' grants.
    rewards: {
      xp: { Pietas: 1200, Streetwise: 300, Oratory: 300 },
      gold: 60,
      unlocks: ['pietas'],
      vows: ['jupiter'],
      flags: { 'dolphin-soft-coin': true },
    },
    milestone: day(1, 7),
    close: birds.commentarii,
    hook: birds.hook,
  },
  {
    id: 'beans',
    series: 'hearth',
    tier: 'Miles',
    name: beans.title,
    light: 'night', // F4: the midnight rite and the pits (the ask is at dusk)
    date: day(5, 9),
    recollection: true,
    advised: 8,
    advice: beans.train,
    requires: { quests: ['open-door'], open: ['pietas'] },
    steps: [
      card('page', beans.card, { at: 'fuller-house' }),
      { id: 'ask', type: 'talk', at: 'fuller-house', light: 'dusk', lines: lines(beans.steps.ask), reply: 'Midnight, then', hint: 'Publius Minucius, the fuller' },
      { id: 'instruct', type: 'scene', at: 'fuller-house', lines: lines(beans.steps.rite), reply: 'Begin the rite' },
      { id: 'rite', type: 'minigame', game: 'beans-rite', at: 'fuller-house', skill: 'Pietas', hint: beans.steps.riteHelp, grant: { xp: { Pietas: 300 } }, lose: beans.steps.riteBarks.miss },
      {
        id: 'lamps',
        type: 'scene',
        at: 'fuller-house',
        lines: lines([['narrator', beans.steps.riteBarks.done], ...beans.steps.lamps, ...beans.bread]),
        reply: 'Out through the gate',
        grant: { items: { bread: 2 } },
      },
      {
        id: 'vow',
        type: 'choose',
        at: 'pits-shrine',
        title: beans.shrine.title,
        prompt: beans.shrine.prompt,
        hint: beans.shrine.hint,
        options: [
          { id: 'jupiter', label: 'Vow to Jupiter', vow: 'jupiter' },
          { id: 'carna', label: 'Vow to Carna', vow: 'carna' },
          { id: 'none', label: beans.shrine.none },
        ],
      },
      { id: 'lemures', type: 'boss', boss: 'lemures', at: 'puticuli', hint: 'The pits · ' + beans.advised },
      {
        id: 'reading',
        type: 'choose',
        at: 'puticuli',
        prompt: beans.readings.prompt,
        hint: beans.readings.prompt,
        options: beans.readings.options.map((o) => ({ id: o.id, label: o.label, flags: { 'lemures-reading': o.id } })),
      },
    ],
    // M0 model: Pietas 1,500, Brawling 800, 60 d, Miles. In-quest: Pietas 300 (the rite);
    // Brawling (2 per point of damage) and Pietas (4 per shade) are paid by the fight itself.
    rewards: { xp: { Pietas: 1500, Brawling: 800 }, gold: 60, papers: [ledger] },
    // A recollection: no milestone, the calendar never moves.
    close: (s) => {
      const r = beans.readings.options.find((o) => o.id === reading(s))
      return [r?.entry, beans.commentarii, beans.close].filter(Boolean).join(' ')
    },
  },
]

// =====================================================================================
// M2 (W7 wiring): The Hearth 3.1 Water for Vesta and 3.2 Mola Salsa (docs/BUILD-PLAN-M2.md;
// words from quests/text-ink2.js, numbers from docs/PROGRESSION.md "Numbers for M2" §4–5).
// 3.1 is an Athletics carry, not a puzzle: the 'carry' step is a reach with carry: true, and
// ink2-view.js spills the jar (back to the spring) if Lucius stands still on the way; after two
// spills a girl steadies it. 3.2 is Harvest (four sheaves from the wheat field) and Cooking (the
// boss 'mola-oven': thresh, roast, grind at the garden oven), then the Vow to Apollo.
// =====================================================================================
import { text as T2, cast as cast2 } from './text-ink2.js'
import { day as cday } from '../src/game/calendar.js'
const X2 = T2.wiring
const who2 = (k) => (k === 'lucius' ? 'Lucius' : k === 'narrator' ? X2.narrator : cast2[k]?.name || k)
export const lines2 = (pairs) => pairs.map(([k, line]) => [who2(k), line])
const d2 = (d) => cday(d.month, d.day)
const V = T2.vesta,
  Mo = T2.mola
export const CARRY = { still: 3.5, spills: 2 } // seconds standing still before the jar falls; spills before help
quests.push(
  {
    id: 'vesta',
    chapter: 2,
    series: 'hearth',
    tier: 'Tiro',
    name: V.title,
    date: d2(V.date),
    requires: { quests: ['birds'] },
    steps: [
      card('card', V.card, { date: d2(V.date) }),
      { id: 'grille', type: 'talk', at: 'vestals-house', hint: X2.vesta.hints.grille, lines: lines2(V.steps.grille) },
      { id: 'jar', type: 'talk', at: 'vestals-house', hint: X2.vesta.hints.grille, lines: lines2(V.steps.jar) },
      { id: 'to-spring', type: 'reach', site: 'camenae-spring', radius: 5, hint: X2.vesta.hints.spring },
      { id: 'spring', type: 'cutscene', at: 'camenae-spring', hint: X2.vesta.hints.spring, title: V.title, lines: lines2(V.steps.spring), shots: [{ r: 10, h: 4, from: 2.2, turn: 0.7, r2: 6, h2: 2.6 }] },
      // The carry (Athletics): no litter, no stopping. In-quest Athletics 150.
      { id: 'carry', type: 'reach', site: 'vestals-house', radius: 5, carry: true, hint: X2.vesta.hints.carry, xp: { Athletics: 150 } },
      { id: 'home', type: 'talk', at: 'vestals-house', hint: X2.vesta.hints.home, lines: lines2(V.steps.home) },
      { id: 'brother', type: 'talk', at: 'vestals-house', lines: lines2(V.steps.brother) },
    ],
    // M2 model: Pietas 400, Athletics 200, 20 d, Tiro. The Circus laps open (courses.js).
    rewards: { xp: { Pietas: 400, Athletics: 200 }, gold: 20, unlocks: ['athletics-laps'] },
    milestone: d2(V.date),
    close: V.close,
    hook: X2.vesta.laps,
    page: V.commentarii,
  },
  {
    id: 'mola',
    chapter: 2,
    series: 'hearth',
    tier: 'Tiro',
    name: Mo.title,
    date: d2(Mo.date),
    requires: { quests: ['vesta'], skills: { Harvest: 5, Cooking: 3 } },
    steps: [
      card('card', Mo.card, { date: d2(Mo.date) }),
      { id: 'brief', type: 'talk', at: 'vestals-house', hint: X2.mola.hints.brief, lines: lines2(Mo.steps.brief) },
      { id: 'livia', type: 'talk', npc: 'livia', hint: X2.mola.hints.livia, lines: lines2(Mo.steps.livia) },
      // Harvest: four sheaves from the wheat field in the gardens (real gathering).
      { id: 'reap', type: 'item', npc: 'livia', need: { grain: 4 }, give: 'Hand Livia the sheaves', hint: X2.mola.hints.reap, xp: { Harvest: 100 } },
      // Cooking: thresh, roast and grind at the garden oven (ink2-view.js 'mola-oven').
      { id: 'oven', type: 'boss', boss: 'mola-oven', npc: 'oven', hint: X2.mola.hints.oven, xp: { Cooking: 100 } },
      { id: 'salt', type: 'talk', npc: 'livia', hint: X2.mola.hints.salt, lines: lines2(Mo.steps.salt) },
      { id: 'deliver', type: 'talk', at: 'vestals-house', hint: X2.mola.hints.deliver, lines: lines2(Mo.steps.deliver) },
      { id: 'apollo', type: 'talk', at: 'apollo-medicus', hint: X2.mola.hints.apollo, lines: lines2(X2.mola.apollo) },
    ],
    // M2 model: Pietas 350, Harvest 125, Cooking 125, 20 d. The Vow to Apollo (Pietas 15).
    rewards: { xp: { Pietas: 350, Harvest: 125, Cooking: 125 }, gold: 20, papers: ['cornelia-letter'], unlocks: ['vow-apollo'], vows: ['apollo'] },
    milestone: d2(Mo.date),
    close: Mo.close,
    page: Mo.commentarii,
  },
)
