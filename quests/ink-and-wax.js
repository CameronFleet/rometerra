// M1 W6a: the opening and Ink and Wax 1.1–1.3 (docs/BUILD-PLAN-M1.md beats 0, 1, 3, 4, 5).
// Every word comes from text-slice.js (W3); numbers from docs/PROGRESSION.md
// "Numbers for the M1 slice". People and places are world.js sites (hilarus, rex,
// aquila, aquila-saturn, murrius, mettius, septimus; the Forum's rostra).
// The Hearth quests (birds, beans) live in quests/hearth.js (W6b).
import { day } from '../calendar.js'
import { registerPaper, registerPlace } from '../registry.js'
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
for (const [id, spec] of Object.entries(warningPlaces)) registerPlace(id, { radius: 1.5, ...spec })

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
      { id: 'copy', type: 'minigame', game: 'copy', at: 'aquila-saturn', skill: 'Scribing', hint: W.sevenCopies.hints.copy, data: decreeCopy, lose: T.morningCall.steps.copyCold },
      { id: 'post', type: 'minigame', game: 'posting', at: 'rostra', skill: 'Streetwise', hint: W.sevenCopies.hints.post, xp: { Streetwise: 150, Brawling: 60 }, lose: lines([['tough', T.sevenCopies.steps.runBarks.tough.at(-1)]]) },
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
