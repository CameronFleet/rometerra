// The Muster Line (Round 13): a drill battle on the Campus Martius.
// Pure rules only, no DOM and no three.js, so Node can test them: formation
// slots (century, cohort, triplex acies, testudo), the centurion's order
// sequence, scoring, line relief, rewards and the optional save key.
// legion-view.js draws it and feeds the player's input in.

export const questName = 'The Muster Line'
export const contact = 'soldier' // Decimus, the citizen soldier at the muster (Campus Martius)

// Polybius (18.30) gives each legionary about three feet of room on every
// side, so file and rank centres sit about six feet (1.8 m) apart.
export const FILE = 1.8,
  RANK = 1.8
// In testudo the men close up until the shields overlap.
export const TIGHT = 0.95
export const century = { files: 10, ranks: 8 } // 80 men: ten files of eight
export const playerFile = 4 // just left of the century's centre, front rank

// Slots for one century, centred on its front edge. x runs along the line
// (left to right as the century faces the enemy), z runs back from the front.
export function centurySlots(files = century.files, ranks = century.ranks, gap = FILE, depth = RANK) {
  const out = []
  for (let rank = 0; rank < ranks; rank++)
    for (let file = 0; file < files; file++)
      out.push({ file, rank, x: (file - (files - 1) / 2) * gap, z: rank * depth })
  return out
}
export const centuryWidth = century.files * FILE
export const centuryDepth = century.ranks * RANK

// A cohort: three maniples side by side, each a prior century in front and a
// posterior century behind it (a common modern reconstruction).
export function cohortLayout(width = centuryWidth, depth = centuryDepth, interval = 2, behind = 3.6) {
  const out = []
  for (let m = 0; m < 3; m++)
    for (const prior of [true, false])
      out.push({ maniple: m, prior, x: (m - 1) * (width + interval), z: prior ? 0 : depth + behind })
  return out
}
export const cohortWidth = 3 * centuryWidth + 2 * 2
export const cohortDepth = 2 * centuryDepth + 3.6

// Caesar's triplex acies: four cohorts in front, three behind covering the
// intervals, three more in reserve (Civil War 1.83). Returns cohort centres
// (front edge) in legion space; the first line's front is z = 0.
export function triplexAcies(lines = [4, 3, 3], width = cohortWidth, interval = width / 3, spacing = 36) {
  const out = []
  lines.forEach((n, line) => {
    for (let i = 0; i < n; i++)
      out.push({ line, index: i, x: (i - (n - 1) / 2) * (width + interval), z: line * (cohortDepth + spacing) })
  })
  return out
}

// Testudo: the century closes up and every shield has a place. The front rank
// kneels with shields forward, the outer files face out, everyone else roofs.
export function testudoSlots(files = century.files, ranks = century.ranks) {
  return centurySlots(files, ranks, TIGHT, TIGHT * 1.05).map((q) => ({
    ...q,
    shield: q.rank === 0 ? 'front' : q.file === 0 ? 'left' : q.file === files - 1 ? 'right' : 'up',
    kneel: q.rank === 0,
  }))
}

// Line relief: the tired front rank falls back through the files to the rear
// and every other rank steps up one place. Returns each man's new rank.
export const relieve = (rank, ranks = century.ranks) => (rank + ranks - 1) % ranks
// The order men stand in, front to back, after n reliefs (rank r holds the men
// who started in rank order[r]).
export function rotation(n, ranks = century.ranks) {
  const order = Array.from({ length: ranks }, (_, i) => i)
  for (let k = 0; k < n; k++) order.push(order.shift())
  return order
}

// Sourced notes, shown on the briefing card before each order. FACTS.md lists them too.
export const legionFacts = {
  muster: [
    'In January the Senate ordered a levy throughout Italy. No battle was fought outside Rome’s walls that year.',
    'Caesar, Civil War 1.6 and 1.14. This drill and its centuries are fictional.',
  ],
  campus: [
    'Young Romans drilled on the Campus Martius beside the Tiber, then swam to wash off the sweat and dust.',
    'Vegetius, Epitome of Military Science 1.10.',
  ],
  rudis: [
    'Recruits fought with a wicker shield and a wooden sword, each about twice the weight of the real thing.',
    'Vegetius, Epitome of Military Science 1.11.',
  ],
  acies: [
    'Caesar drew up cohorts in three lines: four from each legion in front, then three, then three more in support.',
    'Caesar, Civil War 1.83. At Pharsalus he added a fourth line from the third (3.89).',
  ],
  spacing: [
    'Polybius reckoned a legionary needed about three feet of clear space around him to work his shield and sword.',
    'Polybius 18.30.6–8.',
  ],
  cornu: [
    'The trumpet gave orders to the men. The curved cornu spoke to the standards: when it sounded, they moved.',
    'Vegetius, Epitome of Military Science 2.22.',
  ],
  century: [
    'Each century had a centurion and an optio to watch the rear, and every maniple chose two standard-bearers.',
    'Polybius 6.24.',
  ],
  testudo: [
    'Under Parthian arrows the front rank knelt behind its shields and the ranks behind roofed them over.',
    'Plutarch, Antony 45. Cassius Dio describes the same tortoise (49.30).',
  ],
  pilum: [
    'Each legionary carried two pila. Marius later swapped one iron rivet for a wooden pin, so the shaft broke on impact.',
    'Polybius 6.23.8–11. Plutarch, Marius 25.1–2.',
  ],
  bend: [
    'A pilum through two overlapping shields pinned them together. The iron bent, and many Helvetii threw their shields away.',
    'Caesar, Gallic War 1.25.',
  ],
  pharsalus: [
    'At Pharsalus in 48 BC Caesar’s veterans halted halfway to catch their breath, then threw pila and drew swords.',
    'Caesar, Civil War 3.93.',
  ],
  gladius: [
    'Vegetius told recruits to stab, not slash: a cut seldom kills, a point two inches deep usually does.',
    'Vegetius, Epitome of Military Science 1.12.',
  ],
  rutilius: [
    'In 105 BC the consul Rutilius Rufus brought in gladiator trainers to teach the legions to strike and parry.',
    'Valerius Maximus 2.3.2.',
  ],
  relief: [
    'In the old manipular legion, worn-out hastati fell back through the gaps and the principes took up the fight.',
    'Livy 8.8. No source says how a century swapped its ranks; this drill is a modern reconstruction.',
  ],
  contubernium: [
    'Eight men shared a leather tent. Camp surveyors measured tents for eight; Vegetius later counts ten.',
    'Pseudo-Hyginus, On the Fortification of Camps 1. Vegetius 2.13.',
  ],
  phalerae: [
    'Polybius lists phalerae, horse trappings, as a prize for a cavalryman. Later centurions wore them on the chest.',
    'Polybius 6.39.3. Cenotaph of Marcus Caelius, CIL XIII 8648 (AD 9).',
  ],
}

// The six orders. `act` is the main button. `how` tells the player what to do.
export const beats = [
  {
    id: 'form',
    name: 'Form the line',
    la: 'Ad signa!',
    en: 'To the standards!',
    act: 'Take your place',
    how: 'Your file is forming. Step into your place the moment the centurion calls.',
    facts: ['acies', 'spacing'],
  },
  {
    id: 'advance',
    name: 'Advance at the cornu',
    la: 'Signa inferte!',
    en: 'Advance the standards!',
    act: 'Advance',
    how: 'Wait in silence. Step off only when the cornu sounds. Going early breaks the line.',
    facts: ['cornu', 'century'],
  },
  {
    id: 'testudo',
    name: 'Testudo',
    la: 'Testudinem facite!',
    en: 'Form the tortoise!',
    act: 'Hold scutum up',
    how: 'Arrows are coming. Hold the button (or Space) to keep your scutum up until the tortoise breaks.',
    facts: ['testudo'],
  },
  {
    id: 'pila',
    name: 'Pilum volley',
    la: 'Pila mittite!',
    en: 'Throw pila!',
    act: 'Throw pilum',
    how: 'Two pila. Throw on the order while their line is in the green band: too far falls short, too close is wasted.',
    facts: ['pilum', 'pharsalus', 'bend'],
  },
  {
    id: 'gladius',
    name: 'Gladius in the line',
    la: 'Gladios stringite!',
    en: 'Draw swords!',
    act: 'Draw gladius',
    how: 'Shield when he swings (red) or when the man on your left is pressed. Stab only when he opens (green). Never chase.',
    facts: ['gladius', 'rutilius', 'rudis'],
  },
  {
    id: 'relief',
    name: 'Line relief',
    la: 'Primi, recedite!',
    en: 'Front rank, fall back!',
    act: 'Fall back',
    how: 'Hold until the cornu. Then fall back through the gap in the files and let the fresh rank step up.',
    facts: ['relief', 'contubernium'],
  },
]
export const maxMarks = beats.length * 3
export const winOrdo = 40

// Reaction-time marks: 3 inside the first window, then 2, then 1.
export function quick(delay, [a, b, c] = [0.8, 1.6, 3]) {
  return delay < 0 ? 0 : delay <= a ? 3 : delay <= b ? 2 : delay <= c ? 1 : 0
}
// Pilum throws by range to the enemy line. The second throw's band is closer.
export const bands = [
  [12, 20],
  [7, 13],
]
export function throwMarks(range, n = 0) {
  const [lo, hi] = bands[n]
  if (range >= lo && range <= hi) return 3
  if (range >= lo - 3 && range <= hi + 4) return 2
  if (range >= 3 && range <= hi + 9) return 1
  return 0
}
export function meleeMarks(good, total) {
  const r = total ? good / total : 0
  return r >= 0.85 ? 3 : r >= 0.6 ? 2 : r >= 0.35 ? 1 : 0
}
// Melee cues in order. Shield: he swings. Stab: he opens. Cover: the man on
// your left is pressed. Bait: a man feigns flight to pull you out of the file.
export const cueLife = { shield: 1.05, stab: 1.05, cover: 1.35, bait: 1.9 }
export const melee = ['shield', 'stab', 'shield', 'stab', 'cover', 'stab', 'bait', 'shield', 'stab', 'cover', 'shield', 'stab']

const clamp = (x, a, b) => Math.max(a, Math.min(b, x))

// The drill state machine. Phases: 'brief' (a card, waiting for Ready),
// 'live' (the order is running), 'done' (a short pause after an order) and
// 'end'. update() and input() return events for the view to show and play.
export function createDrill({
  beat = 0,
  ordo = 100,
  marks = [],
  random = Math.random,
  strike = () => 1,
  hero = { accuracy: 15, defence: 11, hit: 4 },
} = {}) {
  const foe = { accuracy: 10, defence: 11, hit: 3 }
  const d = {
    beat,
    phase: 'brief',
    t: 0,
    ordo,
    start: ordo, // Ordo when this order began (the checkpoint)
    marks: marks.slice(),
    gap: 70, // metres between the front ranks
    march: 0, // 0 standing, 1 marching
    testudo: 0, // 0 open order, 1 closed tortoise
    shield: false, // the player's scutum raised
    placed: true, // the player is in his file
    relief: -1, // -1 none, 0..1 the front rank falling back, 2 complete
    order: null,
    shout: '',
    cue: null,
    want: '', // the action the main button performs now
    window: null, // pilum band shown on the gauge
    thrown: 0,
    stats: { good: 0, total: 0, hits: 0, breaks: 0 },
    result: null,
  }
  let events = []
  let s = {} // per-order scratch
  const emit = (e) => events.push(e)
  const order = (la, en, who = 'Centurion') => {
    d.order = { la, en, who }
    emit({ type: 'order', la, en, who })
  }
  const shout = (text) => {
    d.shout = text
    emit({ type: 'shout', text })
  }
  const lose = (n) => {
    d.ordo = clamp(d.ordo - n, 0, 100)
    if (!d.ordo) end()
  }
  const gain = (n) => (d.ordo = clamp(d.ordo + n, 0, 100))
  function brk(text, n = 8) {
    d.stats.breaks++
    s.early = (s.early || 0) + 1
    emit({ type: 'break' })
    shout(text)
    lose(n)
  }
  function mark(n) {
    n = clamp(n - Math.min(n, s.early || 0), 0, 3)
    d.marks.push(n)
    emit({ type: 'mark', beat: d.beat, marks: n })
    d.phase = 'done'
    d.t = 0
    d.want = ''
    d.cue = null
  }
  function end() {
    if (d.phase === 'end') return
    const total = d.marks.reduce((a, b) => a + b, 0)
    d.result = { win: d.ordo >= winOrdo && d.marks.length === beats.length, total, ordo: d.ordo }
    d.phase = 'end'
    d.want = ''
    d.cue = null
    emit({ type: 'end', ...d.result })
  }
  // Each order's starting choreography, so a resumed run looks right.
  function stage(i) {
    d.gap = [70, 70, 40, 40, 6, 1.3][i] ?? 10
    d.testudo = 0
    d.shield = false
    d.relief = -1
    d.march = 0
    d.placed = i > 0
    d.window = null
    d.thrown = 0
  }
  stage(d.beat)
  const live = {
    form() {
      if (s.pressed) {
        if (s.dress == null && d.t > s.pressed + 1.4) {
          s.dress = d.t
          order('Dirigite aciem!', 'Dress the line!')
        }
        if (s.dress != null && d.t > s.dress + 2.2) mark(s.score)
        return
      }
      if (d.t > 9) {
        shout('Lucius! Your file, fifth from the left. Move!')
        lose(6)
        s.score = 0
        s.pressed = d.t
        d.placed = true
        d.want = ''
      }
    },
    advance() {
      if (!s.signal) {
        if (d.t >= s.at) {
          s.signal = d.t
          emit({ type: 'cornu' })
          order('Signa inferte!', 'Advance the standards!')
        }
        return
      }
      if (s.go == null && d.t > s.signal + 3.5) {
        shout('Move, Lucius! The line is leaving you.')
        lose(4)
        s.go = d.t
        s.score = 0
      }
      if (s.go != null) {
        d.march = 1
        const u = clamp((d.t - s.go) / 4.5, 0, 1)
        d.gap = 70 - 30 * u
        if (u >= 1) {
          d.march = 0
          mark(s.score)
        }
      }
    },
    testudo() {
      d.testudo = clamp(d.t / 0.9, 0, 1)
      for (const v of s.volleys) {
        if (!v.sent && d.t >= v.at - 1.3) {
          v.sent = true
          emit({ type: 'volley', eta: 1.3 })
        }
        if (!v.done && d.t >= v.at) {
          v.done = true
          emit({ type: 'impact', blocked: d.shield })
          if (d.shield) s.score++
          else {
            shout('Shield up, Lucius! You’ve opened the roof.')
            emit({ type: 'hurt', who: 'you' })
            lose(7)
          }
        }
      }
      if (!s.raised && d.shield && d.t <= s.volleys[0].at) {
        s.raised = true
        s.score++
      }
      if (!s.solvite && d.t >= 6.6) {
        s.solvite = true
        order('Testudinem solvite!', 'Break the tortoise!')
      }
      if (s.solvite) d.testudo = clamp(1 - (d.t - 6.6) / 0.9, 0, 1)
      if (d.t >= 7.8) mark(s.score)
    },
    pila() {
      d.march = d.gap > 7 ? 1 : 0
      d.gap = Math.max(4, 40 - 3.2 * d.t)
      if (!s.ordered && d.gap <= 21) {
        s.ordered = true
        order('Pila mittite!', 'Throw pila!')
        d.window = bands[0]
      }
      if (s.ordered && d.thrown === 1 && !s.second && d.t >= s.first + 0.9) {
        s.second = true
        order('Iterum! Mittite!', 'The second! Throw!')
        d.window = bands[1]
      }
      if (d.gap <= 4.5 || d.thrown === 2) {
        if (d.thrown < 2) {
          shout('Too late. Their shields are on you.')
          lose(6 * (2 - d.thrown))
        }
        while (s.q.length < 2) s.q.push(0)
        d.march = 0
        mark(Math.round((s.q[0] + s.q[1]) / 2))
      }
    },
    gladius() {
      if (!s.drawn) {
        if (d.t > 3) {
          shout('Draw, Lucius!')
          lose(2)
          s.drawn = d.t
        }
        return
      }
      if (!s.ferite && d.t >= s.drawn + 0.8) {
        s.ferite = d.t
        order('Ferite!', 'Strike!')
        emit({ type: 'charge' })
      }
      if (!s.ferite) return
      d.gap = Math.max(1.3, 6 - 4.7 * clamp((d.t - s.ferite) / 1.2, 0, 1))
      const c = d.cue
      if (c && d.t > c.at + c.life) {
        d.stats.total++
        if (c.kind === 'shield') {
          emit({ type: 'hurt', who: 'you' })
          shout('Block! Behind your shield.')
          lose(5)
        } else if (c.kind === 'cover') {
          emit({ type: 'hurt', who: 'left' })
          shout('Gaius is open on your left!')
          lose(5)
        } else if (c.kind === 'bait') {
          d.stats.good++
          gain(3)
          emit({ type: 'held' })
          shout('Good. Let him run. Hold your file.')
        } else emit({ type: 'missed' })
        d.cue = null
      }
      if (!d.cue && s.next < melee.length && d.t >= s.due) {
        const kind = melee[s.next++]
        d.cue = { kind, at: d.t, life: cueLife[kind] }
        emit({ type: 'cue', kind })
        if (kind === 'cover') order('Tege sinistram!', 'Cover the left!', 'Optio')
        s.due = d.t + cueLife[kind] + 0.9 + random() * 0.6
      }
      if (!d.cue && s.next >= melee.length && d.t >= s.due) mark(meleeMarks(d.stats.good, d.stats.total))
    },
    relief() {
      if (!s.signal) {
        if (d.t >= s.at) {
          s.signal = d.t
          emit({ type: 'cornu' })
          order('Primi, recedite!', 'Front rank, fall back!')
        }
        return
      }
      if (s.go == null && d.t > s.signal + 3.5) {
        shout('Back, Lucius! Fresh men are waiting.')
        lose(4)
        s.go = d.t
        s.score = 0
        emit({ type: 'relief' })
      }
      if (s.go == null) return
      d.relief = clamp((d.t - s.go) / 3.6, 0, 1)
      if (d.relief >= 1 && !s.push) {
        s.push = d.t
        d.relief = 2
        order('Urgete!', 'Push!')
      }
      if (s.push) {
        d.gap = 1.3 + 6 * clamp((d.t - s.push) / 2.6, 0, 1)
        if (d.t >= s.push + 2.8) mark(s.score)
      }
    },
  }
  const enter = {
    form() {
      d.placed = false
      d.want = 'go'
      order('Ad signa!', 'To the standards!')
    },
    advance() {
      s.at = 2.4 + random() * 2.6
      d.want = 'go'
      order('Silete! Signum exspectate!', 'Silence! Wait for the signal!')
    },
    testudo() {
      s.volleys = [{ at: 1.8 }, { at: 4.8 }]
      s.score = 0
      d.want = 'hold'
      emit({ type: 'archers' })
      order('Testudinem facite!', 'Form the tortoise!')
    },
    pila() {
      s.q = []
      d.want = 'throw'
      order('Pila parate!', 'Ready pila!')
    },
    gladius() {
      s.next = 0
      s.due = 0
      d.stats.good = d.stats.total = d.stats.hits = 0
      d.want = 'draw'
      order('Gladios stringite!', 'Draw swords!')
    },
    relief() {
      s.at = 2.2 + random() * 2.2
      d.want = 'go'
      order('Tenete! Cornu exspectate!', 'Hold! Wait for the cornu!')
    },
  }
  const press = {
    form() {
      if (s.pressed) return
      s.pressed = d.t
      s.score = quick(d.t, [3, 5, 8])
      d.placed = true
      d.want = ''
      gain(2)
      emit({ type: 'step' })
    },
    advance() {
      if (s.go != null) return
      if (!s.signal) return brk('Lucius! Back in line. Nobody moves before the cornu.')
      s.go = d.t
      s.score = quick(d.t - s.signal, [0.7, 1.4, 3])
      d.want = ''
      emit({ type: 'march' })
    },
    pila() {
      if (d.thrown >= 2) return
      if (!s.ordered || (d.thrown === 1 && !s.second))
        return brk('Wait for the order! A pilum thrown early is a pilum wasted.', 5)
      const q = throwMarks(d.gap, d.thrown)
      s.q.push(q)
      if (d.thrown === 0) s.first = d.t
      d.thrown++
      emit({ type: 'throw', n: d.thrown, quality: q, range: d.gap })
      if (q === 3) gain(2)
      d.window = null
    },
    gladius(action) {
      if (!s.drawn) {
        if (action !== 'go' && action !== 'stab' && action !== 'shield') return
        s.drawn = d.t
        d.want = 'melee'
        emit({ type: 'draw' })
        return
      }
      if (!s.ferite) return
      const c = d.cue
      if (action === 'chase') {
        if (c?.kind === 'bait') {
          d.stats.total++
          d.cue = null
        }
        return brk('Lucius! Stay in your file! You leave a hole for them to walk through.', 12)
      }
      if (!c) {
        if (action === 'stab') {
          emit({ type: 'wild' })
          if (!s.warned || d.t - s.warned > 4) {
            s.warned = d.t
            shout('Behind your shield! Stab only when he opens.')
          }
          lose(1)
        }
        return
      }
      if (c.kind === 'bait') return // ignoring the bait is the right answer
      if (action === 'shield' && (c.kind === 'shield' || c.kind === 'cover')) {
        d.stats.total++
        d.stats.good++
        gain(1)
        emit({ type: c.kind === 'cover' ? 'covered' : 'block' })
        d.cue = null
        // A blocked blow leaves him open: the next cue comes quickly.
        s.due = Math.min(s.due, d.t + 0.55)
        return
      }
      if (action === 'stab' && c.kind === 'stab') {
        d.stats.total++
        d.stats.good++
        const hit = strike(hero, foe, random) > 0
        if (hit) d.stats.hits++
        emit({ type: 'stab', hit })
        d.cue = null
        return
      }
      if (action === 'stab' && c.kind !== 'stab') {
        d.stats.total++
        emit({ type: 'hurt', who: c.kind === 'cover' ? 'left' : 'you' })
        shout(c.kind === 'cover' ? 'Gaius is open on your left!' : 'He was swinging! Shield first.')
        lose(5)
        d.cue = null
      }
    },
    relief() {
      if (s.go != null) return
      if (!s.signal) return brk('Not yet! Leave now and you leave a hole in the line.')
      s.go = d.t
      s.score = quick(d.t - s.signal)
      d.want = ''
      emit({ type: 'relief' })
    },
  }
  const id = () => beats[d.beat].id
  return {
    state: d,
    begin() {
      if (d.phase !== 'brief') return []
      events = []
      s = {}
      d.phase = 'live'
      d.t = 0
      d.shout = ''
      d.start = d.ordo
      stage(d.beat)
      enter[id()]()
      return events
    },
    update(dt) {
      events = []
      if (d.phase === 'live') {
        d.t += dt
        live[id()]()
      } else if (d.phase === 'done') {
        d.t += dt
        if (d.t >= 1.6) {
          d.beat++
          if (d.beat >= beats.length) end()
          else {
            d.phase = 'brief'
            d.order = null
          }
        }
      }
      return events
    },
    // Actions: 'go' (the main button), 'shield', 'stab', 'chase', and the
    // testudo hold ('hold' with down true/false).
    input(action, down = true) {
      events = []
      if (d.phase !== 'live') return events
      const b = id()
      if (b === 'testudo') {
        if (action === 'hold' || action === 'go' || action === 'shield') d.shield = down
        return events
      }
      if (!down) return events
      if (b === 'gladius') press.gladius(action)
      else if (action === 'go' || (b === 'pila' && action === 'stab')) press[b]()
      return events
    },
    // Where a resumed run starts: the beginning of the current order.
    checkpoint() {
      const done = d.phase === 'done' ? 1 : 0
      return {
        beat: Math.min(beats.length - 1, d.beat + done),
        ordo: done ? d.ordo : d.start,
        marks: d.marks.slice(0, d.beat + done),
      }
    },
  }
}

// Optional save key `legion`: { runs, wins, best, at? }. `at` is a run in
// progress: the order to resume at, the Ordo then and the marks so far.
// Anything malformed is dropped (older saves simply have no key).
export function cleanLegion(v) {
  if (!v || typeof v !== 'object' || Array.isArray(v)) return undefined
  const n = (x, max) => Number.isSafeInteger(x) && x >= 0 && x <= max
  const out = {
    runs: n(v.runs, 1e6) ? v.runs : 0,
    wins: n(v.wins, 1e6) ? v.wins : 0,
    best: n(v.best, maxMarks) ? v.best : 0,
  }
  if (out.wins > out.runs) out.runs = out.wins
  const a = v.at
  if (
    a &&
    typeof a === 'object' &&
    n(a.beat, beats.length - 1) &&
    n(a.ordo, 100) &&
    a.ordo > 0 &&
    Array.isArray(a.marks) &&
    a.marks.length === a.beat &&
    a.marks.every((m) => n(m, 3))
  )
    out.at = { beat: a.beat, ordo: a.ordo, marks: a.marks.slice() }
  return out
}
export const legionDone = (s) => !!s.legion?.wins
export function park(s, point) {
  s.legion = cleanLegion(s.legion) || { runs: 0, wins: 0, best: 0 }
  if (point && point.beat > 0) s.legion.at = cleanLegion({ ...s.legion, at: point }).at
  else delete s.legion.at
}
export function nextStep(s) {
  const at = s.legion?.at
  return at
    ? 'Resume with Decimus · order ' + (at.beat + 1) + ' of ' + beats.length + ', ' + beats[at.beat].name
    : 'Speak to Decimus at the Campus Martius'
}

// Rewards: Brawling XP, denarii and, on the first win, the drill phalerae.
export function reward(s, { win, total }) {
  s.legion = cleanLegion(s.legion) || { runs: 0, wins: 0, best: 0 }
  const L = s.legion
  const first = win && !L.wins
  const xp = win ? (first ? 30 + 5 * total : 10 + 2 * total) : 2 * total
  const gold = win ? (first ? 25 : 4) : 0
  const item = first && !s.kit.owned.includes('phalerae') ? 'phalerae' : ''
  s.xp.Brawling += xp
  s.gold += gold
  if (item) s.kit.owned.push(item)
  L.runs++
  if (win) L.wins++
  L.best = Math.max(L.best, total)
  delete L.at
  if (win && s.focus === 'legion') delete s.focus
  return { xp, gold, item, first }
}
