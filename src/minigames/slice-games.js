// M1 slice mini-games (Ink and Wax 1.1–1.3, Hearth 3.3–3.4). Pure state
// machines in the minigames.js pattern: no DOM, no clock and no Math.random
// unless injected, so tests can play them frame by frame. Drawing and input
// live in slice-games-ui.js, which reuses minigames-ui.js's play().
//
// create(id, { level, random, data }) -> state; tick(state, dt); input(state, cmd, ...args)
// result(state) -> { won, quality 0–1, xp, flags }. state.status is 'play', 'won' or 'lost'.
// Untimed games have time = limit = Infinity. Words, names and numbers come in
// through `data` (merged over `defaults[id]`), so the quest text can feed them.
//
// Unlike the street events, these are quest steps: a higher level in the
// game's skill makes them gentler (more slips allowed, slower wax, more hints).

const clamp = (v, a, b) => Math.max(a, Math.min(b, v))
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y)
// 0 at level 1, 1 at level 20 and above.
export const easeOf = (level = 1) => clamp((level - 1) / 19, 0, 1)
// Level bands of five: 1–4 → 0, 5–9 → 1, 10–14 → 2, ...
export const bandOf = (level = 1) => Math.floor(Math.max(1, level) / 5)

// ---------------------------------------------------------------- data
export const defaults = {
  salutatio: {
    xp: 60,
    patron: 'Aquila',
    rule: 'Senators and knights first. Friends with a letter second. Clients in a clean toga wait. No toga, no entry.',
    groups: [
      { id: 'first', label: 'First' },
      { id: 'second', label: 'Second' },
      { id: 'wait', label: 'Wait' },
      { id: 'away', label: 'Away' },
    ],
    // look: toga 'broad' (senator's wide stripe) | 'narrow' (knight's stripe) | 'plain' | 'none' (tunic only);
    // ring 'gold' | 'iron' | ''; letter true/false. clues are shown on the card; why is the doorman's reply.
    callers: [
      { name: 'Marcus', look: { toga: 'broad', ring: 'gold' }, clues: ['Broad purple stripe', 'Gold ring'], group: 'first', why: 'A senator does not wait on a step.' },
      { name: 'Gaius', look: { toga: 'narrow', ring: 'gold' }, clues: ['Narrow purple stripe', 'Gold ring'], group: 'first', why: 'A knight goes in with the first.' },
      { name: 'Publius', look: { toga: 'narrow', ring: 'gold', letter: true }, clues: ['Narrow stripe', 'Gold ring', 'Carries a letter'], group: 'first', why: 'His rank gets him in. The letter is for show.' },
      { name: 'Sextus', look: { toga: 'plain', ring: 'iron', letter: true }, clues: ['Plain toga', 'Iron ring', 'Letter from the master’s friend'], group: 'second', why: 'A friend’s letter buys the second door.' },
      { name: 'Quintus', look: { toga: 'plain', letter: true }, clues: ['Plain toga', 'Letter sealed in Capua'], group: 'second', why: 'He has a letter. Second.' },
      { name: 'Decimus', look: { toga: 'plain', ring: 'iron' }, clues: ['Clean toga', 'Iron ring', 'No letter'], group: 'wait', why: 'A client. He waits in the hall like the rest.' },
      { name: 'Aulus', look: { toga: 'plain' }, clues: ['Clean toga', 'Nothing in his hands'], group: 'wait', why: 'A client in a good toga waits.' },
      { name: 'Tertius', look: { toga: 'none' }, clues: ['Tunic only', 'A jar of wine for the master'], group: 'away', why: 'No toga, no entry, wine or no wine.' },
      { name: 'Hermon', look: { toga: 'none', ring: 'gold' }, clues: ['Tunic only', 'A heavy gold ring', 'A merchant’s purse'], group: 'away', why: 'Gold on his finger, but no toga on his back.' },
    ],
    self: {
      prompt: 'And you, Lucius? Where do you stand?',
      options: [
        { group: 'first', reason: 'My father was a scriba', reply: 'The doorman laughs. “So was mine.”' },
        { group: 'second', reason: 'I carry a letter for Aquila', ok: true, reply: 'He weighs the seal and waves you to the second door.' },
        { group: 'wait', reason: 'I am his client', reply: '“You are not on my list, boy.”' },
        { group: 'away', reason: 'I will come back tomorrow', reply: 'And let the letter go stale on the step?' },
      ],
    },
  },
  copy: {
    xp: 50,
    // The model letter. `odd` is the line in a different hand (-1 for none).
    lines: ['AQVILA SAL', 'CRAS VENI', 'NIHIL DEBES', 'VALE'],
    odd: 2,
    noticed: 'That line is in another hand.',
  },
  posting: {
    xp: 55,
    need: 7,
    seconds: 70,
    // Field is 1.4 wide by 1 deep, top-down, north at the top.
    boards: [
      { name: 'Curia', x: 0.28, y: 0.12 },
      { name: 'Comitium', x: 0.62, y: 0.12 },
      { name: 'Aemilia', x: 1.05, y: 0.12 },
      { name: 'Rostra', x: 0.3, y: 0.42 },
      { name: 'Lacus Curtius', x: 0.66, y: 0.46 },
      { name: 'Regia', x: 1.24, y: 0.45 },
      { name: 'Saturn', x: 0.3, y: 0.86 },
      { name: 'Sempronia', x: 0.66, y: 0.86 },
      { name: 'Castor', x: 1.1, y: 0.84 },
    ],
    crowds: [
      { x: 0.66, y: 0.46, r: 0.17 },
      { x: 0.48, y: 0.68, r: 0.11 },
    ],
    // Aquila's desk, where fresh copies wait. Lucius starts there.
    desk: { x: 0.07, y: 0.63 },
    toughs: [
      { x: 1.38, y: 0.04, at: 3 },
      { x: 1.38, y: 0.96, at: 7 },
      { x: 1.38, y: 0.5, at: 11 },
    ],
  },
  count: {
    xp: 80,
    // kind: 'bar' | 'ingot' | 'sack'. Exactly one line should have actual < ledger.
    lines: [
      { label: 'Gold bars', kind: 'bar', ledger: 12, actual: 12 },
      { label: 'Silver bars', kind: 'bar', ledger: 16, actual: 16 },
      { label: 'Sacks of denarii', kind: 'sack', ledger: 14, actual: 14 },
      { label: 'Spanish silver', kind: 'ingot', ledger: 15, actual: 12 },
      { label: 'Bronze ingots', kind: 'ingot', ledger: 10, actual: 10 },
      { label: 'Sacks of gold coin', kind: 'sack', ledger: 8, actual: 8 },
      { label: 'Sacks of victoriati', kind: 'sack', ledger: 11, actual: 11 },
    ],
    found: 'The ledger says more than the room holds. Nobody has touched it yet.',
  },
  chickens: {
    xp: 70,
    suspects: [
      { id: 'gnaeus', name: 'Gnaeus' },
      { id: 'mopsus', name: 'Mopsus' },
      { id: 'statius', name: 'Statius' },
      { id: 'fabia', name: 'Fabia' },
      { id: 'titus', name: 'Titus' },
    ],
    coops: [
      { id: 'A', name: 'A', birds: 'white' },
      { id: 'B', name: 'B', birds: 'speckled' },
      { id: 'C', name: 'C', birds: 'black' },
    ],
    evidence: [
      { kind: 'sign', text: 'The augur’s rule: a bird counts only if it slept under his seal and has eaten nothing since sunset.' },
      { kind: 'sign', text: 'Coop B (speckled hens): crumbs of barley cake in the straw. The hens are fat and sleepy.' },
      { kind: 'sign', text: 'Coop C (black hens): the augur’s seal is broken. The trough inside is wet.' },
      { kind: 'sign', text: 'Coop A (white hens): seal whole. The hens peck at the bars when anyone comes near.' },
      { kind: 'sign', text: 'A speckled feather is caught in a sandal strap dropped by the gate.' },
      { kind: 'sign', text: 'The key to coops A and B hangs on Gnaeus’s belt. Coop C has no lock, only the seal.' },
      { who: 'Gnaeus, the pullarius', text: '“The key never left my belt. I slept across the door all night.”' },
      { who: 'Mopsus, his boy', text: '“Gnaeus snored from the second watch. I broke the seal on C, but only to give the black hens water. Water isn’t food!”' },
      { who: 'Statius, the rival pullarius', text: '“I was at home with my wife all night. I never came near the coops.”' },
      { who: 'Fabia, who sells grain', text: '“After dark I sold a barley cake to a man in a pullarius’s cap. Not to a boy.”' },
      { who: 'Titus, at the gate', text: '“One man came through after dark: Statius. He said he’d left his sandals. He went home barefoot.”' },
    ],
    answer: { feeder: 'statius', coop: 'A' },
    wrong: {
      feeder: 'The augur folds his arms. “And the barley cake? And the feather?”',
      coop: 'The augur shakes his head. “Those birds do not count. Read my rule again.”',
    },
    hints: [
      'Only a bird that slept under the seal and has not eaten counts. Which coops fail that?',
      'The feather is speckled. Whose coop has speckled hens, and who passed the gate?',
      'Statius says he was home. Titus says otherwise.',
    ],
    omen: 'Tripudium solistimum! The grain falls from their beaks.',
  },
  rite: {
    xp: 65,
    rounds: 9,
    bpm: 76,
    words: ['Haec ego mitto; his redimo meque meosque fabis.', 'Manes exite paterni!'],
  },
}

// ---------------------------------------------------------------- salutatio
// The doorman sorts the callers by rank; Lucius sorts them for him, then has
// to name his own place and the reason for it. Mistakes cost standing.
const salutatio = {
  skill: 'Oratory',
  init(st, d) {
    // The crowd jostles into a different order each morning.
    st.callers = d.callers.map((c) => ({ ...c, placed: '' }))
    for (let i = st.callers.length - 1; i > 0; i--) {
      const j = Math.floor(st.rand() * (i + 1))
      ;[st.callers[i], st.callers[j]] = [st.callers[j], st.callers[i]]
    }
    st.groups = d.groups
    st.options = d.self.options
    st.sel = 0
    st.phase = 'sort'
    st.need = st.callers.length + 1
    st.maxMisses = 3 + Math.round(2 * st.ease)
    st.hints = Math.min(3, 1 + bandOf(st.level))
    st.used = 0
    st.reply = ''
    st.choice = -1
  },
  tick() {},
  input(st, cmd, a) {
    if (st.phase === 'self') {
      const o = st.options[a]
      if (cmd !== 'choose' || !o) return
      st.reply = o.reply || ''
      if (o.ok) {
        st.score++
        st.choice = a
        st.last = 'admitted'
        st.status = 'won'
      } else {
        st.misses++
        st.last = 'wrong'
      }
      return
    }
    if (cmd === 'inspect') {
      if (st.callers[a] && !st.callers[a].placed) {
        st.sel = a
        st.last = 'inspect'
        st.reply = ''
      }
      return
    }
    const c = st.callers[st.sel]
    if (!c || c.placed) return
    if (cmd === 'assign') {
      if (!st.groups.some((g) => g.id === a)) return
      if (c.group === a) this.place(st, c, 'right')
      else {
        st.misses++
        st.last = 'wrong'
        st.reply = c.why || 'The doorman shakes his head.'
      }
    } else if (cmd === 'hint' && st.hints > 0) {
      st.hints--
      st.used++
      this.place(st, c, 'hint')
    }
  },
  place(st, c, last) {
    c.placed = c.group
    st.score++
    st.last = last
    st.reply = c.why || ''
    st.sel = st.callers.findIndex((k) => !k.placed)
    if (st.sel < 0) {
      st.phase = 'self'
      st.last = 'self'
    }
  },
  quality: (st) => clamp(1 - st.misses / st.maxMisses - 0.1 * st.used, 0, 1),
  // Guidance (see docs/QUESTS.md "Mini-game guidance"): the door the selected caller belongs at,
  // or the right place for Lucius himself.
  wrongs: ['wrong'],
  nextHint(st) {
    if (st.phase === 'self') {
      const i = st.options.findIndex((o) => o.ok)
      return i < 0 ? null : { id: 'option ' + i, kind: 'tap' }
    }
    const c = st.callers[st.sel]
    return c && !c.placed ? { id: 'group ' + c.group, kind: 'tap', from: 'caller ' + st.sel } : null
  },
  why(st) {
    const c = st.callers[st.sel]
    return c ? 'Tap ' + st.groups.find((g) => g.id === c.group).label + ' for ' + c.name + '. ' + (c.because || c.why || '') : ''
  },
}

// ---------------------------------------------------------------- copy
// Trace each line of the letter on warm wax before it sets. One line of the
// model is in a different hand: tap it to notice.
// A stroke font for the 23-letter Latin alphabet: strokes are polylines in a
// cell one unit high (y down), `w` units wide.
const arc = (cx, cy, rx, ry, a0, a1, n = 10) =>
  Array.from({ length: n + 1 }, (_, i) => {
    const a = ((a0 + ((a1 - a0) * i) / n) * Math.PI) / 180
    return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)]
  })
export const glyphs = {
  A: { w: 0.7, s: [[[0, 1], [0.35, 0], [0.7, 1]], [[0.16, 0.6], [0.54, 0.6]]] },
  B: { w: 0.62, s: [[[0, 1], [0, 0]], [[0, 0], [0.32, 0], ...arc(0.32, 0.25, 0.24, 0.25, -90, 90, 8), [0, 0.5]], [[0, 0.5], [0.36, 0.5], ...arc(0.36, 0.75, 0.26, 0.25, -90, 90, 8), [0, 1]]] },
  C: { w: 0.72, s: [arc(0.4, 0.5, 0.38, 0.5, -40, -320, 14)] },
  D: { w: 0.7, s: [[[0, 0], [0, 1]], [[0, 0], [0.22, 0], ...arc(0.22, 0.5, 0.46, 0.5, -90, 90, 12), [0, 1]]] },
  E: { w: 0.56, s: [[[0.56, 0], [0, 0], [0, 1], [0.56, 1]], [[0, 0.5], [0.44, 0.5]]] },
  F: { w: 0.54, s: [[[0.54, 0], [0, 0], [0, 1]], [[0, 0.5], [0.42, 0.5]]] },
  G: { w: 0.78, s: [arc(0.4, 0.5, 0.38, 0.5, -40, -320, 14), [[0.46, 0.58], [0.76, 0.58], [0.76, 0.95]]] },
  H: { w: 0.62, s: [[[0, 0], [0, 1]], [[0.62, 0], [0.62, 1]], [[0, 0.5], [0.62, 0.5]]] },
  I: { w: 0.08, s: [[[0.04, 0], [0.04, 1]]] },
  K: { w: 0.6, s: [[[0, 0], [0, 1]], [[0.56, 0], [0, 0.56]], [[0.16, 0.42], [0.6, 1]]] },
  L: { w: 0.5, s: [[[0, 0], [0, 1], [0.5, 1]]] },
  M: { w: 0.82, s: [[[0, 1], [0.08, 0], [0.41, 0.76], [0.74, 0], [0.82, 1]]] },
  N: { w: 0.62, s: [[[0, 1], [0, 0], [0.62, 1], [0.62, 0]]] },
  O: { w: 0.8, s: [arc(0.4, 0.5, 0.4, 0.5, -90, 270, 18)] },
  P: { w: 0.58, s: [[[0, 1], [0, 0], [0.32, 0], ...arc(0.32, 0.25, 0.26, 0.25, -90, 90, 8), [0, 0.5]]] },
  Q: { w: 0.86, s: [arc(0.4, 0.5, 0.4, 0.5, -90, 270, 18), [[0.48, 0.76], [0.86, 1.04]]] },
  R: { w: 0.62, s: [[[0, 1], [0, 0], [0.32, 0], ...arc(0.32, 0.25, 0.26, 0.25, -90, 90, 8), [0, 0.5]], [[0.24, 0.5], [0.62, 1]]] },
  S: { w: 0.58, s: [[...arc(0.29, 0.25, 0.27, 0.25, -20, -270, 9), ...arc(0.29, 0.75, 0.27, 0.25, -90, 160, 9).slice(1)]] },
  T: { w: 0.62, s: [[[0, 0], [0.62, 0]], [[0.31, 0], [0.31, 1]]] },
  V: { w: 0.64, s: [[[0, 0], [0.32, 1], [0.64, 0]]] },
  X: { w: 0.6, s: [[[0, 0], [0.6, 1]], [[0.6, 0], [0, 1]]] },
  Y: { w: 0.6, s: [[[0, 0], [0.3, 0.5], [0.6, 0]], [[0.3, 0.5], [0.3, 1]]] },
  Z: { w: 0.6, s: [[[0, 0], [0.6, 0], [0, 1], [0.6, 1]]] },
}
const GAP = 0.24,
  SPACE = 0.42,
  STEP = 0.07
export const latin = (s) =>
  s
    .toUpperCase()
    .replace(/J/g, 'I')
    .replace(/U/g, 'V')
    .replace(/W/g, 'VV')
    .replace(/[^A-IK-TVXYZ ]/g, '')
// The points to trace for one line, in letter-height units: { pts: [{x, y, start}], width, ink }.
export function tracePath(text) {
  const pts = []
  let x = 0,
    ink = 0
  for (const ch of latin(text)) {
    if (ch === ' ') {
      x += SPACE
      continue
    }
    const g = glyphs[ch]
    for (const stroke of g.s) {
      for (let i = 0; i < stroke.length - 1; i++) {
        const [ax, ay] = stroke[i],
          [bx, by] = stroke[i + 1],
          len = Math.hypot(bx - ax, by - ay),
          n = Math.max(1, Math.ceil(len / STEP))
        ink += len
        for (let k = i === 0 ? 0 : 1; k <= n; k++)
          pts.push({ x: x + ax + ((bx - ax) * k) / n, y: ay + ((by - ay) * k) / n, start: i === 0 && k === 0 })
      }
    }
    x += g.w + GAP
  }
  return { pts, width: Math.max(0.1, x - GAP), ink }
}
// A line is traced a few words at a time, so the letters can be big on a phone.
export const CHUNK = 5.2 // the widest pass, in letter-heights
export function chunks(line) {
  const out = []
  for (const word of line.split(' ').filter(Boolean)) {
    const prev = out.at(-1)
    if (prev && tracePath(prev + ' ' + word).width <= CHUNK) out[out.length - 1] = prev + ' ' + word
    else out.push(word)
  }
  return out.length ? out : [line]
}
const copy = {
  skill: 'Scribing',
  init(st, d) {
    st.lines = d.lines.map((t) => latin(t))
    st.odd = d.odd ?? -1
    st.need = st.lines.length
    st.maxMisses = 3
    // Letter-heights of ink per second the wax allows; gentler with Scribing.
    st.pace = 1.05 - 0.45 * st.ease
    st.tol = 0.3 + 0.14 * st.ease
    st.reach = 0.55 // how far ahead along the line a finger may jump
    st.noticed = false
    st.tries = 2
    st.line = 0
    st.started = false // the wax waits until the first touch on the tablet
    this.start(st)
  },
  start(st, chunk = 0) {
    st.chunks = chunks(st.lines[st.line])
    st.chunk = chunk
    st.path = tracePath(st.chunks[chunk])
    st.at = 0
    st.cool = 2.5 + st.path.ink / st.pace
    st.warm = st.cool
  },
  tick(st, dt) {
    if (!st.started) return
    st.warm -= dt
    if (st.warm > 0) return
    st.misses++
    st.last = 'cooled'
    if (st.misses < st.maxMisses) this.start(st, st.chunk) // warm the tablet and take the words again
  },
  input(st, cmd, x, y) {
    if (cmd === 'notice') {
      if (st.noticed || st.tries <= 0 || !(x in st.lines)) return
      st.tries--
      if (x === st.odd) {
        st.noticed = true
        st.last = 'noticed'
      } else st.last = 'same'
      return
    }
    if (cmd !== 'pen') return
    st.started = true
    const pts = st.path.pts,
      look = Math.ceil(st.reach / STEP)
    let best = -1
    for (let j = st.at; j < Math.min(pts.length, st.at + look); j++) if (Math.hypot(pts[j].x - x, pts[j].y - y) <= st.tol) best = j
    if (best < 0) return
    st.at = best + 1
    st.last = 'trace'
    if (st.at < pts.length) return
    if (st.chunk < st.chunks.length - 1) {
      st.last = 'word'
      return this.start(st, st.chunk + 1)
    }
    st.score++
    st.last = 'line'
    if (st.score >= st.need) st.status = 'won'
    else {
      st.line++
      this.start(st)
    }
  },
  quality(st) {
    const clean = 1 - st.misses / st.maxMisses
    return st.odd >= 0 ? clamp(0.6 * clean + 0.4 * st.noticed, 0, 1) : clamp(clean, 0, 1)
  },
  flags: (st) => ({ noticed: st.noticed }),
  wrongs: ['same'],
  // While the odd line is the one being copied, flag it; otherwise trace on from the ink's end.
  nextHint(st) {
    if (st.odd >= 0 && st.line === st.odd && !st.noticed && st.tries > 0) return { id: 'line ' + st.odd, kind: 'tap' }
    const pts = st.path.pts
    if (st.at >= pts.length) return null
    const ahead = Math.max(1, Math.floor(st.reach / STEP) - 1)
    let end = st.at
    // Drag along the path, up to a stroke's end (a lift of the pen), at most `reach` ahead.
    while (end + 1 < pts.length && end - st.at < ahead && !pts[end + 1].start) end++
    // The stroke the ink is on: which one it is (part), and the rest of its path for the hand to follow.
    let from = st.at,
      stop = st.at
    while (from > 0 && !pts[from].start) from--
    while (stop + 1 < pts.length && !pts[stop + 1].start) stop++
    const p = pts[st.at],
      q = pts[end]
    return {
      id: 'trace',
      kind: 'drag',
      at: { x: p.x, y: p.y },
      to: { x: q.x, y: q.y },
      part: st.line + '/' + st.chunk + '/' + from,
      path: pts.slice(st.at, stop + 1).map(({ x, y }) => ({ x, y })),
    }
  },
  why: () => 'Start on the gold ring and follow the yellow stroke to its end. Every letter is cut like that.',
}

// ---------------------------------------------------------------- posting
// Top-down Forum. Walk Lucius to the album boards to post copies of the
// decree; he carries a few at a time and fetches more from Aquila's desk.
// Gang toughs tear them down. Run at a tough (get close) and he is shoved off
// and keeps away for a while, so the best play is: post the nearest boards,
// and when one is being torn, go and chase the tough off. Seven notices up at
// once wins. Field is FW x 1.
export const FW = 1.4
const posting = {
  skill: 'Streetwise',
  init(st, d) {
    st.time = st.limit = d.seconds ?? 70
    st.need = d.need ?? 7
    st.maxMisses = Infinity
    st.boards = d.boards.map((b) => ({ ...b, up: false, tear: 0 }))
    st.crowds = d.crowds || []
    st.desk = { ...d.desk }
    st.lucius = { ...d.desk }
    st.goal = null
    st.speed = 0.42 + 0.12 * st.ease
    st.copies = st.need + 7 + Math.round(3 * st.ease) // all the copies there are
    st.carry = 3 + Math.round(st.ease) // how many he can hold at once
    st.hand = st.carry
    st.fetch = 0
    st.postTime = 0.5
    st.posting = 0
    st.guard = 0.2 + 0.05 * st.ease // how close Lucius must get to shove a tough off
    st.away = 5 + 2 * st.ease // seconds a shoved tough keeps away
    st.tearTime = 4 + 1.5 * st.ease
    // They come in from the east side, a little earlier or later each time.
    st.toughs = d.toughs.map((t) => {
      const home = { x: t.x, y: clamp(t.y + (st.rand() - 0.5) * 0.3, 0.02, 0.98) }
      return { ...home, home, at: t.at + 2 * st.rand(), board: -1, state: 'off', wait: 0 }
    })
    st.toughSpeed = 0.16 - 0.04 * st.ease
    st.torn = 0
    st.saved = 0
  },
  slow(st, p) {
    return st.crowds.some((c) => Math.hypot(p.x - c.x, p.y - c.y) < c.r) ? 0.42 : 1
  },
  step(p, q, v) {
    const dx = q.x - p.x,
      dy = q.y - p.y,
      d = Math.hypot(dx, dy)
    if (d <= v) {
      p.x = q.x
      p.y = q.y
      return true
    }
    p.x += (dx / d) * v
    p.y += (dy / d) * v
    return false
  },
  tick(st, dt) {
    const L = st.lucius
    if (st.goal) {
      const v = st.speed * this.slow(st, L) * dt
      if (st.goal.dir) {
        L.x = clamp(L.x + st.goal.dir.x * v, 0, FW)
        L.y = clamp(L.y + st.goal.dir.y * v, 0, 1)
      } else if (this.step(L, st.goal, v) && st.goal.board == null) st.goal = null
    }
    // Posting: stand at an empty board with a copy in hand.
    const at = st.boards.findIndex((b) => dist(b, L) < 0.045)
    const b = st.boards[at]
    if (b && !b.up && st.hand > 0) {
      st.posting += dt
      if (st.posting >= st.postTime) {
        b.up = true
        b.tear = 0
        st.copies--
        st.hand--
        st.posting = 0
        st.last = 'posted'
        if (st.goal?.board === at) st.goal = null
      }
    } else st.posting = 0
    // Fetching: a moment at the desk fills his arms again.
    const stock = st.copies - st.hand
    if (dist(st.desk, L) < 0.05 && st.hand < st.carry && stock > 0) {
      st.fetch += dt
      if (st.fetch >= 0.6) {
        st.hand = Math.min(st.carry, st.copies)
        st.fetch = 0
        st.last = 'fetched'
        if (st.goal?.desk) st.goal = null
      }
    } else st.fetch = 0
    for (const t of st.toughs) this.tough(st, t, dt)
    st.score = st.boards.filter((b) => b.up).length
    if (st.score >= st.need) st.status = 'won'
    else if (st.copies + st.score < st.need) {
      st.status = 'lost'
      st.reason = 'copies'
    }
  },
  tough(st, t, dt) {
    const L = st.lucius
    if (t.state === 'off') {
      if (st.t >= t.at) t.state = 'walk'
      return
    }
    if (t.state === 'fled') {
      // Shoved off: he backs away towards where he came in, then tries again.
      this.step(t, t.home, st.toughSpeed * 1.5 * dt)
      if ((t.wait -= dt) <= 0) t.state = 'walk'
      return
    }
    if (dist(L, t) < st.guard) {
      // Lucius gets in his face: the notice stays, and he keeps away for a while.
      const b = st.boards[t.board]
      if (t.state === 'tear' && b) {
        b.tear = 0
        st.saved++
        st.last = 'saved'
      } else st.last = 'shoved'
      t.state = 'fled'
      t.board = -1
      t.wait = st.away
      return
    }
    if (t.wait > 0) {
      t.wait -= dt
      return
    }
    const b = st.boards[t.board]
    if (t.state === 'tear') {
      if (!b.up) return (t.state = 'walk'), (t.board = -1)
      b.tear += dt / st.tearTime
      if (b.tear >= 1) {
        b.up = false
        b.tear = 0
        st.torn++
        st.last = 'torn'
        t.state = 'walk'
        t.board = -1
        t.wait = 1.2
      }
      return
    }
    if (!b || !b.up || dist(L, b) < st.guard * 1.4) {
      // Pick the nearest notice that Lucius isn't standing over and no one else is on.
      let best = -1,
        bd = Infinity
      st.boards.forEach((k, i) => {
        if (!k.up || dist(L, k) < st.guard * 1.4 || st.toughs.some((o) => o !== t && o.board === i)) return
        const d = dist(t, k)
        if (d < bd) (bd = d), (best = i)
      })
      t.board = best
    }
    if (t.board < 0) return
    if (this.step(t, st.boards[t.board], st.toughSpeed * this.slow(st, t) * dt)) t.state = 'tear'
  },
  input(st, cmd, a, b) {
    if (cmd === 'board' && st.boards[a]) st.goal = { x: st.boards[a].x, y: st.boards[a].y, board: a }
    else if (cmd === 'desk') st.goal = { ...st.desk, desk: true, board: -1 }
    else if (cmd === 'go') st.goal = { x: clamp(a, 0, FW), y: clamp(b, 0, 1) }
    else if (cmd === 'dir') st.goal = a || b ? { dir: { x: a, y: b } } : null
  },
  quality: (st) => clamp(0.4 + 0.6 * (st.time / st.limit) + 0.05 * st.saved - 0.05 * st.torn, 0, 1),
  flags: (st) => ({ torn: st.torn, saved: st.saved }),
  wrongs: [],
  // Empty hands: the desk. A notice being torn: run at the tough. Else the nearest empty board.
  nextHint(st) {
    const L = st.lucius
    if (!st.hand) return st.copies > 0 ? { id: 'desk', kind: 'tap' } : null
    const t = st.toughs.find((t) => t.state === 'tear' && st.boards[t.board]?.up)
    if (t) return { id: 'board ' + t.board, kind: 'tap' }
    let best = -1,
      bd = Infinity
    st.boards.forEach((b, i) => {
      if (b.up) return
      const d = dist(b, L)
      if (d < bd) (bd = d), (best = i)
    })
    return best < 0 ? null : { id: 'board ' + best, kind: 'tap' }
  },
  why: () => 'Tap the yellow board. It is the nearest, and the toughs are not here yet.',
}

// ---------------------------------------------------------------- count
// The treasury count by a guttering lamp. Open a ledger line, tap each stack
// or sack once to count it, enter the count. Items beyond the lamplight can't
// be seen; trimming the wick lights the whole pile for a few seconds. When
// every line is entered, find the short line and confirm it. Long lines come
// in stacks (three bars to a stack), so no pile is more than PILE taps.
// Pile coordinates: x 0..PW, y 0..1, the lamp hangs above the middle.
export const PW = 1.6
export const PILE = 16
// Columns for a pile of n stacks (shared with the UI): wider piles for long lines.
export const pileCols = (n) => (n <= 16 ? 4 : n <= 25 ? 5 : 8)
export const LAMP = { x: PW / 2, y: -0.12 }
// How many go to a stack on a line: enough that the pile stays at PILE stacks or fewer.
export const perStack = (l) => l.per || Math.max(1, Math.ceil(Math.max(l.ledger, l.actual) / PILE))
const count = {
  skill: 'Scribing',
  init(st, d) {
    // given: a line Aquila checks himself (a sealed jar, bars by the scale): entered already.
    st.lines = d.lines.map((l) => ({ ...l, entered: l.given ? l.actual : null, items: [], per: perStack(l) }))
    st.lines.forEach((l) => {
      if (l.given) return
      const n = Math.ceil(l.actual / l.per),
        cols = pileCols(n),
        rows = Math.ceil(n / cols)
      // Stacks sit in a loose grid, jittered so the eye has to work. The last stack holds the rest.
      l.items = Array.from({ length: n }, (_, j) => ({
        x: ((j % cols) + 0.5 + (st.rand() - 0.5) * 0.2) * (PW / cols),
        y: (Math.floor(j / cols) + 0.5 + (st.rand() - 0.5) * 0.16) / rows,
        n: Math.min(l.per, l.actual - j * l.per),
        on: false,
      }))
    })
    st.short = st.lines.findIndex((l) => l.actual < l.ledger)
    // Every line that is short must be found (the slice's count is short on two lines).
    st.shorts = st.lines.flatMap((l, i) => (l.actual < l.ledger ? [i] : []))
    st.phase = 'ledger' // 'ledger' | 'pile' | 'check'
    st.open = -1
    st.need = Math.max(1, st.shorts.length)
    st.maxMisses = 3 // wrong figures confirmed (Aquila recounts)
    st.outs = 0 // times the lamp went out
    st.maxOuts = 3
    st.light = 1
    st.bright = 0 // seconds the fresh-trimmed lamp lights the whole pile
    st.brightTime = 6 + 2 * st.ease
    st.burn = 0.06 - 0.02 * st.ease
    st.sputter = 2 + 2 * st.rand()
    st.dark = 0
    st.hints = Math.min(4, 1 + bandOf(st.level))
    st.used = 0
    st.glow = -1
    st.glowT = 0
  },
  radius: (st) => (st.dark > 0 ? 0 : st.bright > 0 ? 9 : 0.45 + 1.2 * st.light),
  visible(st, it, j) {
    if (st.dark > 0) return false
    // A stack counts as lit if any part of it is in the light (0.1: half a stack).
    return (j === st.glow && st.glowT > 0) || Math.hypot(it.x - LAMP.x, it.y - LAMP.y) - 0.1 <= this.radius(st)
  },
  tick(st, dt) {
    if (st.glowT > 0) st.glowT -= dt
    if (st.dark > 0) {
      if ((st.dark -= dt) <= 0) st.light = 0.8
      return
    }
    if (st.phase !== 'pile') return // the lamp only burns down while you count
    if (st.bright > 0) {
      st.bright -= dt // a fresh wick burns steady
      return
    }
    st.light -= st.burn * dt
    st.sputter -= dt
    if (st.sputter <= 0) {
      st.sputter = 2 + 2.5 * st.rand()
      st.light -= 0.05 + 0.05 * st.rand()
      st.last = 'sputter'
    }
    if (st.light <= 0.12) {
      st.outs++
      st.last = 'out'
      st.light = 0
      st.dark = 2.5 // fumbling for the flint
      if (st.outs >= st.maxOuts) {
        st.status = 'lost'
        st.reason = 'lamp'
      }
    }
  },
  input(st, cmd, a) {
    if (cmd === 'trim') {
      if (st.dark > 0) return
      st.light = 1
      if (st.phase === 'pile') st.bright = st.brightTime
      st.last = 'trim'
      return
    }
    if (st.phase === 'ledger' || st.phase === 'check') {
      if (cmd === 'open' && st.lines[a] && st.phase === 'ledger') {
        st.open = a
        st.phase = 'pile'
        st.last = 'open'
      } else if (cmd === 'confirm' && st.phase === 'check' && st.lines[a]) {
        const l = st.lines[a]
        if (l.entered === l.ledger) return (st.last = 'matches')
        if (l.found) return
        if (st.shorts.includes(a) && l.entered === l.actual) {
          l.found = true
          st.score++
          st.last = st.score >= st.need ? 'short' : 'found'
          if (st.score >= st.need) st.status = 'won'
        } else {
          // Aquila counts it again himself: your figure was wrong.
          st.misses++
          st.last = 'recount'
          l.entered = null
          l.items.forEach((it) => (it.on = false))
          st.phase = 'ledger'
        }
      }
      return
    }
    const l = st.lines[st.open]
    if (cmd === 'mark') {
      const it = l.items[a]
      if (!it || it.on) return
      if (!this.visible(st, it, a)) return (st.last = 'dark')
      it.on = true
      st.last = 'tick'
    } else if (cmd === 'hint' && st.hints > 0) {
      const j = l.items.findIndex((it) => !it.on)
      if (j < 0) return
      st.hints--
      st.used++
      st.glow = j
      st.glowT = 3
      st.last = 'hint'
    } else if (cmd === 'enter') {
      l.entered = count.tally(st)
      st.last = 'entered'
      this.back(st)
    } else if (cmd === 'back') this.back(st)
  },
  back(st) {
    st.open = -1
    st.glow = -1
    st.bright = 0
    st.phase = st.lines.every((l) => l.entered != null) ? 'check' : 'ledger'
  },
  // The running count of the open line, in bars or sacks (a stack of three counts three).
  tally: (st) => (st.open >= 0 ? st.lines[st.open].items.reduce((a, it) => a + (it.on ? it.n : 0), 0) : 0),
  quality: (st) => clamp(1 - 0.25 * st.misses - 0.1 * st.outs - 0.05 * st.used, 0, 1),
  flags: (st) => ({
    short: st.short >= 0 ? st.lines[st.short].label : '',
    missing: st.short >= 0 ? st.lines[st.short].ledger - st.lines[st.short].actual : 0,
  }),
  wrongs: ['dark', 'matches', 'recount'],
  // Ledger: the next line not yet counted. Pile: the next lit stack, else Trim, else Enter.
  // Check: a short line counted right (else a line that disagrees with the book, to recount).
  nextHint(st) {
    if (st.phase === 'ledger') {
      const i = st.lines.findIndex((l) => l.entered == null)
      return i < 0 ? null : { id: 'line ' + i, kind: 'tap' }
    }
    if (st.phase === 'check') {
      let i = st.lines.findIndex((l, j) => !l.found && st.shorts.includes(j) && l.entered === l.actual)
      if (i < 0) i = st.lines.findIndex((l) => !l.found && l.entered !== l.ledger)
      return i < 0 ? null : { id: 'line ' + i, kind: 'tap' }
    }
    if (st.dark > 0) return null
    const l = st.lines[st.open],
      j = l.items.findIndex((it, k) => !it.on && this.visible(st, it, k))
    if (j >= 0) return { id: 'item ' + j, kind: 'tap' }
    return l.items.some((it) => !it.on) ? { id: 'trim', kind: 'tap' } : { id: 'enter', kind: 'tap' }
  },
  why: () => 'Tap the first line of the ledger. Its pile opens, and you count what is really there.',
}

// ---------------------------------------------------------------- chickens
// Who fed the sacred chickens in the night, and which coop still counts?
// Then feed the hungry ones so eagerly that grain falls from their beaks.
// The quest splits the two (data.feed false: naming only; data.start 'feed':
// feeding only), so the story can rule on the birds in between.
// Feeding: the hungry birds of the coop that counts (white) rush any grain;
// the fed birds (speckled) amble over to grain near them and only peck at it.
// Only hungry birds give the sign, and only with no fed bird at the pile.
// Field is FW x 1; the open cage is on the right, the fed birds on the left.
const CAGE = { x: 1.22, y: 0.5 }
const chickens = {
  skill: 'Pietas',
  init(st, d) {
    st.evidence = d.evidence
    st.suspects = d.suspects
    st.coops = d.coops
    st.answer = d.answer
    st.page = 0
    st.read = { 0: true } // evidence pages seen (for the guidance hints only)
    st.who = ''
    st.coop = ''
    st.phase = 'think'
    st.need = 1
    st.maxMisses = 3
    st.hints = Math.min(d.hints.length, 1 + bandOf(st.level))
    st.used = 0
    st.hint = ''
    st.reply = ''
    st.handfuls = 0
    st.piles = []
    st.hens = []
    if (d.start === 'feed') this.feed(st)
  },
  // Open the cage: the hungry birds come out on the right, the fed ones scratch about on the left.
  feed(st) {
    const d = st.data
    st.phase = 'feed'
    st.need = d.signs ?? 2
    st.handfuls = 4 + st.need + Math.round(2 * st.ease)
    st.wasted = 0
    const hungry = Math.min(5, d.hens || 4),
      fed = Math.min(4, d.fed ?? 3)
    st.hens = [
      ...Array.from({ length: hungry }, (_, i) => ({
        hungry: true,
        x: CAGE.x - 0.05 + 0.08 * st.rand(),
        y: CAGE.y + (i - (hungry - 1) / 2) * 0.12,
        wander: st.rand() * 6.28,
        peck: false,
      })),
      ...Array.from({ length: fed }, (_, i) => ({
        hungry: false,
        x: 0.45 + 0.45 * st.rand(),
        y: 0.2 + (0.6 * (i + st.rand())) / fed,
        wander: st.rand() * 6.28,
        peck: false,
      })),
    ]
  },
  tick(st, dt) {
    if (st.phase !== 'feed') return
    const live = st.piles.filter((p) => p.left > 0)
    for (const h of st.hens) {
      // Hungry birds run to the nearest grain anywhere; fed birds only stroll to grain close by.
      const p = live.filter((p) => h.hungry || dist(p, h) < 0.4).sort((a, b) => dist(a, h) - dist(b, h))[0]
      h.peck = false
      if (!p) {
        h.wander += (st.rand() - 0.5) * 2 * dt
        const home = h.hungry ? { x: 1.05, y: 0.5 } : { x: 0.7, y: 0.5 },
          pull = dist(h, home) > 0.35 ? 0.5 : 0
        const ax = Math.cos(h.wander) + pull * Math.sign(home.x - h.x),
          ay = Math.sin(h.wander) + pull * Math.sign(home.y - h.y)
        h.x = clamp(h.x + ax * 0.05 * dt, 0.05, FW - 0.05)
        h.y = clamp(h.y + ay * 0.05 * dt, 0.12, 0.9)
        continue
      }
      if (dist(h, p) > 0.06) posting.step(h, p, (h.hungry ? 0.5 : 0.22) * dt)
      else h.peck = true
    }
    for (const p of st.piles) {
      if (p.left <= 0) {
        p.fall = Math.max(0, p.fall - dt)
        continue
      }
      const at = st.hens.filter((h) => h.peck && dist(h, p) <= 0.07),
        hungry = at.filter((h) => h.hungry).length,
        fed = at.length - hungry
      p.left -= (0.35 * hungry + 0.25 * fed) * dt
      p.fed = p.fed || fed > 0
      if (hungry >= 2 && !fed && !p.fed && !p.omen) {
        p.omen = true
        p.left = 0
        p.fall = 1.4
        st.score++
        st.last = 'tripudium'
      } else if (p.left <= 0 && !p.omen) {
        st.wasted++
        st.last = p.fed ? 'fedbirds' : 'eaten'
      }
    }
    if (st.score >= st.need) st.status = 'won'
    else if (st.handfuls <= 0 && !st.piles.some((p) => p.left > 0)) {
      st.status = 'lost'
      st.reason = 'grain'
    }
  },
  input(st, cmd, a, b) {
    if (st.phase === 'feed') {
      if (cmd !== 'scatter' || st.handfuls <= 0) return
      st.handfuls--
      st.piles.push({ x: clamp(a, 0.05, FW - 0.05), y: clamp(b, 0.12, 0.9), left: 1, omen: false, fed: false, fall: 0 })
      st.last = 'scatter'
      return
    }
    if (cmd === 'page') {
      st.page = (st.page + a + st.evidence.length) % st.evidence.length
      st.read[st.page] = true
      st.last = 'page'
    }
    else if (cmd === 'who' && st.suspects.some((s) => s.id === a)) st.who = a
    else if (cmd === 'coop' && st.coops.some((c) => c.id === a)) st.coop = a
    else if (cmd === 'hint' && st.used < st.hints) {
      st.hint = st.data.hints[st.used++]
      st.last = 'hint'
    } else if (cmd === 'accuse') {
      if (!st.who || !st.coop) return (st.last = 'choose')
      const w = st.who === st.answer.feeder,
        c = st.coop === st.answer.coop
      if (w && c) {
        st.last = 'right'
        st.reply = ''
        st.named = true
        if (st.data.feed === false) {
          st.score = st.need
          st.status = 'won'
        } else this.feed(st)
      } else {
        st.misses++
        st.last = 'wrong'
        // wrong.coop may be one line, or a line per coop ({ [coopId]: line }).
        const coop = st.data.wrong.coop
        st.reply = !w ? st.data.wrong.feeder : typeof coop === 'object' ? coop[st.coop] || '' : coop
      }
    }
  },
  quality: (st) => clamp(1 - 0.25 * st.misses - 0.1 * st.used - 0.1 * (st.wasted || 0), 0, 1),
  flags: (st) => ({ feeder: st.answer.feeder, coop: st.answer.coop }),
  wrongs: ['wrong', 'choose'],
  // Naming: read every page first, then the augur's own hint, then the answer one tap at a time.
  // Feeding: throw grain on the hungry hen furthest from any fed bird.
  nextHint(st) {
    if (st.phase === 'feed') {
      const hungry = st.hens.filter((h) => h.hungry),
        fed = st.hens.filter((h) => !h.hungry)
      if (!hungry.length || st.handfuls <= 0 || st.piles.some((p) => p.left > 0)) return null
      const far = (h) => (fed.length ? Math.min(...fed.map((f) => dist(f, h))) : 1)
      const h = hungry.reduce((a, b) => (far(b) > far(a) ? b : a))
      return { id: 'yard', kind: 'tap', at: { x: clamp(h.x, 0.05, FW - 0.05), y: clamp(h.y, 0.12, 0.9) } }
    }
    const unread = st.evidence.findIndex((_, i) => !st.read?.[i])
    if (unread >= 0) return { id: 'next', kind: 'tap' }
    if (st.used < st.hints) return { id: 'hint', kind: 'tap' }
    if (st.who !== st.answer.feeder) return { id: 'who ' + st.answer.feeder, kind: 'tap' }
    if (st.coop !== st.answer.coop) return { id: 'coop ' + st.answer.coop, kind: 'tap' }
    return { id: 'accuse', kind: 'tap' }
  },
  why: (st) =>
    st.phase === 'feed'
      ? 'Tap by the yellow ring: the white hen there is hungry, and no fed bird is near her.'
      : 'Tap ▶ for the next page. Read them all before you name anybody.',
}

// ---------------------------------------------------------------- rite
// The Lemuria: bean (tap), bronze (tap) and words (hold) on the beat, nine
// rounds. The rhythm core is shared with the Lemures boss's rite meter.
export const ACTIONS = ['bean', 'bronze', 'words']
// A call pattern: [{ t (ms), action, hold (ms, words only), round }].
export function ritePattern({ rounds = 9, bpm = 76, random = Math.random, lead = 2200 } = {}) {
  const beat = 60000 / bpm,
    out = []
  let t = lead
  for (let r = 0; r < rounds; r++) {
    let seq = ['bean', 'words', 'bronze']
    if (r >= 3) {
      for (let i = seq.length - 1; i > 0; i--) {
        const j = Math.floor(random() * (i + 1))
        ;[seq[i], seq[j]] = [seq[j], seq[i]]
      }
      if (r >= 6 && random() < 0.6) seq = ['bean', ...seq] // the beans come thicker at the end
    }
    for (const action of seq) {
      const hold = action === 'words' ? Math.round(beat * 1.5) : 0
      out.push({ t: Math.round(t), action, hold, round: r })
      t += action === 'words' ? beat * 2 : beat
    }
    t += beat // a breath between rounds
  }
  return out
}
// feed(action, tMs) on every press ('release' when Words is let go);
// update(tMs) every frame to close missed beats and finish held ones.
// Both return { result: 'hit' | 'miss' | 'hold' | 'none', combo, beat }.
// free: true (hotfix 19 Dec, Cameron couldn't keep the beat on a phone): no timing at all. Each press of the
// next action in order counts; a wrong press only breaks the combo; nothing is ever missed by waiting.
export function riteCore({ pattern, windowMs = 260, holdRatio = 0.6, free = false }) {
  const beats = pattern.map((b, i) => ({ ...b, i, state: 'due' }))
  const core = {
    beats,
    windowMs,
    combo: 0,
    best: 0,
    hits: 0,
    misses: 0,
    strays: 0,
    holding: null,
    get done() {
      return beats.every((b) => b.state === 'hit' || b.state === 'miss')
    },
    hit(b) {
      b.state = 'hit'
      this.hits++
      this.combo++
      this.best = Math.max(this.best, this.combo)
      return { result: 'hit', combo: this.combo, beat: b.i }
    },
    miss(b) {
      if (b) b.state = 'miss'
      else this.strays++
      this.misses++
      this.combo = 0
      return { result: 'miss', combo: 0, beat: b ? b.i : -1 }
    },
    free,
    feed(action, t) {
      if (free) {
        if (action === 'release') return { result: 'none', combo: this.combo, beat: -1 }
        const b = beats.find((x) => x.state === 'due')
        if (!b) return { result: 'none', combo: this.combo, beat: -1 }
        if (b.action === action) return this.hit(b)
        this.strays++
        this.combo = 0
        return { result: 'miss', combo: 0, beat: -1 }
      }
      if (action === 'release') {
        const b = this.holding
        if (!b) return { result: 'none', combo: this.combo, beat: -1 }
        this.holding = null
        return t >= b.t + b.hold * holdRatio ? this.hit(b) : this.miss(b)
      }
      let best = null
      for (const b of beats)
        if (b.state === 'due' && b.action === action && Math.abs(t - b.t) <= windowMs && (!best || Math.abs(t - b.t) < Math.abs(t - best.t))) best = b
      if (!best) return this.miss(null)
      if (best.hold) {
        best.state = 'holding'
        this.holding = best
        return { result: 'hold', combo: this.combo, beat: best.i }
      }
      return this.hit(best)
    },
    update(t) {
      if (free) return []
      const out = []
      const h = this.holding
      if (h && t >= h.t + h.hold) {
        this.holding = null
        out.push(this.hit(h))
      }
      for (const b of beats) if (b.state === 'due' && t > b.t + windowMs) out.push(this.miss(b))
      return out
    },
    // The next beats still to play, for drawing.
    upcoming(t, aheadMs = 3000) {
      if (free) return beats.filter((b) => b.state === 'due').slice(0, 6)
      return beats.filter((b) => (b.state === 'due' || b.state === 'holding') && b.t - t <= aheadMs)
    },
  }
  return core
}
const rite = {
  skill: 'Pietas',
  init(st, d) {
    const pattern = ritePattern({ rounds: d.rounds, bpm: d.bpm, random: st.rand })
    st.window = 230 + 90 * st.ease
    // Hotfix 19 Dec: in order, no beat, no clock, cannot be lost (wrong presses only cost quality).
    st.free = true
    st.core = riteCore({ pattern, windowMs: st.window, free: true })
    st.total = pattern.length
    st.maxMisses = Infinity
    st.need = st.total
    st.time = st.limit = Infinity // untimed: the shell hides the clock
    st.rounds = d.rounds
    st.down = {}
  },
  sync(st, events) {
    for (const e of events) st.last = e.result === 'hit' ? 'hit' : e.result === 'miss' ? 'miss' : st.last
    st.score = st.core.hits
    st.misses = st.core.misses
  },
  tick(st) {
    this.sync(st, st.core.update(st.t * 1000))
    if (st.core.done && st.misses < st.maxMisses) st.status = 'won'
  },
  input(st, cmd, action) {
    if (!ACTIONS.includes(action)) return
    if (cmd === 'press') {
      if (st.down[action] && !st.free) return
      st.down[action] = true
      this.sync(st, [st.core.feed(action, st.t * 1000)])
    } else if (cmd === 'release') {
      if (!st.down[action]) return
      st.down[action] = false
      if (action === 'words') this.sync(st, [st.core.feed('release', st.t * 1000)])
    }
    if (st.core.done && st.misses < st.maxMisses) st.status = 'won'
  },
  quality: (st) => clamp(st.core.hits / st.total - 0.02 * st.core.strays, 0, 1),
  flags: (st) => ({ best: st.core.best }),
  wrongs: ['miss'],
  // The next beat still due.
  nextHint(st) {
    const b = st.core.beats.find((x) => x.state === 'due' || x.state === 'holding')
    return b ? { id: 'act ' + b.action, kind: 'tap' } : null
  },
  why(st) {
    const b = st.core.beats.find((x) => x.state === 'due')
    return b ? 'Tap ' + b.action[0].toUpperCase() + b.action.slice(1) + '. It is the first in the row, and the row is the rite.' : ''
  },
}

// ---------------------------------------------------------------- engine
export const games = { salutatio, copy, posting, count, chickens, rite }
export const tally = (st) => count.tally(st)
export const lit = (st, it, j) => count.visible(st, it, j)
export const lampRadius = (st) => count.radius(st)
// The lamplight mask's inner and outer radii in px for a radius and a flicker: always
// positive and apart, however low the lamp and however hard it flickers (WebKit throws
// IndexSizeError on a negative radius, which used to kill the whole game loop).
export const lampRadii = (rad, flick = 0) => {
  const r0 = Math.max(0.1, rad * 0.55)
  return [r0, Math.max(r0 + 1, rad + flick + 1)]
}

const merge = (base, over) => (over ? { ...base, ...over } : { ...base })
export function create(id, { level = 1, random = Math.random, data } = {}) {
  const g = games[id]
  if (!g) throw new Error('No slice mini-game ' + id)
  const st = {
    id,
    status: 'play',
    level,
    ease: easeOf(level),
    rand: random,
    data: merge(defaults[id], data),
    t: 0,
    time: Infinity,
    limit: Infinity,
    score: 0,
    need: 1,
    misses: 0,
    maxMisses: Infinity,
    last: '',
    reason: '',
  }
  g.init(st, st.data)
  return st
}
export function tick(st, dt) {
  if (st.status !== 'play') return st
  st.t += dt
  st.time -= dt
  games[st.id].tick(st, dt)
  finish(st)
  return st
}
export function input(st, cmd, ...args) {
  if (st.status !== 'play') return st
  games[st.id].input(st, cmd, ...args)
  finish(st)
  return st
}
function finish(st) {
  if (st.status !== 'play') return
  if (st.misses >= st.maxMisses) {
    st.status = 'lost'
    st.reason = 'misses'
  } else if (st.time <= 0) {
    st.time = 0
    st.status = 'lost'
    st.reason = 'time'
  }
}
// What the quest runner reads when a game ends. xp is a hint scaled by quality.
export function result(st) {
  const g = games[st.id],
    won = st.status === 'won',
    quality = won ? Math.round(g.quality(st) * 100) / 100 : 0,
    base = st.data.xp || 50
  return {
    id: st.id,
    won,
    quality,
    xp: won ? Math.round(base * (0.6 + 0.4 * quality)) : Math.round(base * 0.15),
    skill: g.skill,
    reason: st.reason,
    seconds: Math.round(st.t),
    flags: g.flags ? g.flags(st) : {},
  }
}

// Goal, controls and a sourced fact for each game (FACTS.md has the same lines).
// `skill` is the level the runner should pass in.
export const info = {
  salutatio: {
    skill: 'Oratory',
    goal: 'Sort the callers at the door by rank, then find your own place',
    touch: 'Tap a caller, then where they go',
    keys: '1–9 pick a caller, Q W E R send them, H for a hint',
    fact: 'Gaius Gracchus and Livius Drusus first split their morning callers into those received alone, those with a few, and the rest.',
    source: 'Seneca, On Benefits 6.34.1–2.',
  },
  copy: {
    skill: 'Scribing',
    goal: 'Trace each line before the wax sets. One line of the letter is in another hand: tap it',
    touch: 'Drag from the gold ring along each letter. Tap a line of the letter to flag it',
    keys: 'Drag from the gold ring along each letter. Click a line of the letter to flag it',
    plainTouch: 'Touch the gold ring and drag along each letter. The wax starts to set when you begin',
    plainKeys: 'Drag from the gold ring along each letter with the mouse. The wax starts to set when you begin',
    fact: 'A Roman turned his stylus round to rub out: the flat end smooths the wax.',
    source: 'Horace, Satires 1.10.72.',
  },
  posting: {
    skill: 'Streetwise',
    goal: 'Get seven notices up at once. When a tough starts tearing one, run at him: he backs off for a while',
    touch: 'Tap a board to run there and post. The number on Lucius is copies in hand: tap the desk for more',
    keys: 'Arrows or WASD walk, 1–9 run to a board',
    fact: 'On 7 January the Senate passed its last decree: the magistrates were to see that the state came to no harm.',
    source: 'Caesar, Civil War 1.5.',
  },
  count: {
    skill: 'Scribing',
    goal: 'Count every line against the ledger by lamplight, then find the line that is short',
    touch: 'Tap a line, tap each stack once, then Enter. Trim lights the whole pile for a few seconds',
    keys: '1–8 open a line, click stacks, Enter, T trims the lamp',
    fact: 'The consul Lentulus opened the inner treasury to take its money to Pompey, then fled and left it open.',
    source: 'Caesar, Civil War 1.14.',
  },
  chickens: {
    skill: 'Pietas',
    goal: 'Find who fed the birds in the night and which coop still counts, then feed them',
    touch: 'Read the evidence with ◀ ▶, pick a name and a coop, then Name them',
    keys: '← → read, 1–5 a name, A B C a coop, Enter to name them',
    feedTouch: 'Tap the yard to throw grain where the hungry white hens can reach it, away from the fed brown ones',
    feedKeys: 'Click the yard to throw grain near the hungry white hens, away from the fed brown ones',
    fact: 'When grain falls from a hungry chicken’s beak as it eats, the augurs call it a tripudium solistimum, the best of omens.',
    source: 'Cicero, On Divination 2.72–73.',
  },
  rite: {
    skill: 'Pietas',
    goal: 'Keep the rite: bean, bronze and words in the order shown, nine times',
    touch: 'Tap the action that glows: Bean, Bronze or Words. No rush.',
    keys: 'A bean, S bronze, D words, in the order shown',
    fact: 'At the Lemuria the head of the house throws black beans behind him nine times, then clashes bronze and asks the shades to leave.',
    source: 'Ovid, Fasti 5.429–444.',
  },
}

// ---------------------------------------------------------------- guidance
// The shared guidance layer (guide.js, guide-ui.js; docs/QUESTS.md "Mini-game guidance").
// help(st): the first-time card. key names what was seen (a game with two halves has two
// cards); picture is 'tap' or 'drag', the hand drawn on the card.
const helps = {
  salutatio: {
    title: 'At the door',
    lines: ['The doorman lets callers in by rank. The rule is at the top.', 'Tap a caller to read their clues, then tap their door: First, Second, Wait or Away.', 'Last of all, choose your own place.'],
    picture: 'tap',
  },
  copy: {
    title: 'Copy the letter',
    lines: ['Start on the gold ring and drag along the pale letters, stroke by stroke, as if writing.', 'The wax only starts to set once you begin. A word or two at a time.', 'One line of the letter is in another hand: tap that line to flag it.'],
    picture: 'drag',
  },
  posting: {
    title: 'Post the decree',
    lines: ['Tap a board: Lucius runs there and pins up a notice.', 'The number by him is copies in hand. None left? Tap the Desk.', 'Seven up at once wins. If a tough tears one, tap that board to run at him.'],
    picture: 'tap',
  },
  count: {
    title: 'Count the treasury',
    lines: ['Tap a ledger line, tap each stack once to count it, then Enter.', 'Only stacks in the lamplight count. Trim lights the whole pile for a moment.', 'When every line is in, tap the line that comes up short.'],
    picture: 'tap',
  },
  chickens: {
    title: 'The sacred chickens',
    lines: ['Read every page of evidence with the ▶ button.', 'Pick who fed the birds and which coop still counts, then tap Name them.', 'Stuck? Hint asks the augur.'],
    picture: 'tap',
  },
  'chickens:feed': {
    title: 'Feed the hungry hens',
    lines: ['Tap the yard to throw grain right by the hungry white hens.', 'Keep it away from the fed brown ones: hungry hens alone at the grain give the sign.'],
    picture: 'tap',
  },
  rite: {
    title: 'Keep the rite',
    lines: ['Tap the button that glows: Bean, Bronze or Words.', 'Follow the order shown. There is no rush and no beat to keep.'],
    picture: 'tap',
  },
}
export function help(st) {
  const key = st.id === 'chickens' && st.phase === 'feed' ? 'chickens:feed' : st.id
  const h = helps[key]
  if (!h) return null
  let lines = st.id === 'copy' && st.odd < 0 ? h.lines.slice(0, 2) : h.lines
  // M2-W10: the doors named as the buttons say them (The Morning Call has First, Second, Third, Back, Away).
  if (st.id === 'salutatio' && st.groups?.length) {
    const names = st.groups.map((g) => g.label)
    lines = lines.map((l) => l.replace('First, Second, Wait or Away', names.slice(0, -1).join(', ') + ' or ' + names.at(-1)))
  }
  const keys = key === 'chickens:feed' ? info.chickens.feedKeys : st.id === 'copy' && st.odd < 0 ? info.copy.plainKeys : info[st.id]?.keys
  return { key, ...h, lines, keys }
}
// nextHint(st) -> { id: a layout region id, kind: 'tap' | 'drag', at?, to?, from? } or null.
// at and to are points in the game's own units inside that region (a drag, or a spot in a field).
export const nextHint = (st) => (st.status === 'play' ? games[st.id].nextHint?.(st) || null : null)
// firstWhy(st) -> one plain line for the guided first move: what to do and why it is right.
export const firstWhy = (st) => (st.status === 'play' ? games[st.id].why?.(st) || '' : '')
// st.last values that mean the player's move was wrong (a rise in misses always does too).
export const wrongs = (st) => games[st.id].wrongs || []

// The quest runner's registry (W2): registerAll(registerMinigame) registers
// each game as registerMinigame(id, impl). impl.create(opts) makes a state; the
// canvas UI is play() from slice-games-ui.js.
export const sliceGames = Object.fromEntries(
  Object.keys(games).map((id) => [
    id,
    {
      id,
      skill: games[id].skill,
      create: (opts) => create(id, opts),
      tick,
      input,
      result,
      info: info[id],
      defaults: defaults[id],
      ui: './slice-games-ui.js',
    },
  ]),
)
export function registerAll(register) {
  for (const [id, impl] of Object.entries(sliceGames)) register(id, impl)
  return Object.keys(sliceGames)
}
