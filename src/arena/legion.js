// The Muster Line (Round 13): a drill battle on the Campus Martius.
// Pure rules only, no DOM and no three.js, so Node can test them: formation
// slots (century, cohort, triplex acies, testudo), the centurion's order
// sequence, scoring, line relief, rewards and the optional save key.
// legion-view.js draws it and feeds the player's input in.
import { city } from '../map/extent.js'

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
    'In January the Senate ordered a levy throughout Italy. That year the war was fought far from Rome: Corfinium, Massilia, Spain.',
    'Caesar, Civil War 1.6 and 1.14. This drill and its centuries are fictional.',
  ],
  campus: [
    'Young Romans drilled on the Campus Martius beside the Tiber, then swam to wash off the sweat and dust.',
    'Vegetius, Epitome of Military Science 1.10.',
  ],
  rudis: [
    'Recruits trained with a wicker shield and a wooden club, each twice the weight of the weapon it replaced.',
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
  // M2-W12: the rebuilt drill's own notes.
  plenus: [
    'Recruits learned the military step: twenty Roman miles in five summer hours, and twenty-four at the full step.',
    'Vegetius, Epitome of Military Science 1.9.',
  ],
  palus: [
    'Each recruit fought a six-foot post planted in the ground, as if it were an enemy, and threw javelins at it.',
    'Vegetius, Epitome of Military Science 1.11 and 1.14.',
  ],
}

// M2-W12 (Cameron's playtest, 19 Dec): more action, more of the game's skills, fewer timing
// tests. Five orders, each a short scene that uses a skill: fall in (a cutscene), a run at the
// double (Athletics stamina), pila at the posts (Missile, aimed by tapping), the testudo and the
// shield push (hold, no timing), and a bout with wooden swords against the optio (the brawl
// rules: strike() rolls every blow, on the 0.6 s fight tick). `act` is the main button, `how`
// the line on the order card; help[id] is the first-time "how this works" card.
export const beats = [
  {
    id: 'form',
    name: 'Fall in',
    la: 'Ad signa!',
    en: 'To the standards!',
    act: 'Take your place',
    skill: '',
    how: 'Centurion Vettius walks the front of the century. Step into your file when you are ready.',
    facts: ['acies', 'spacing', 'century'],
  },
  {
    id: 'march',
    name: 'At the double',
    la: 'Currite!',
    en: 'Run!',
    act: 'Run',
    skill: 'Athletics',
    how: 'Keep up with the century across the field. Hold Run; let go to get your breath back.',
    facts: ['plenus', 'campus', 'cornu'],
  },
  {
    id: 'pila',
    name: 'Pila at the posts',
    la: 'Pila mittite!',
    en: 'Throw pila!',
    act: 'Throw',
    skill: 'Missile',
    how: 'Four pila, three straw posts. Tap a post to throw at it: the nearer its middle, the better.',
    facts: ['palus', 'pilum', 'bend'],
  },
  {
    id: 'push',
    name: 'Tortoise and push',
    la: 'Testudinem facite!',
    en: 'Form the tortoise!',
    act: 'Shield up',
    skill: 'Athletics',
    how: 'Hold your scutum up while the arrows fall. Then hold Push to drive their line back.',
    facts: ['testudo', 'pharsalus', 'contubernium'],
  },
  {
    id: 'bout',
    name: 'Bout with the optio',
    la: 'Ferite!',
    en: 'Strike!',
    act: 'Strike',
    skill: 'Brawling',
    how: 'Wooden swords, one to one. You strike on your own. Shield his big swings, Bash when he is open.',
    facts: ['gladius', 'rutilius', 'rudis'],
  },
]
export const maxMarks = beats.length * 3
export const ids = beats.map((b) => b.id)

// First-time guidance (BUILD-PLAN-M2, "Every puzzle or mini-game gets guidance"): the card shown
// the first time each order is played, and which control the yellow highlight starts on.
export const help = {
  form: { title: 'Fall in', lines: ['Watch the centurion walk the line.', 'Tap Take your place to step into your file.'], first: 'go' },
  march: {
    title: 'At the double',
    lines: ['Hold Run to keep pace with the century.', 'Running spends stamina (the yellow bar). Let go to get it back.', 'More Athletics, more stamina.'],
    first: 'hold',
  },
  pila: {
    title: 'Pila at the posts',
    lines: ['Tap a straw post to throw a pilum at it.', 'Aim for the middle. There is no timing: take your time.', 'More Missile, steadier aim.'],
    first: 'post:0',
  },
  push: {
    title: 'Tortoise and push',
    lines: ['Hold Shield up while the arrows fall.', 'Then keep holding to Push their line back. Let go to get your breath.'],
    first: 'hold',
  },
  bout: {
    title: 'Bout with the optio',
    lines: ['You strike on your own. Tap Strike to swing sooner.', 'Red mark over him: tap Shield before his big swing lands.', 'After a block he is open: tap Bash.'],
    first: 'stab',
  },
}

// Every number of the drill in one place.
export const DRILL = {
  march: { dist: 60, line: 4, run: 4.7, tired: 2.6, walk: 2.3, drain: 12, regenTired: 8, regenWalk: 18, tiredBelow: 0.2, ahead: 1.2, cap: 45, marks: [1.5, 4] },
  pila: {
    count: 4,
    posts: [
      { x: -2.6, z: 11 },
      { x: 1.9, z: 15 },
      { x: -0.3, z: 20 },
    ],
    centre: 0.24, // metres from the middle of the post for a clean hit
    body: 0.55, // ... and for any hit (generous: the straw man is wider than the post)
    scatter: 0.5, // metres of wobble at 15 m for a Missile 1 thrower; less with Missile
    flight: 1.4,
  },
  push: { volleys: [1.8, 4.2], open: 5.6, rate: 0.15, perLevel: 0.004, drain: 22, regen: 26, regenTired: 9, back: 0.03, tiredRate: 0.3, metres: 4, cap: 40, par: [12, 20] },
  bout: { tick: 0.6, speed: 3, foeSpeed: 4, first: 4.5, every: 6, wind: 1.8, open: 2.4, guard: 1.2, retry: 2.2 },
}

const clamp = (x, a, b) => Math.max(a, Math.min(b, x))
const lv = (x) => Math.max(1, x | 0)

// The drill state machine. Phases: 'brief' (an order card, waiting for Ready), 'live' (the
// order is running), 'done' (a short pause after an order) and 'end'. begin(), update(dt) and
// input(action, arg) return events for the view to show and play.
// levels: the player's Athletics, Missile and Brawling levels. hero: fighter(s) numbers.
export function createDrill({
  beat = 0,
  marks = [],
  random = Math.random,
  strike = () => 1,
  hero = { accuracy: 15, defence: 11, hit: 4, max: 20 },
  levels = {},
} = {}) {
  const L = { Athletics: lv(levels.Athletics), Missile: lv(levels.Missile), Brawling: lv(levels.Brawling) }
  const stamMax = 100 + 3 * (L.Athletics - 1)
  const d = {
    beat,
    phase: 'brief',
    t: 0,
    marks: marks.slice(),
    gap: 160, // metres between the front ranks
    march: 0, // 0 standing, 1 marching
    testudo: 0, // 0 open order, 1 closed tortoise
    shield: false, // the hold button is down (scutum up, running, pushing)
    placed: true, // the player is in his file
    relief: -1, // kept for the view (the old line relief); always -1 now
    order: null,
    shout: '',
    cue: null, // the optio's telegraphed big swing
    want: '', // what the main control does now: go, hold, throw, fight
    stamina: { value: stamMax, max: stamMax, tired: false },
    lag: 0, // metres the player is behind his place in the run
    line: 0, // metres the century has run
    posts: [],
    thrown: 0,
    throws: [],
    push: 0, // 0..1 how far their line has been driven
    shove: 0, // metres both lines have moved toward theirs
    bout: null,
    tries: 0, // bouts lost this order
    canSkip: false,
    idle: 0, // seconds since the player last did anything useful (for the idle hint)
    wrong: 0, // wrong moves this order (for the two-wrong-moves hint)
    stats: { blocked: 0, hits: 0, taken: 0 },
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
  function mark(n) {
    n = clamp(Math.round(n), 0, 3)
    d.marks.push(n)
    emit({ type: 'mark', beat: d.beat, marks: n })
    d.phase = 'done'
    d.t = 0
    d.want = ''
    d.cue = null
    d.shield = false
  }
  function end() {
    if (d.phase === 'end') return
    const total = d.marks.reduce((a, b) => a + b, 0)
    d.result = { win: d.marks.length === beats.length, total }
    d.phase = 'end'
    d.want = ''
    d.cue = null
    emit({ type: 'end', ...d.result })
  }
  // Stamina for one frame: spend while working (running, pushing), get it back otherwise.
  function breathe(dt, working, drain, regen, regenTired) {
    const st = d.stamina
    if (working && !st.tired) st.value -= drain * dt
    else st.value += (st.tired ? regenTired : regen) * dt
    st.value = clamp(st.value, 0, st.max)
    if (st.value <= 0) {
      if (!st.tired) emit({ type: 'tired' })
      st.tired = true
    } else if (st.tired && st.value >= DRILL.march.tiredBelow * st.max) st.tired = false
  }
  // Each order's starting choreography, so a resumed run looks right.
  function stage(i) {
    d.gap = [160, 160, 40, 6, 14][i] ?? 14
    d.testudo = 0
    d.shield = false
    d.march = 0
    d.placed = i > 0
    d.lag = 0
    d.line = 0
    d.posts = i === 2 ? DRILL.pila.posts.map((p) => ({ ...p, hits: 0 })) : []
    d.thrown = 0
    d.throws = []
    d.push = 0
    d.shove = 0
    d.bout = null
    d.cue = null
    d.canSkip = false
    d.idle = d.wrong = 0
    d.stamina.value = d.stamina.max
    d.stamina.tired = false
  }
  stage(d.beat)
  const foe = {
    accuracy: Math.max(8, hero.accuracy - 5),
    defence: Math.max(8, hero.defence - 4),
    hit: Math.max(3, hero.hit),
  }
  function newBout() {
    const max = Math.max(16, Math.round((hero.max || 20) * 1.7))
    d.bout = { hp: hero.max || 20, max: hero.max || 20, foeHp: max, foeMax: max, cd: 1, foeCd: 3, open: 0, guard: 0, heavy: null, next: DRILL.bout.first, tick: 0, down: 0, over: false }
    d.cue = null
  }
  const live = {
    form() {
      if (s.pressed == null && d.t > 14) {
        // Never stuck: Decimus pulls him in.
        shout('Lucius! Fifth file from the left. In you get.')
        s.pressed = d.t
        s.score = 2
        d.placed = true
        d.want = ''
      }
      if (s.pressed == null) return
      if (s.dress == null && d.t > s.pressed + 1.4) {
        s.dress = d.t
        order('Dirigite aciem!', 'Dress the line!')
      }
      if (s.dress != null && d.t > s.dress + 2.2) mark(s.score)
    },
    march(dt) {
      const M = DRILL.march
      d.march = 1
      d.line = Math.min(M.dist, d.line + M.line * dt)
      const st = d.stamina
      const running = d.shield
      const speed = running ? (st.tired ? M.tired : M.run) : M.walk
      s.me = Math.min(M.dist, s.me + speed * dt, d.line + M.ahead)
      breathe(dt, running, M.drain, M.regenWalk, M.regenTired)
      d.lag = Math.max(0, d.line - s.me)
      d.gap = 160 - 120 * (d.line / M.dist) // each side runs the whole distance
      if (d.line >= M.dist && s.halt == null) {
        s.halt = d.t
        order('Consistite!', 'Halt!')
      }
      if (s.me >= M.dist - 0.05 || d.t > M.cap) {
        d.march = 0
        d.lag = 0
        const late = s.halt == null ? 0 : d.t - s.halt
        mark(d.t > M.cap ? 1 : late <= M.marks[0] ? 3 : late <= M.marks[1] ? 2 : 1)
      }
    },
    pila() {
      if (d.thrown >= DRILL.pila.count && d.t >= s.last + DRILL.pila.flight) {
        const pts = d.throws.reduce((a, x) => a + x.q, 0)
        mark(pts >= 5 ? 3 : pts >= 2 ? 2 : 1)
      }
    },
    push(dt) {
      const P = DRILL.push
      if (!s.pushing) {
        d.testudo = clamp(d.t / 0.9, 0, 1)
        for (const v of s.volleys) {
          if (!v.sent && d.t >= v.at - 1.3) {
            v.sent = true
            emit({ type: 'volley', eta: 1.3 })
          }
          if (!v.done && d.t >= v.at) {
            v.done = true
            emit({ type: 'impact', blocked: d.shield })
            if (d.shield) {
              s.score++
              d.stats.blocked++
            } else {
              d.wrong++
              shout('Shield up, Lucius! You’ve opened the roof.')
              emit({ type: 'hurt', who: 'you' })
            }
          }
        }
        if (!s.raised && d.shield && d.t <= P.volleys[0]) {
          s.raised = true
          s.score++
        }
        if (d.t >= P.open) {
          s.pushing = d.t
          d.want = 'hold'
          order('Testudinem solvite! Urgete!', 'Break the tortoise! Push!')
          emit({ type: 'push' })
        }
        return
      }
      const u = d.t - s.pushing
      d.testudo = clamp(1 - u / 0.9, 0, 1)
      d.gap = Math.max(1.3, 6 - 4.7 * clamp(u / 0.8, 0, 1))
      if (s.broke != null) {
        if (d.t >= s.broke + 1.6) {
          const time = s.broke - s.pushing
          const tm = s.capped ? 1 : time <= P.par[0] ? 3 : time <= P.par[1] ? 2 : 1
          mark((Math.min(3, s.score) + tm) / 2 + 0.01)
        }
        return
      }
      const st = d.stamina
      const rate = P.rate + P.perLevel * (L.Brawling - 1) + P.perLevel * (L.Athletics - 1)
      if (d.shield) d.push += (st.tired ? rate * P.tiredRate : rate) * dt
      else d.push = Math.max(0, d.push - P.back * dt)
      breathe(dt, d.shield, P.drain, P.regen, P.regenTired)
      if (u > P.cap) {
        s.capped = true
        d.push = 1
      }
      d.shove = P.metres * d.push
      if (d.push >= 1) {
        d.push = 1
        d.shove = P.metres
        s.broke = d.t
        d.want = ''
        d.shield = false
        emit({ type: 'broke' })
        order('Satis! Consistite!', 'Enough! Halt!')
      }
    },
    bout() {
      const B = DRILL.bout
      const b = d.bout
      if (!b) return
      if (b.over) {
        // W10 (the blind review: a 4-0 win gave one star): a win is worth two stars at least, three
        // when he wins first time with half his health or more. A skipped bout is one (below).
        if (b.won && d.t >= b.won + 1.6) mark(b.hp / b.max >= 0.5 && !d.tries ? 3 : 2)
        if (!b.won && d.t >= b.down + B.retry) {
          newBout()
          d.bout.next = d.t + B.first
          d.bout.tick = d.t
          shout(d.tries >= 2 ? 'Again. Or sit this one out, there’s no shame in it.' : 'Up again, Lucius. Watch his shoulder.')
        }
        return
      }
      if (b.open && d.t >= b.open) b.open = 0
      // The big swing: telegraphed for B.wind seconds, then it lands.
      if (!b.heavy && !b.open && d.t >= b.next) {
        b.heavy = { at: d.t }
        d.cue = { kind: 'heavy', at: d.t, life: B.wind }
        emit({ type: 'cue', kind: 'heavy' })
      }
      if (b.heavy && d.t >= b.heavy.at + B.wind) {
        b.heavy = null
        d.cue = null
        b.next = d.t + B.every
        if (b.guard >= d.t) {
          d.stats.blocked++
          b.open = d.t + B.open
          b.foeCd = Math.ceil(B.open / B.tick) + 1
          emit({ type: 'block' })
          shout('Blocked! He’s open: bash him.')
        } else {
          d.wrong++
          const dmg = Math.min(b.hp, 2 + Math.max(2, Math.round(strike(foe, hero, random) * 1.5)))
          b.hp -= dmg
          d.stats.taken += dmg
          emit({ type: 'hurt', who: 'you', damage: dmg, heavy: true })
        }
      }
      while (d.t >= b.tick + B.tick && !b.over) {
        b.tick += B.tick
        // Lucius strikes on his own unless his shield is up.
        if (b.guard < b.tick) {
          b.cd--
          if (b.cd <= 0) {
            const dmg = Math.min(b.foeHp, strike(hero, b.open ? { ...foe, defence: Math.round(foe.defence / 2) } : foe, random))
            b.foeHp -= dmg
            if (dmg) d.stats.hits++
            emit({ type: 'stab', hit: dmg > 0, damage: dmg })
            b.cd = B.speed
          }
        }
        // The optio's ordinary blows (not while winding up or open).
        if (!b.heavy && !b.open && b.foeHp > 0) {
          b.foeCd--
          if (b.foeCd <= 0) {
            const raw = strike(foe, hero, random)
            const dmg = Math.min(b.hp, b.guard >= b.tick ? Math.floor(raw / 2) : raw)
            b.hp -= dmg
            d.stats.taken += dmg
            emit({ type: 'hurt', who: 'you', damage: dmg, guarded: b.guard >= b.tick })
            b.foeCd = B.foeSpeed
          }
        }
        settle()
      }
      settle()
    },
  }
  function settle() {
    const b = d.bout
    if (!b || b.over) return
    if (b.foeHp <= 0) {
      b.over = true
      b.won = d.t
      d.cue = null
      d.want = ''
      emit({ type: 'yield' })
      order('Satis! Vicisti.', 'Enough! You’ve won.', 'Optio')
    } else if (b.hp <= 0) {
      b.over = true
      b.down = d.t
      d.cue = null
      d.tries++
      if (d.tries >= 2) d.canSkip = true
      emit({ type: 'down', tries: d.tries })
      shout('Down! The optio stands over you, grinning.')
    }
  }
  const enter = {
    form() {
      d.placed = false
      d.want = 'go'
      emit({ type: 'inspect' })
      order('Ad signa!', 'To the standards!')
    },
    march() {
      s.me = 0
      d.want = 'hold'
      emit({ type: 'cornu' })
      order('Currite!', 'Run!')
    },
    pila() {
      s.last = 0
      d.want = 'throw'
      order('Ad palos! Pila mittite!', 'At the posts! Throw pila!')
    },
    push() {
      s.volleys = DRILL.push.volleys.map((at) => ({ at }))
      s.score = 0
      d.want = 'hold'
      emit({ type: 'archers' })
      order('Testudinem facite!', 'Form the tortoise!')
    },
    bout() {
      d.want = 'fight'
      newBout()
      emit({ type: 'bout' })
      order('Rudes capite! Ferite!', 'Wooden swords! Strike!')
    },
  }
  // Gaussian-free wobble: uniform within ±r per axis (deterministic with a fixed random).
  const wobble = (r) => (random() * 2 - 1) * r
  function throwAt(arg = {}) {
    const P = DRILL.pila
    if (d.thrown >= P.count) return
    const i = clamp(arg.post | 0, 0, d.posts.length - 1)
    const post = d.posts[i]
    const range = Math.hypot(post.x, post.z)
    const r = P.scatter * (range / 15) * Math.max(0.35, 1 - 0.025 * (L.Missile - 1))
    const dx = (+arg.dx || 0) + wobble(r),
      dy = (+arg.dy || 0) + wobble(r * 0.6)
    const err = Math.hypot(dx, dy)
    const q = err <= P.centre ? 2 : err <= P.body ? 1 : 0
    d.thrown++
    s.last = d.t
    d.throws.push({ post: i, dx, dy, q })
    if (q) post.hits++
    else d.wrong++
    d.idle = 0
    emit({ type: 'throw', n: d.thrown, post: i, q, dx, dy, range })
    if (!q) shout('Wide. Aim for the middle of the post.')
    if (d.thrown >= P.count) d.want = ''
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
      d.tries = 0
      stage(d.beat)
      enter[id()]()
      return events
    },
    update(dt) {
      events = []
      if (d.phase === 'live') {
        d.t += dt
        d.idle += dt
        live[id()](dt)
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
    // Actions: 'go' (the main button), 'hold' (down true/false: run, scutum up, push),
    // 'throw' ({ post, dx, dy }: metres from the post's middle where the player aimed),
    // 'stab', 'shield', 'bash' and 'skip' in the bout.
    input(action, arg = true) {
      events = []
      if (d.phase !== 'live') return events
      const b = id()
      if (action === 'hold' || (action === 'go' && (b === 'march' || b === 'push'))) {
        if (b === 'march' || b === 'push') {
          d.shield = !!arg
          if (arg) d.idle = 0
        }
        return events
      }
      if (arg === false) return events
      if (b === 'form' && action === 'go' && s.pressed == null) {
        s.pressed = d.t
        s.score = 3
        d.placed = true
        d.want = ''
        d.idle = 0
        emit({ type: 'step' })
      } else if (b === 'pila' && (action === 'throw' || action === 'go')) {
        throwAt(action === 'throw' ? arg : { post: nextPost(d) })
      } else if (b === 'bout') {
        const bt = d.bout
        if (!bt || bt.over) {
          if (action === 'skip' && d.canSkip) {
            emit({ type: 'skip' })
            mark(1)
          }
          return events
        }
        d.idle = 0
        if (action === 'shield') {
          bt.guard = Math.max(bt.guard, d.t + DRILL.bout.guard, bt.heavy ? bt.heavy.at + DRILL.bout.wind + 0.05 : 0)
          emit({ type: 'guard' })
        } else if (action === 'bash' && bt.open) {
          bt.open = 0
          const dmg = Math.min(bt.foeHp, hero.hit + 1)
          bt.foeHp -= dmg
          d.stats.hits++
          bt.cd = DRILL.bout.speed
          emit({ type: 'bash', damage: dmg })
          settle()
        } else if (action === 'stab' || action === 'go') {
          if (bt.guard > d.t && !bt.heavy) bt.guard = d.t
          if (bt.cd > 1 && bt.cd <= DRILL.bout.speed - 1) bt.cd = 1
        } else if (action === 'bash') d.wrong++
      }
      return events
    },
    // Where a resumed run starts: the beginning of the current order.
    checkpoint() {
      const done = d.phase === 'done' ? 1 : 0
      return { beat: Math.min(beats.length - 1, d.beat + done), marks: d.marks.slice(0, d.beat + done) }
    },
  }
}

// The post the hint points at: the one with the fewest hits, nearest first.
export function nextPost(st) {
  let best = 0
  st.posts.forEach((p, i) => {
    if (p.hits < st.posts[best].hits) best = i
  })
  return best
}
// What the yellow highlight points at right now, and the line under it ('' text: no words needed).
// target: 'ready' | 'go' | 'hold' | 'post:<i>' | 'stab' | 'shield' | 'bash' | 'skip' | ''.
export function nextHint(st) {
  if (!st || st.phase === 'end' || st.phase === 'done') return { target: '', text: '' }
  if (st.phase === 'brief') return { target: 'ready', text: '' }
  const b = beats[st.beat]?.id
  if (b === 'form') return st.want === 'go' ? { target: 'go', text: 'Tap Take your place.' } : { target: '', text: '' }
  if (b === 'march') {
    if (st.stamina.tired) return { target: 'hold', text: 'Out of breath. Let go of Run for a moment.' }
    if (!st.shield) return { target: 'hold', text: 'Hold Run to keep up with the century.' }
    return { target: 'hold', text: '' }
  }
  if (b === 'pila') return st.want === 'throw' ? { target: 'post:' + nextPost(st), text: 'Tap the middle of a post to throw.' } : { target: '', text: '' }
  if (b === 'push') {
    if (st.want !== 'hold') return { target: '', text: '' }
    if (st.testudo > 0.5 && st.push === 0) return { target: 'hold', text: 'Hold Shield up until the arrows stop.' }
    if (st.stamina.tired) return { target: 'hold', text: 'Out of breath. Let go, then push again.' }
    return { target: 'hold', text: 'Hold Push to drive them back.' }
  }
  if (b === 'bout') {
    const bt = st.bout
    if (!bt) return { target: '', text: '' }
    if (bt.over) return st.canSkip ? { target: 'skip', text: 'You can sit this bout out.' } : { target: '', text: '' }
    if (bt.heavy) return { target: 'shield', text: 'He is winding up. Shield!' }
    if (bt.open) return { target: 'bash', text: 'He is open. Bash!' }
    return { target: 'stab', text: 'Strike, and watch for the red mark.' }
  }
  return { target: '', text: '' }
}

// Optional save key `legion`: { runs, wins, best, paid?, seen?, at? }. `at` is a run in
// progress: { v: 2, beat, marks } (the order to resume at and the marks so far). `paid`: the
// M2 quest award has been paid. `seen`: orders whose first-time card has been shown.
// Round 13 saves (six orders, with Ordo) are mapped onto the five new orders; anything
// malformed is dropped (older saves simply have no key).
const oldIds = ['form', 'advance', 'testudo', 'pila', 'gladius', 'relief']
export function migrateAt(a) {
  const n = (x, max) => Number.isSafeInteger(x) && x >= 0 && x <= max
  if (!a || typeof a !== 'object' || !Array.isArray(a.marks) || !a.marks.every((m) => n(m, 3))) return undefined
  if (a.v === 2) return n(a.beat, beats.length - 1) && a.marks.length === a.beat ? { v: 2, beat: a.beat, marks: a.marks.slice() } : undefined
  // Round 13: form, advance, testudo, pila, gladius, relief. Resume at the first new order not
  // yet covered: fall in and the advance carry over as fall in and the run; the testudo
  // counts as the push only once the pila are also done.
  if (!n(a.beat, oldIds.length - 1) || a.marks.length !== a.beat || !(a.ordo > 0)) return undefined
  const m = a.marks
  if (a.beat <= 2) return { v: 2, beat: a.beat, marks: m.slice() }
  if (a.beat === 3) return { v: 2, beat: 2, marks: m.slice(0, 2) }
  return { v: 2, beat: 4, marks: [m[0], m[1], m[3], m[2]] }
}
export function cleanLegion(v) {
  if (!v || typeof v !== 'object' || Array.isArray(v)) return undefined
  const n = (x, max) => Number.isSafeInteger(x) && x >= 0 && x <= max
  const out = {
    runs: n(v.runs, 1e6) ? v.runs : 0,
    wins: n(v.wins, 1e6) ? v.wins : 0,
    best: n(v.best, 1e6) ? Math.min(v.best, maxMarks) : 0,
  }
  if (out.wins > out.runs) out.runs = out.wins
  if (v.paid === true) out.paid = true
  if (Array.isArray(v.seen)) {
    const seen = [...new Set(v.seen.filter((k) => ids.includes(k)))]
    if (seen.length) out.seen = seen
  }
  const at = migrateAt(v.at)
  if (at && at.beat > 0) out.at = at
  return out
}
export const legionDone = (s) => !!s.legion?.wins
export function park(s, point) {
  s.legion = cleanLegion(s.legion) || { runs: 0, wins: 0, best: 0 }
  const at = point && migrateAt({ v: 2, ...point })
  if (at && at.beat > 0) s.legion.at = at
  else delete s.legion.at
}
// The first-time card: true once per order per save.
export function firstTime(s, id) {
  s.legion = cleanLegion(s.legion) || { runs: 0, wins: 0, best: 0 }
  if (s.legion.seen?.includes(id)) return false
  s.legion.seen = [...(s.legion.seen || []), id]
  return true
}
export function nextStep(s) {
  const at = s.legion?.at
  return at
    ? 'Resume with Decimus · order ' + (at.beat + 1) + ' of ' + beats.length + ', ' + beats[at.beat].name
    : 'Speak to Decimus at the Campus Martius'
}

// The quest award (docs/PROGRESSION.md "Numbers for M2" §4, 6.1), paid once on the first win:
// Brawling 1,500, Missile 500, Athletics 500, 60 denarii, Dignitas 2, the drill phalerae and the
// Vow to Mars to learn at the Ara Martis. In-quest Brawling (~180 on a first win) comes on top.
export const award = { xp: { Brawling: 1500, Missile: 500, Athletics: 500 }, gold: 60, dignitas: 2, unlock: 'vow-mars' }
export const marsAltar = { x: city(-224), z: city(-176) } // vows.js teachers: the Ara Martis
export function reward(s, { win, total }) {
  s.legion = cleanLegion(s.legion) || { runs: 0, wins: 0, best: 0 }
  const L = s.legion
  const first = win && !L.wins
  const quest = win && !L.paid && !s.quests?.muster?.done && !s.receipts?.stories?.paid?.['horse:muster'] // (paid once: here, or at the altar of an older save)
  const xp = win ? (first ? 30 + 10 * total : 10 + 3 * total) : 2 * total
  const gold = win ? (quest ? award.gold : 4) : 0
  const item = win && !s.kit.owned.includes('phalerae') ? 'phalerae' : ''
  const skills = { Brawling: xp }
  if (quest) for (const [k, v] of Object.entries(award.xp)) skills[k] = (skills[k] || 0) + v
  for (const [k, v] of Object.entries(skills)) s.xp[k] = (s.xp[k] || 0) + v
  s.gold += gold
  if (item) s.kit.owned.push(item)
  let unlocked = false
  if (quest) {
    s.dignitas = (s.dignitas || 0) + award.dignitas
    s.unlocks ??= []
    if (!s.unlocks.includes(award.unlock)) {
      s.unlocks.push(award.unlock)
      unlocked = true
    }
    L.paid = true
  }
  L.runs++
  if (win) L.wins++
  L.best = Math.max(L.best, total)
  delete L.at
  if (win && s.focus === 'legion') delete s.focus
  return { xp, gold, item, first, quest, skills, dignitas: quest ? award.dignitas : 0, unlocked }
}
