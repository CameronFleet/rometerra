// M1 W6a: the opening and Ink and Wax 1.1–1.3 (docs/BUILD-PLAN-M1.md beats 0, 1, 3, 4, 5).
// Every word comes from text-slice.js (W3); numbers from docs/PROGRESSION.md
// "Numbers for the M1 slice". People and places are world.js sites (hilarus, rex,
// aquila, aquila-saturn, murrius, mettius, septimus; the Forum's rostra).
// The Hearth quests (birds, beans) live in quests/hearth.js (W6b).
import { city, SCALE } from '../src/map/extent.js'
import { at as inCity, lay } from '../src/city/city-turn.js'
import { moved } from '../src/map/places-2.js'
import { day } from '../src/game/calendar.js'
import { registerPaper, registerPlace } from '../src/game/registry.js'
import { text, cast } from './text-slice.js'

const T = text
const W = T.wiring
// [castKey, line] → [display name, line] for the runner's multi-voice scenes.
const short = { aquila: 'Aquila', rex: 'Rex', landlord: 'Murrius', gateguard: 'Septimus', rider: 'Mettius' }
const cap = (n) => n[0].toUpperCase() + n.slice(1)
const who = (k) => (k === 'lucius' ? 'Lucius' : k === 'narrator' ? W.narrator : short[k] || cap(cast[k]?.name || k))
export const lines = (list) => list.map(([k, line]) => [who(k), line])
const card = ([title, ...rest]) => ({ title, text: rest.join('\n') })

// ---- Papers (Journal → Papers) --------------------------------------------------
export const paperIds = { letter: 'letter', rentReceipt: 'rent-receipt', decree: 'decree', ledgerLeaf: 'ledger-leaf', countTally: 'count-tally' }
const paperDates = { letter: day(1, 6), rentReceipt: day(1, 6), decree: day(1, 7), ledgerLeaf: day(1, 18), countTally: day(1, 18) }
for (const [key, id] of Object.entries(paperIds)) {
  const p = T.papers[key]
  registerPaper(id, {
    name: p.title,
    kind: p.kind[0].toUpperCase() + p.kind.slice(1) + ' · ' + p.from,
    date: paperDates[key],
    text: [p.date, ...p.text].join('\n'),
    note: p.note,
  })
}

// ---- Flavia's warnings (15–17 Jan): five doors across the emptying city (F3 fix round).
// Open ground checked by tests/ink.test.js (walkable, routed from Flavia's office).
export const warningPlaces = {
  'house-sacra': { name: 'House on the Sacred Way', x: 70, z: -30 },
  'house-palatine': { name: 'House on the Palatine', x: 30, z: 120 },
  'house-carinae': { name: 'Great house in the Carinae', x: 150, z: -20 },
  'house-subura': { name: 'Insula in the Subura', x: 118, z: -78 },
  'house-quirinal': { name: 'Shut house on the Quirinal', x: 20, z: -250 },
}
for (const [id, spec] of Object.entries(warningPlaces)) registerPlace(id, { radius: 1.5, ...lay(spec) })

// ---- Mini-game data, fed from the text ----------------------------------------------
// The salutatio (W4 shape): W3's callers sorted into five rooms by W3's rules.
const why = { 1: T.morningCall.rules[0], 2: T.morningCall.rules[1], 3: T.morningCall.rules[3] }
const looks = {
  rex: { toga: 'broad', ring: 'gold' },
  calca: { toga: 'narrow', ring: 'gold' },
  varus: { toga: 'narrow', ring: 'gold' },
  nepos: { toga: 'plain', letter: true },
  vinnius: { toga: 'plain', ring: 'iron' },
  eros: { toga: 'plain' },
  phyllis: { toga: 'none' },
  spurius: { toga: 'none' },
  pamphilus: { toga: 'plain', ring: 'iron' },
}
const room = (r) => ({ 1: 'first', 2: 'second', 3: 'third' })[r] || r
const sortLine = (c) => {
  const l = T.morningCall.sortLines[c.room]?.[c.id]
  return l ? l[1] : c.id === 'nepos' ? T.morningCall.rules[2] : why[c.room]
}
const because = {
  1: 'A broad stripe goes to the first room.',
  2: 'A narrow stripe and a gold ring: second room.',
  3: 'A toga and nothing else: third room.',
  back: 'She is making a delivery, so the back door.',
  nepos: 'A plain toga, but a senator’s letter lifts him a room.',
  spurius: 'No toga, no entry.',
  pamphilus: 'He has come about a debt. Debts wait in the street.',
}
export const salutatio = {
  xp: 0, // paid by the quest step (Streetwise 100)
  patron: 'Aquila',
  rule: W.morningCall.rule,
  groups: [
    { id: 'first', label: 'First' },
    { id: 'second', label: 'Second' },
    { id: 'third', label: 'Third' },
    { id: 'back', label: 'Back' },
    { id: 'away', label: 'Away' },
  ],
  callers: T.morningCall.callers.map((c) => ({
    name: c.name.split(' ').at(-1),
    look: looks[c.id] || { toga: 'plain' },
    clues: W.morningCall.clues[c.id] || c.clue.split(/(?<=\.) /).map((x) => x.replace(/\.$/, '')),
    group: room(c.room),
    why: sortLine(c),
    because: because[c.id] || because[c.room], // the rule, plainly, for the guided first move
  })),
  self: {
    prompt: T.morningCall.steps.talkIn.prompt,
    options: T.morningCall.steps.talkIn.options.map((o) => ({
      group: o.id === 'first' ? 'first' : 'second',
      reason: o.label,
      ok: o.id !== 'first',
      reply: o.reply[0][1],
    })),
  },
}
export const letterCopy = { xp: 0, lines: W.morningCall.copyLines, odd: T.papers.letter.hands.lastIndexOf(1), noticed: T.papers.letter.note }
export const decreeCopy = { xp: 0, lines: W.sevenCopies.copyLines, odd: -1 }
// Failure lines (W7 polish): a lost mini-game shows its step's `lose` (W3's sortLose,
// copyCold, countWrong) instead of a generic line (quests-view.js lost()).
// The treasury count: W3's ledger and shelves. Aquila takes the two longest lines
// himself (silver by the scale, the sealed jar), so Lucius counts five by hand.
const kinds = { bar: 'bar', sack: 'sack', coin: 'sack', piece: 'ingot', chest: 'sack' }
export const treasuryCount = {
  xp: 0,
  lines: T.openDoor.count.lines.map((l) => ({
    id: l.id,
    label: W.openDoor.countLabels[l.id] || l.item.split(',')[0],
    kind: kinds[l.unit] || 'bar',
    ledger: l.ledger,
    actual: l.shelf,
    given: l.id === 'silver' || l.id === 'philips',
  })),
  found: T.openDoor.steps.countShort[0][1],
}

// ---- The quests -------------------------------------------------------------------
export const quests = [
  {
    id: 'prologue',
    series: 'act1',
    tier: 'none',
    name: T.prologue.title,
    date: day(1, 5),
    requires: {},
    steps: [
      { id: 'card', type: 'card', ...card(['The First Day', ...T.prologue.card]) },
      { id: 'rent', type: 'scene', lines: lines(T.prologue.rent) },
      { id: 'letter', type: 'talk', npc: 'flavia', wait: 'intro', hint: W.prologue.letterHint, lines: lines(T.prologue.letter) },
    ],
    rewards: { xp: { Streetwise: 150 }, gold: 10 },
    milestone: day(1, 5),
    page: T.prologue.commentarii,
  },
  {
    id: 'morning-call',
    series: 'ink',
    tier: 'Tiro',
    name: T.morningCall.title,
    date: day(1, 6),
    requires: { quests: ['prologue'] },
    steps: [
      { id: 'card', type: 'card', date: day(1, 6), ...card(T.morningCall.card) },
      { id: 'door', type: 'talk', npc: 'hilarus', hint: W.morningCall.hints.door, lines: lines(T.morningCall.steps.door) },
      { id: 'sort', type: 'minigame', game: 'salutatio', at: 'hilarus', skill: 'Oratory', hint: W.morningCall.hints.sort, data: salutatio, xp: { Streetwise: 100 }, lose: lines(T.morningCall.steps.sortLose) },
      { id: 'admitted', type: 'scene', npc: 'hilarus', lines: lines(T.morningCall.steps.sortWin) },
      { id: 'atrium', type: 'talk', npc: 'rex', walkIn: true, hint: W.morningCall.hints.atrium, lines: lines(T.morningCall.steps.atrium) }, // walkIn: through the domus door (Go), never opened from the street
      { id: 'commission', type: 'talk', npc: 'aquila', lines: lines(T.morningCall.steps.commission) },
      { id: 'copy', type: 'minigame', game: 'copy', at: 'aquila', skill: 'Scribing', hint: W.morningCall.hints.copy, data: letterCopy, xp: { Scribing: 50 }, lose: T.morningCall.steps.copyCold },
      // Aquila pays the two sesterces he promised (2 HS = 8 asses), with a toast (quests-view.js).
      { id: 'hand', type: 'scene', npc: 'aquila', lines: lines(T.morningCall.steps.copyNotice), grant: { asses: 8 }, paid: W.paid },
      { id: 'evening', type: 'talk', npc: 'murrius', hint: W.morningCall.hints.evening, lines: lines(T.morningCall.steps.evening) },
    ],
    rewards: { xp: { Scribing: 400, Oratory: 100 }, gold: 20, papers: [paperIds.letter, paperIds.rentReceipt] },
    milestone: day(1, 6),
    close: T.morningCall.close,
    page: T.morningCall.commentarii,
  },
  {
    id: 'seven-copies',
    series: 'ink',
    tier: 'Tiro',
    name: T.sevenCopies.title,
    date: day(1, 7),
    requires: { quests: ['birds'], skills: { Scribing: 5 } },
    steps: [
      { id: 'card', type: 'card', date: day(1, 7), ...card(T.sevenCopies.card) },
      { id: 'brief', type: 'talk', npc: 'aquila-saturn', hint: W.sevenCopies.hints.brief, lines: lines(T.sevenCopies.steps.brief) },
      // M1 puzzle audit (W7): the second copying game (the same game as the Morning Call's, no odd
      // hand to find) is now a short cutscene of the seven copies (docs/BUILD-PLAN-M2.md).
      { id: 'copy', type: 'cutscene', at: 'aquila-saturn', hint: W.sevenCopies.hints.copy, title: T.sevenCopies.title, lines: lines(T2.wiring.audit.sevenCopies), shots: [{ r: 7, h: 3.2, from: 2.4, turn: 0.5, r2: 4.5, h2: 2.4 }] },
      { id: 'post', type: 'minigame', game: 'posting', at: 'rostra', skill: 'Streetwise', hint: W.sevenCopies.hints.post, xp: { Streetwise: 150, Brawling: 60 }, lose: lines([['tough', T.sevenCopies.steps.runBarks.tough.at(-1)]]),
        // F3: then the man who has been tearing them down. A second half, so saves at later steps keep their place.
        then: { id: 'tearer', type: 'boss', boss: 'quest-fight', at: 'rostra', hint: W.sevenCopies.hints.tearer, data: { fight: 'copies' } } },
      { id: 'gate', type: 'talk', npc: 'septimus', light: 'dusk', hint: W.sevenCopies.hints.gate, lines: lines(T.sevenCopies.steps.gate) },
      {
        id: 'tribunes',
        type: 'choose',
        npc: 'septimus',
        light: 'dusk', // F4: the gate at last light
        prompt: T.sevenCopies.choice.prompt,
        options: T.sevenCopies.choice.options.map((o) => ({
          id: o.id,
          label: o.label,
          flags: o.flag,
          rep: o.rep,
          reply: lines([...o.reply, ['narrator', o.after]]),
        })),
      },
    ],
    rewards: { xp: { Scribing: 250, Streetwise: 300 }, gold: 20, papers: [paperIds.decree] },
    milestone: day(1, 7),
    close: T.sevenCopies.close,
    page: T.sevenCopies.commentarii,
  },
  {
    id: 'rubicon',
    series: 'act1',
    tier: 'none',
    name: T.rubicon.title,
    date: day(1, 14),
    requires: { quests: ['seven-copies'] },
    steps: [
      { id: 'card', type: 'card', date: day(1, 14), ...card(T.rubicon.card) },
      // The news starts the flight: city mood turns as the rider speaks (city-mood.js).
      { id: 'rider', type: 'talk', npc: 'mettius', hint: W.rubicon.hint, lines: lines(T.rubicon.rider), flags: { 'rubicon-news': true } },
      { id: 'panic', type: 'scene', npc: 'mettius', lines: lines(T.rubicon.panic) },
    ],
    rewards: { xp: { Oratory: 100 }, unlocks: ['feud'], flags: { 'rubicon-news': true } },
    milestone: day(1, 14),
    close: T.rubicon.close,
    hook: T.rubicon.hook,
    page: T.rubicon.commentarii,
  },
  {
    id: 'warnings',
    series: 'act1',
    tier: 'none',
    name: W.warnings.title,
    date: day(1, 15),
    requires: { quests: ['rubicon'] },
    steps: [
      { id: 'card', type: 'card', date: day(1, 15), ...card(W.warnings.card) },
      { id: 'brief', type: 'talk', npc: 'flavia', hint: W.warnings.hints.brief, lines: lines(W.warnings.brief) },
      { id: 'to-sacra', type: 'reach', at: 'house-sacra', hint: W.warnings.hints.sacra },
      { id: 'sacra', type: 'scene', npc: 'house-sacra', hint: W.warnings.hints.sacra, lines: lines(W.warnings.sacra), xp: { Streetwise: 40 } },
      { id: 'to-palatine', type: 'reach', at: 'house-palatine', hint: W.warnings.hints.palatine },
      { id: 'palatine', type: 'scene', npc: 'house-palatine', hint: W.warnings.hints.palatine, lines: lines(W.warnings.palatine) },
      {
        id: 'vettia',
        type: 'choose',
        npc: 'house-palatine',
        hint: W.warnings.hints.palatine,
        prompt: W.warnings.palatineChoice.prompt,
        options: W.warnings.palatineChoice.options.map((o) => ({ id: o.id, label: o.label, reply: lines(o.reply), xp: { [o.id === 'read' ? 'Oratory' : 'Streetwise']: 40 } })),
      },
      { id: 'to-carinae', type: 'reach', at: 'house-carinae', hint: W.warnings.hints.carinae },
      { id: 'carinae', type: 'scene', npc: 'house-carinae', hint: W.warnings.hints.carinae, lines: lines(W.warnings.carinae), xp: { Streetwise: 40 } },
      { id: 'to-subura', type: 'reach', at: 'house-subura', hint: W.warnings.hints.subura },
      { id: 'subura', type: 'scene', npc: 'house-subura', hint: W.warnings.hints.subura, lines: lines(W.warnings.subura), xp: { Streetwise: 40 } },
      { id: 'to-quirinal', type: 'reach', at: 'house-quirinal', hint: W.warnings.hints.quirinal },
      { id: 'quirinal', type: 'scene', npc: 'house-quirinal', hint: W.warnings.hints.quirinal, lines: lines(W.warnings.quirinal), xp: { Streetwise: 40 } },
      { id: 'aquila', type: 'talk', npc: 'hilarus', hint: W.warnings.hints.aquila, lines: lines(W.warnings.aquila) },
    ],
    rewards: { xp: { Streetwise: 200 }, gold: 2 },
    milestone: day(1, 17),
    close: W.warnings.close,
    page: W.warnings.commentarii,
  },
  {
    id: 'open-door',
    series: 'ink',
    tier: 'Miles',
    name: T.openDoor.title,
    light: 'night', // F4: 18 January, night (every step)
    date: day(1, 18),
    requires: { quests: ['warnings'], skills: { Streetwise: 8 } },
    steps: [
      { id: 'card', type: 'card', date: day(1, 18), ...card(T.openDoor.card) },
      { id: 'summons', type: 'talk', npc: 'aquila-saturn', hint: W.openDoor.hints.summons, lines: lines(T.openDoor.steps.summons) },
      { id: 'corax', type: 'scene', npc: 'aquila-saturn', lines: lines(T.openDoor.steps.corax) },
      ...['lamps', 'doors'].map((k, i) => ({
        id: k,
        type: 'choose',
        npc: 'aquila-saturn',
        hint: W.openDoor.hints.defend,
        prompt: (i ? '' : T.openDoor.steps.defendHelp + ' ') + W.openDoor[k].prompt,
        options: W.openDoor[k].options.map((o) => ({ id: o.id, label: o.label, reply: lines(o.reply) })),
        xp: { Streetwise: 75 },
      })),
      { id: 'gang', type: 'talk', npc: 'aquila-saturn', hint: W.openDoor.hints.gang, lines: lines(T.openDoor.steps.gang) },
      {
        id: 'crew',
        type: 'choose',
        npc: 'aquila-saturn',
        prompt: T.openDoor.steps.gangChoice.prompt,
        options: T.openDoor.steps.gangChoice.options.map((o) => ({ id: o.id, label: o.label, flags: { gang: o.id } })),
      },
      // The crew: an Oratory check, or a short street fight on the brawl engine (ink-view.js).
      { id: 'steps', type: 'boss', boss: 'red-crew', at: 'aquila-saturn', hint: W.openDoor.hints.gang },
      { id: 'aerarium', type: 'card', kind: 'lamp', title: W.openDoor.aerarium.title, text: W.openDoor.aerarium.text },
      { id: 'brief', type: 'talk', npc: 'aquila-saturn', lines: lines(T.openDoor.steps.countBrief) },
      { id: 'count', type: 'minigame', game: 'count', at: 'aquila-saturn', skill: 'Scribing', hint: W.openDoor.hints.count, data: treasuryCount, xp: { Scribing: 100 }, lose: lines(T.openDoor.steps.countWrong) },
      { id: 'short', type: 'scene', npc: 'aquila-saturn', lines: lines(T.openDoor.steps.countShort) },
      { id: 'hired', type: 'scene', npc: 'aquila-saturn', lines: lines(T.openDoor.steps.hired), flags: { title: 'junior-scriba' } },
    ],
    rewards: {
      xp: { Scribing: 700, Streetwise: 600, Oratory: 400 },
      gold: 60,
      papers: [paperIds.ledgerLeaf, paperIds.countTally],
      unlocks: ['grain', 'aerarium'],
      flags: { 'treasury-short': true },
    },
    // The grain story opens the next morning (19 Jan).
    milestone: day(1, 19),
    close: T.openDoor.close,
    hook: T.openDoor.hook,
    page: T.openDoor.commentarii,
  },
]

// ==== M2-W6: The Doors of Saturn (1.7) ============================================================
// Minimal wiring so the set piece plays from a dev/test entry (?doors=1, tests/m2-doors.js). Words from
// quests/text-ink2.js `doors`; the vaults and staging in aerarium.js / aerarium-view.js; the two games
// are registry ids 'hide' and 'inventory' (W5's ink2-games.js, or the fallbacks in doors-games.js).
// Gated by W7: 1.6 The Auction of the Absent and The Muster Line ('muster', quests/road.js), plus the skill
// gates of PROGRESSION.md §4 (?doors=1 meets them on a dev save: aerarium-view.js dev()).
import { text as T2, cast as cast2 } from './text-ink2.js'
import { PLACE as AERARIUM } from '../src/landmarks/aerarium.js'
const D = T2.doors
registerPlace(AERARIUM.id, { name: AERARIUM.name, x: AERARIUM.x, z: AERARIUM.z, radius: 1.5 })
registerPlace('aerarium-stair', { name: 'Below the treasury stair', ...inCity(-46, 1), radius: 2 }) // the vault thief's fight (arena.js)
registerPaper('centurion-tally', {
  name: T2.papers.centurionTally.title,
  kind: 'Tablet · ' + T2.papers.centurionTally.from,
  date: day(4, 3),
  text: [T2.papers.centurionTally.date, ...T2.papers.centurionTally.text].join('\n'),
  note: T2.papers.centurionTally.note,
})
// [castKey, line] with M2's cast → [display name, line] (the names the speech panel and aerarium.js read).
const short2 = { corax: 'Corax', metellus: 'Metellus', centurion: 'Herennius', aquila: 'Aquila' }
export const lines2 = (list) =>
  list.map(([k, line]) => [k === 'lucius' ? 'Lucius' : k === 'narrator' ? W.narrator : short2[k] || cap(cast2[k]?.name || cast[k]?.name || k), line])
// The two games' data: W5's games and the fallbacks read the same shapes (docs/QUESTS.md).
export const doorsUnsafe = D.hiding.filter((h) => !h.safe).map((h) => h.id)
export const doorsHide = { places: D.hiding, help: D.steps.hideHelp }
const m1Ledger = (id) => T.openDoor.count.lines.find((l) => l.id === id)?.ledger
export const doorsCount = {
  lines: D.count.lines,
  totals: D.count.totals,
  tally: D.count.tally,
  barks: D.count.barks,
  help: D.steps.countHelp,
  wrong: D.steps.countWrong[0][1],
  ledger: { gold3: m1Ledger('gold'), sacks3: m1Ledger('sacks') }, // the third bay: what the ledger says
}
const sparrow = false
const chase = sparrow ? 'The Sparrow' : D.fight.title
const H = D.hints
const vault = { at: AERARIUM.id }
quests.push({
  id: 'doors',
  series: 'ink',
  tier: 'Centurio',
  name: D.title,
  date: day(4, 3),
  chapter: 2, // M2 (W7)
  requires: { quests: ['auction', 'muster'], skills: { Brawling: 20, Scribing: 28, Streetwise: 25 } }, // W7: 1.6 and The Muster Line (quests/road.js)
  steps: [
    { id: 'card', type: 'card', date: day(4, 3), ...card(D.card) },
    // Cutscenes (Cameron's playtest): the summons at the treasury door, the standoff, the breach (aerarium-view.js).
    { id: 'summons', type: 'talk', ...vault, hint: H.summons, lines: lines2(D.steps.summons) },
    // Phase 1: the standoff heard through the doors; the ledger hidden.
    { id: 'standoff', type: 'scene', ...vault, hint: H.standoff, lines: lines2(D.steps.standoff) },
    { id: 'hide', type: 'minigame', game: 'hide', ...vault, skill: 'Streetwise', hint: H.hide, data: doorsHide, keep: 'place', xp: { Streetwise: 1000 }, lose: D.steps.hideHelp },
    { id: 'keys', type: 'scene', ...vault, hint: H.doors, lines: lines2(D.steps.keys) },
    { id: 'threat', type: 'scene', ...vault, hint: H.doors, lines: lines2(D.steps.threat) },
    { id: 'breach', type: 'scene', ...vault, hint: H.doors, lines: lines2(D.steps.breach) },
    // Phase 2: soldiers in; Lucius calls the count to the centurion's scribe.
    { id: 'inventory', type: 'talk', ...vault, hint: H.count, lines: lines2(D.steps.inventory) },
    { id: 'told', type: 'scene', ...vault, hint: H.count, when: { flag: 'tribunes', in: ['told'] }, lines: lines2(D.consequences.tribunes.told) },
    { id: 'silent', type: 'scene', ...vault, hint: H.count, when: { flag: 'tribunes', in: ['silent'] }, lines: lines2(D.consequences.tribunes.silent) },
    { id: 'count', type: 'minigame', game: 'inventory', inWorld: true, ...vault, skill: 'Scribing', hint: H.count, data: doorsCount, xp: { Scribing: 1000 }, lose: lines2(D.steps.countWrong) },
    { id: 'search', type: 'scene', ...vault, hint: 'Watch the search', when: { step: 'hide', not: doorsUnsafe }, lines: lines2(D.steps.search) },
    { id: 'found', type: 'scene', ...vault, hint: 'Watch the search', when: { step: 'hide', in: doorsUnsafe }, lines: lines2(D.steps.found) },
    // The thief runs up the stair. Keep the old locations for saves on either side.
    { id: 'thief', type: 'scene', ...vault, hint: chase, lines: lines2(sparrow ? D.steps.sparrow : D.steps.thief) },
    { id: 'fight', type: 'boss', boss: 'vault-thief', at: 'aerarium-stair', sparrow, hint: chase, xp: { Brawling: 200 } },
    // Phase 3: the drain, the missing clerk and the choice.
    { id: 'drain', type: 'scene', ...vault, hint: H.drain, lines: lines2(D.steps.drain) },
    { id: 'missed', type: 'talk', ...vault, hint: H.choice, lines: lines2(D.steps.missed) },
    {
      id: 'aquila',
      type: 'choose',
      ...vault,
      hint: H.choice,
      prompt: D.choice.prompt,
      options: D.choice.options.map((o) => ({ id: o.id, label: o.label, flags: o.flag, rep: o.rep, reply: lines2([...o.reply, ['narrator', o.after]]) })),
    },
    { id: 'history', type: 'card', kind: 'page', ...vault, title: 'History', text: D.history },
  ],
  rewards: { xp: { Scribing: 6000, Streetwise: 4000, Oratory: 2000 }, gold: 350, papers: ['centurion-tally'] },
  milestone: day(4, 3),
  close: D.close,
  page: D.commentarii,
})

// =====================================================================================
// M2 (W7 wiring): Ink and Wax 1.4 Letters for Formiae, 1.5 The Bearers' Strike, 1.6 The
// Auction of the Absent, 1.8 Under Lepidus. Every word from quests/text-ink2.js (W2; W7's
// connective lines are text.wiring); the mini-games are W5's (ink2-games.js); numbers from
// docs/PROGRESSION.md "Numbers for M2" §4 and docs/progression/quests.csv. Fights (Bassus on
// the Appian Way, the Red crew at the litters), the oven and the Muster drill are bosses
// registered by ink2-view.js; cutscenes are cutscene.js. 1.7 The Doors of Saturn is W6's (above).
// =====================================================================================
import { registerMinigame } from '../src/game/registry.js'
import { ink2Games, defaults as gameDefaults } from '../src/minigames/ink2-games.js'

const X = T2.wiring
const d2 = (d) => day(d.month, d.day)
// [castKey, line] pairs from text-ink2.js, with display names (Lucius's lines show as his replies).
const who2 = (k) => (k === 'lucius' ? 'Lucius' : k === 'narrator' ? X.narrator : T2Cast(k))
const T2Cast = (k) => {
  const n = cast2[k]?.name || k
  return n[0].toUpperCase() + n.slice(1)
}
export const lines7 = (list = []) => list.map(([k, line]) => [who2(k), line])
const card2 = ([title, ...rest], date) => ({ type: 'card', title, text: rest.join('\n'), date })
const flagLines = (flag, byValue, replace = false) => ({ flag, replace, lines: Object.fromEntries(Object.entries(byValue).map(([k, v]) => [k, lines7(v)])) })
// A letter of introduction (§7.4, a minor one: 500 XP to a skill, the player's choice).
// Each quest's own favour (W10: X.intros[quest]); the same 500 XP to a skill of the player's choice.
const intro = (hint, quest) => {
  const t = X.intros?.[quest] || X.intro
  return { id: 'intro', type: 'choose', hint, prompt: t.prompt, options: t.options.map((o) => ({ id: o.id, label: o.label, xp: { [o.skill]: 500 } })) }
}

// ---- Places (registry.js; open ground, routed from Flavia's office: tests/m2-wiring.test.js).
export const ink2Places = {
  'porta-capena': { name: 'Porta Capena · the Appian Way', x: 150, z: 445 },
  'eros-desk': { name: 'Eros, at Aquila’s house', x: -55, z: -121 },
  'litter-rank': { name: 'The litters on the Palatine slope', x: 40, z: 110 },
  'auction-spear': { name: 'The spear by the Rostra', x: 6, z: -25 },
  'praetor-table': { name: 'The praetor’s table', x: -14, z: -28 },
  'sublician-bank': { name: 'The Tiber, below the Aemilian bridge', x: -205, z: 230 },
  'clerks-table': { name: 'The clerks’ table · Aerarium', x: -44, z: -4 },
}
// (Moved first, in the list itself: the desks, the people and the pins of ink2-view.js are set from it.)
for (const [id, spec] of Object.entries(ink2Places)) registerPlace(id, { radius: 1.5, ...Object.assign(lay(spec), moved('place:' + id)) })

// ---- Papers (Journal → Papers). marginNotes is the first Knot paper (knot: true).
export const paperIds2 = {
  formiaeReceipt: 'formiae-receipt',
  greekCopy: 'greek-copy',
  dolphinPage: 'dolphin-page',
  corneliaLetter: 'cornelia-letter',
  bearersContract: 'bearers-contract',
  companyReceipt: 'company-receipt',
  pacciusPlea: 'paccius-plea',
  marginNotes: 'margin-notes',
}
for (const [key, id] of Object.entries(paperIds2)) {
  const p = T2.papers[key]
  registerPaper(id, { name: p.title, kind: p.kind[0].toUpperCase() + p.kind.slice(1) + ' · ' + p.from, date: p.date, text: p.text.join('\n'), note: p.note, knot: !!p.knot })
}

// ---- W5's games for the runner. The road takes a ration from the bag once (W4 USES: +1 hard
// run for the horse, "and in you"); the auction is cut to five lots (Cameron: shorter).
registerAll2()
// TODO (guidance): call guide() from W5's games once guide.js / guide-ui.js merge into m2 (docs/QUESTS.md).
function registerAll2() {
  for (const [id, impl] of Object.entries(ink2Games)) registerMinigame(id, impl)
  // 1.7 (W6's steps) passes the fallback games' data shapes (doors-games.js). W5's games win the
  // registry (this module loads before aerarium-view.js), so adapt: W5's own defaults are built from
  // the same text, and the count's soldier watches the place the hide step kept (doorsSpot).
  // In 1.7 a found ledger is not a loss: W6's story goes on (the soldiers find it later, the 'found'
  // branch), so W5's 'found' ends the game as played (data.foundPlays), keeping the place (flags.place, W6 keep).
  registerMinigame('hide', { ...ink2Games.hide, create: (opts = {}) => ink2Games.hide.create({ ...opts, data: { ...w5Data(opts.data, 'places', 'x'), foundPlays: true } }) })
  registerMinigame('inventory', {
    ...ink2Games.inventory,
    create: (opts = {}) => ink2Games.inventory.create({ ...opts, data: { ...w5Data(opts.data, 'lines', 'units'), spot: doorsSpot(opts.s) } }),
  })
  registerMinigame('formiae-road', {
    ...ink2Games.road,
    create(opts = {}) {
      const s = opts.s
      const ration = !!s && (s.flags?.['formiae-ration'] || (s.bag?.ration > 0 && takeRation(s)))
      return ink2Games.road.create({ ...opts, data: { ...opts.data, stamina: gameDefaults.road.stamina + (ration ? 1 : 0) } })
    },
  })
}
// Keep only the keys W5's game understands: a list whose items lack W5's field is the fallback's shape.
function w5Data(data, list, field) {
  if (!data) return { xp: 0 }
  const out = { xp: 0 }
  if (Array.isArray(data[list]) && data[list][0]?.[field] !== undefined) out[list] = data[list]
  if (data.help) out.help = data.help
  return out
}
// Where 1.7's hide step put the ledger (W6 keep: 'place'), as W5's count wants it: { name, x, y }.
export function doorsSpot(s) {
  const id = s?.quests?.doors?.flags?.hide
  const p = gameDefaults.hide.places.find((x) => x.id === id)
  return p ? { name: p.name.charAt(0).toLowerCase() + p.name.slice(1), x: p.x, y: p.y } : { ...gameDefaults.inventory.spot }
}
function takeRation(s) {
  if (!--s.bag.ration) delete s.bag.ration
  ;(s.flags ??= {})['formiae-ration'] = true
  return true
}
export const auctionLots = ['lamp', 'bed', 'wine', 'share', 'flats']
export const auctionData = { xp: 0, lots: gameDefaults.auction.lots.filter((l) => auctionLots.includes(l.id)) }

// ---- Cutscene shots (cutscene.js): camera moves round the beat's place.
// M2-W10 (the blind review): each beat is staged where its camera looks (cutscene-set.js): the Appian
// Way and its tombs (the game's road runs south-east to the arch it calls the Porta Capena, at
// 638, 971: geography.js), Bassus and his two in the road at dusk, the Red crew on the slope, the receipt on a
// trestle. Shots are kept out of walls at play time (cutscene.js resolveShots).
const APPIA = { x: city(422), z: city(670), yaw: 0.71 } // on the Via Appia, by the Appian tombs (world.js), ~400 m out
const AWAY = APPIA.yaw + Math.PI // looking back up the road towards Rome
const road = { r: 20, h: 8, from: AWAY, turn: 0.5, r2: 13, h2: 4.5, aimY: 1 }
// (On the bigger map the gate that drips stands there itself: great.js mark129. Seen from the city, out along the road.)
const gate = SCALE === 1
  ? { x: city(638), z: city(971), r: 34, h: 10, from: AWAY + 0.5, turn: 0.4, r2: 25, h2: 7, aimY: 4 }
  : { x: 266.5, z: 566.8, r: 21, h: 4.6, from: 1.149 + Math.PI + 0.32, turn: -0.22, r2: 15, h2: 3, aimY: 5.6 }
const close = { r: 9, h: 4, from: 0.4, turn: 0.5, aimY: 1.4 }
const stages = {
  depart: { at: APPIA, yaw: APPIA.yaw, set: 'appia', cast: [['hero', 0.6, -4]] },
  tombs: {
    at: APPIA,
    yaw: APPIA.yaw,
    set: 'appia',
    cast: [['hero', 0, -3], ['milonian', 0, 3], ['clodian', -1.5, 3.6], ['looter', 1.6, 3.4]],
  },
  // Thirty men on the kerb by nine litters (ink2-view.js draws three litters and Bithus).
  street: { at: ink2PlacesXZ('litter-rank'), cast: [-5.5, -3.2, -0.6, 1.9, 4.4, 6.2].map((dx, i) => ['porter', dx, 4.6 + (i % 2) * 0.5]) },
  // Four of Ursus's Red crew coming down the slope.
  crew: { at: ink2PlacesXZ('litter-rank'), cast: [['clodian', -2, -6], ['milonian', -0.6, -6.8], ['clodian:2', 0.9, -6.4], ['looter', 2.3, -7]] },
  receipt: { at: ink2PlacesXZ('auction-spear', -4, 3.2), yaw: 0.2, set: 'receipt' },
  river: { at: ink2PlacesXZ('sublician-bank', 0.8, 0.8) },
}
function ink2PlacesXZ(id, dx = 0, dz = 0) {
  return { x: ink2Places[id].x + dx, z: ink2Places[id].z + dz }
}

const F = T2.formiae,
  B = T2.bearers,
  A = T2.auction,
  L = T2.lepidus
export const quests2 = [
  {
    id: 'formiae',
    chapter: 2,
    series: 'ink',
    tier: 'Miles',
    name: F.title,
    date: d2(F.date),
    requires: { quests: ['open-door'], feud: 1 },
    steps: [
      { id: 'card', ...card2(F.card, d2(F.date)) },
      { id: 'brief', type: 'talk', npc: 'eques', hint: X.formiae.hints.brief, lines: lines7(F.steps.brief) },
      { id: 'aquila', type: 'talk', npc: 'aquila-saturn', hint: X.formiae.hints.aquila, lines: lines7(F.steps.aquila) },
      { id: 'depart', type: 'cutscene', at: 'porta-capena', hint: X.formiae.hints.road, title: F.title, lines: lines7(X.formiae.depart), stage: stages.depart, shots: [gate, road, { ...road, from: APPIA.yaw + 0.5, r: 16, r2: 11, h: 6, h2: 3.5 }] },
      { id: 'road', type: 'minigame', game: 'formiae-road', at: 'porta-capena', skill: 'Oratory', hint: F.steps.roadHelp, data: { xp: 0 }, xp: { Oratory: 150, Streetwise: 150, Athletics: 100 }, lose: lines7([['narrator', F.road.events[0].outcome.lose]]) },
      { id: 'inn', type: 'scene', hint: X.formiae.hints.inn, lines: lines7(F.steps.inn) },
      { id: 'villa', type: 'scene', hint: X.formiae.hints.villa, lines: lines7(F.steps.villa) },
      { id: 'tombs', type: 'cutscene', at: 'porta-capena', light: 'dusk', hint: X.formiae.hints.ambush, title: X.formiae.ambush.foes[0], lines: lines7(X.formiae.ambush.intro), stage: stages.tombs, shots: [{ r: 10, h: 3.6, from: AWAY + 0.3, turn: -0.3, r2: 7.5, h2: 2.6, aimY: 1.3 }, { r: 7, h: 2.6, from: APPIA.yaw - 0.25, turn: 0.2, r2: 5.5, h2: 2.2, aimY: 1.4 }] },
      { id: 'ambush', type: 'boss', boss: 'quest-fight', at: 'porta-capena', light: 'dusk', hint: X.formiae.hints.ambush, data: { fight: 'ambush' } },
      { id: 'eros', type: 'talk', at: 'eros-desk', hint: X.formiae.hints.eros, lines: lines7(F.steps.eros) },
      { id: 'cipher', type: 'minigame', game: 'greek', at: 'eros-desk', skill: 'Scribing', hint: X.formiae.hints.cipher, data: { xp: 0 }, xp: { Scribing: 300 }, lose: lines7(F.steps.cipherWrong) },
      { id: 'decoded', type: 'scene', at: 'eros-desk', lines: lines7(F.steps.decoded) },
      intro(X.formiae.hints.intro, 'formiae'),
    ],
    // M2 model: top of the Miles band; minor introduction (the intro step, 500 to a skill).
    rewards: { xp: { Scribing: 1200, Streetwise: 600, Oratory: 500, Athletics: 200 }, gold: 60, papers: [paperIds2.formiaeReceipt, paperIds2.greekCopy, paperIds2.dolphinPage], unlocks: ['clerks'] },
    milestone: d2(F.date),
    close: F.close,
    page: F.commentarii,
  },
  {
    id: 'bearers',
    chapter: 2,
    series: 'ink',
    tier: 'Miles',
    name: B.title,
    date: d2(B.date),
    requires: { quests: ['open-door'], skills: { Oratory: 12 } },
    steps: [
      { id: 'card', ...card2(B.card, d2(B.date)) },
      { id: 'street-cut', type: 'cutscene', at: 'litter-rank', hint: X.bearers.hints.street, title: B.title, lines: lines7([B.steps.street[0], ['narrator', B.card[1]]]), stage: stages.street, shots: [{ r: 14, h: 6, from: Math.PI - 0.3, turn: 0.6, r2: 10, h2: 3.6, aimY: 1.2, aim: { x: ink2Places['litter-rank'].x, z: ink2Places['litter-rank'].z + 3 } }] },
      { id: 'street', type: 'talk', at: 'litter-rank', hint: X.bearers.hints.street, lines: lines7(B.steps.street.slice(1)) },
      { id: 'stewards', type: 'talk', at: 'litter-rank', hint: X.bearers.hints.stewards, lines: lines7(B.steps.stewards), byFlag: flagLines('gang', B.consequences.gang) },
      { id: 'economics', type: 'scene', at: 'litter-rank', lines: lines7(B.steps.economics) },
      { id: 'deal', type: 'minigame', game: 'bearers', at: 'litter-rank', skill: 'Oratory', hint: X.bearers.hints.deal, data: { xp: 0 }, xp: { Oratory: 300, Streetwise: 100 }, lose: lines7(B.steps.deadlock) },
      { id: 'dealt', type: 'scene', at: 'litter-rank', lines: lines7(B.steps.deal) },
      { id: 'crew-cut', type: 'cutscene', at: 'litter-rank', hint: X.bearers.hints.crew, title: X.bearers.crew.foes[0], lines: lines7(X.bearers.crew.intro), stage: stages.crew, shots: [{ ...close, from: 0.3, aim: { x: ink2Places['litter-rank'].x, z: ink2Places['litter-rank'].z - 4 } }, { r: 7, h: 3, from: Math.PI - 0.3, turn: 0.3, aimY: 1.4 }] },
      { id: 'crew', type: 'boss', boss: 'quest-fight', at: 'litter-rank', hint: X.bearers.hints.crew, data: { fight: 'crew' } },
      { id: 'after', type: 'scene', at: 'litter-rank', hint: X.bearers.hints.after, lines: lines7(B.steps.after) },
      intro(X.bearers.hints.intro, 'bearers'),
    ],
    rewards: { xp: { Oratory: 1500, Streetwise: 1000 }, gold: 60, papers: [paperIds2.bearersContract], unlocks: ['litters'] },
    milestone: d2(B.date),
    close: B.close,
    hook: X.bearers.network,
    page: B.commentarii,
  },
  {
    id: 'auction',
    chapter: 2,
    series: 'ink',
    tier: 'Optio',
    name: A.title,
    date: d2(A.date),
    requires: { quests: ['formiae'], skills: { Scribing: 20 } },
    steps: [
      { id: 'card', ...card2(A.card, d2(A.date)) },
      { id: 'brief', type: 'talk', npc: 'aquila-saturn', hint: X.auction.hints.brief, lines: lines7(A.steps.brief) },
      { id: 'spear', type: 'cutscene', at: 'auction-spear', hint: X.auction.hints.spear, title: A.title, lines: lines7(X.auction.spear), shots: [{ r: 11, h: 4.5, from: 3.6, turn: 0.5, r2: 7, h2: 2.8, aimY: 1.6 }, { r: 5, h: 2.4, from: 3.2, turn: 0.25, aimY: 1.7, x: ink2Places['auction-spear'].x + 0.6, z: ink2Places['auction-spear'].z - 1.4 }] },
      { id: 'crowd', type: 'talk', at: 'auction-spear', hint: X.auction.hints.crowd, lines: lines7(A.steps.crowd) },
      { id: 'spot', type: 'minigame', game: 'auction', at: 'auction-spear', skill: 'Streetwise', hint: X.auction.hints.spot, data: auctionData, xp: { Streetwise: 600, Oratory: 300 }, lose: lines7(A.steps.spotWrong) },
      { id: 'caught', type: 'scene', at: 'auction-spear', lines: lines7(A.steps.caught) },
      { id: 'company', type: 'talk', at: 'auction-spear', hint: X.auction.hints.company, lines: lines7(A.steps.company), byFlag: flagLines('tribunes', A.consequences.tribunes) },
      { id: 'initials', type: 'cutscene', at: 'auction-spear', hint: X.auction.hints.initials, title: T2.papers.companyReceipt.title, lines: lines7(A.steps.initials), stage: stages.receipt, shots: [{ r: 1.6, h: 2.3, from: 0.2, turn: 0.3, r2: 1.1, h2: 1.9, aimY: 0.9 }], xp: { Scribing: 400 } },
      intro(X.auction.hints.intro, 'auction'),
    ],
    rewards: { xp: { Scribing: 3000, Streetwise: 2000, Oratory: 1000 }, gold: 150, papers: [paperIds2.companyReceipt], unlocks: ['auctions'] },
    milestone: d2(A.date),
    close: A.close,
    page: A.commentarii,
  },
  {
    id: 'lepidus',
    chapter: 2,
    series: 'ink',
    tier: 'Optio',
    name: L.title,
    date: d2(L.date),
    requires: { quests: ['doors'] },
    steps: [
      { id: 'card', ...card2(L.card, d2(L.date)) },
      { id: 'office', type: 'talk', at: 'praetor-table', hint: X.lepidus.hints.office, lines: lines7(L.steps.office) },
      // keep: where the clerk's plea went (ink2-games petitions flags.clerk); the close reads it.
      { id: 'sort', type: 'minigame', game: 'petitions', at: 'praetor-table', skill: 'Scribing', hint: X.lepidus.hints.sort, data: { xp: 0 }, keep: 'clerk', xp: { Scribing: 900 }, lose: lines7(L.steps.sortWrong) },
      { id: 'praetor', type: 'talk', at: 'praetor-table', hint: X.lepidus.hints.praetor, lines: lines7(L.steps.praetor) },
      { id: 'river', type: 'cutscene', at: 'sublician-bank', hint: X.lepidus.hints.river, title: L.title, lines: lines7([L.steps.river[0], ...X.lepidus.bank]), stage: stages.river, shots: [{ r: 14, h: 6, from: -2.2, turn: 0.5, r2: 9, h2: 4, aimY: 0.4 }, { r: 5, h: 2.6, from: -1.6, turn: 0.4, r2: 3.6, h2: 2, aimY: 0.3 }] },
      { id: 'paccius', type: 'talk', at: 'sublician-bank', hint: X.lepidus.hints.river, lines: lines7(L.steps.river.slice(1)), byFlag: flagLines('aquila', L.consequences.aquila) },
      { id: 'ring', type: 'talk', at: 'praetor-table', hint: X.lepidus.hints.ring, lines: lines7(L.steps.ring), flags: { title: 'scriba' } },
      { id: 'notes', type: 'talk', npc: 'hilarus', hint: X.lepidus.hints.notes, lines: lines7(L.steps.notesCovered), byFlag: flagLines('aquila', { named: L.steps.notesNamed, covered: L.steps.notesCovered }, true) },
    ],
    rewards: { xp: { Scribing: 2500, Oratory: 2000 }, gold: 150, papers: [paperIds2.pacciusPlea, paperIds2.marginNotes], kit: ['scribaring'] },
    milestone: d2(L.date),
    // Three endings: where Lucius filed Paccius's plea (routine is the spec's line).
    close: (s) => {
      const pile = s.quests?.lepidus?.flags?.sort
      return L.closes[pile === 'routine' || pile === 'urgent' ? pile : pile ? 'other' : 'routine']
    },
    page: L.commentarii,
  },
]
quests.push(...quests2)
