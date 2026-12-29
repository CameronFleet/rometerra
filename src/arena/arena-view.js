// Quest fights in the street on the game's own combat (arena.js): the foes stand in the real street, Lucius taps
// one to attack exactly as he attacks any rival (field.js runs the fight through patrol.startBoss, as it runs the
// offline Cacus: the same auto-attack, rolls, health bar, hitsplats and Eat), and he dodges their telegraphed
// moves by tapping or clicking away, out of the red painted with Cacus's own telegraph (fight-marks.js). Walking
// out of one leaves the man off balance for a moment: Lucius goes back by himself, and can't miss him.
// One main.js stage:
//   const questArena = arenaStage({ s, p, view, patrol, travel, save, hud, notify, sound }) // quest arena hook
// then questArena.frame(dt) in the loop and questArena.pick(x, y) on a tap. Quest bosses call startArena(id, opts).
// Dev and tests: ?arena=<fight id> starts a fight where Lucius stands; ?dev=1 shows a Win button; window.__arena.
import * as T from 'three'
import { person } from '../../art.js'
import { animate, strikePose as pose } from '../graphics/animation.js'
import { elevation } from '../map/geography.js'
import { walkable } from '../city/world.js'
import { fighter, strike, hitSkill } from './brawl.js'
import { inShape } from './foes.js'
import { fixedParts, keepClear, stack, fightMarks, foeLabel, shake, tellOpening } from './fight-marks.js'
import { createQuestFight, questTick, questSend, standing, isOpen, safeBack, safeSpot, shapesOf, gap, CLEAR, FLEE, calm, FIGHTS } from './arena.js'

const { min, max, abs, hypot, sin, cos, PI } = Math
const esc = (t) => String(t ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
const dev = () => new URLSearchParams(globalThis.location?.search || '').get('dev') === '1'
const open = (x, z) => walkable(Math.round(x), Math.round(z))
// A pose must never stop the city's frame.
const safe = (fn) => {
  try {
    return fn() || 0
  } catch {
    return 0
  }
}

let C = null,
  stage = null
export function arenaStage(ctx) {
  C = ctx
  stage = makeStage()
  return stage.api
}
export function startArena(id, opts) {
  if (!stage) throw new Error('arenaStage first')
  return stage.start(id, opts)
}

function makeStage() {
  const { s, p, view, patrol } = C
  const card = document.createElement('div')
  card.id = 'questFight'
  card.hidden = true
  const win = document.createElement('button')
  win.id = 'questFightWin'
  win.textContent = 'Win (dev)'
  win.hidden = true
  const style = document.createElement('style')
  style.textContent = `
#questFight{position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:45;width:min(90vw,400px);background:rgba(28,18,12,.95);color:#fff8e8;border:1px solid #c9a15a;border-radius:14px;padding:14px 16px;box-sizing:border-box}
#questFight[hidden],#questFightWin[hidden]{display:none}
#questFight h2{font-family:Cinzel,serif;font-size:18px;color:#f3d79a;margin:2px 0 8px}
#questFight p{margin:6px 0;font-size:14px;line-height:1.35}
#questFight .row{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px}
#questFight .row button{flex:1;min-height:44px;border-radius:10px;border:1px solid #c9a15a;background:#3b2718;color:#fff8e8;font:inherit;font-size:15px}
#questFight .row button.primary{background:#9a6a24;border-color:#f3d79a}
#questFightWin{position:fixed;left:10px;top:calc(env(safe-area-inset-top) + 120px);z-index:45;font-size:12px;border-radius:8px;border:1px dashed #f3d79a;background:rgba(0,0,0,.6);color:#f3d79a;padding:4px 8px}
`
  document.head.append(style)
  document.body.append(card, win)
  const group = new T.Group()
  group.userData.travels = true // M3: fights happen in regions too
  view.scene.add(group)
  const marks = fightMarks(group)
  const dummy = { g: new T.Object3D() }
  let F = null // { id, def, opts, q, rigs, labels, home, steady, link, last }
  const losses = {}

  // field.js speaks to the fight through this link, as to the offline Cacus.
  const link = { local: true, hold: true, send: (m) => F && questSend(F.q, m) }

  function aim() {
    dummy.g.position.set(p.x, elevation(p.x, p.z), p.z)
    dummy.g.updateMatrixWorld(true)
    return dummy
  }
  function spots(n) {
    const out = []
    const yaw = view.yaw ?? 0
    for (let k = 0; out.length < n && k < 48; k++) {
      const a = yaw + PI + (k % 12) * (PI / 6) * (k % 2 ? -1 : 1) * 0.5 + (k >= 12 ? 0.3 : 0)
      const r = 5 + (k % 3) * 0.8
      const q = { x: p.x + sin(a) * r, z: p.z + cos(a) * r }
      if (open(q.x, q.z) && !out.some((o) => hypot(o.x - q.x, o.z - q.z) < 2.4)) out.push(q)
    }
    while (out.length < n) out.push({ x: p.x + 2 + out.length, z: p.z + 2 })
    return out
  }
  function clearScene() {
    if (!F) return
    for (const r of F.rigs) if (r) {
      group.remove(r.g)
      if (F.opts.story) r.g.traverse(m => m.geometry?.dispose())
    }
    marks.clear()
    for (const el of F.labels) el?.remove()
    for (const f of F.q?.foes || []) patrol.endBoss(f)
    F.rigs = []
    F.labels = []
  }
  function begin(steady = false) {
    clearScene()
    if (F.home) Object.assign(p, F.home)
    F.home = { x: p.x, z: p.z }
    F.steady = steady
    const phase = F.opts.story ? F.q?.phase ?? F.opts.phase ?? 0 : 0
    F.q = createQuestFight(F.id, {
      phase,
      hero: fighter(s),
      centre: p,
      open,
      spots: F.opts.spots ? [...F.opts.spots, ...spots(4)].slice(0, 4) : spots(4), // (a man who stands in the street already fights where he stands)
      steady,
      strike(a, d, random) {
        const r = {}
        const dmg = strike({ accuracy: a.acc, hit: a.hit }, { defence: d.def, block: d.block }, random, r)
        return { dmg, kind: r.kind || 'miss' }
      },
    })
    F.last = { x: p.x, z: p.z }
    F.idle = 0
    handle(questTick(F.q, 0, p))
    patrol.bossHealth?.({ hp: F.q.you.hp, max: F.q.you.max })
  }
  function start(id, opts = {}) {
    if (F) stop()
    const def = typeof id === 'object' ? id : FIGHTS[id]
    if (!opts.quiet) view.fightCamera?.(true) // (a story's fight in the street keeps the player's own camera)
    document.body.classList.add('questFight') // the notice stays off the red even before his first blow
    F = { id, def, opts, rigs: [], labels: [], home: null }
    C.halt?.()
    if (def.at) Object.assign(p, def.at)
    card.hidden = true
    win.hidden = !dev()
    begin()
    C.notify?.((opts.title || def.title) + (opts.start ? ' · ' + opts.start : ' · Tap a man to attack him; step out of the red'), 6000)
    return stop
  }
  function stop() {
    if (!F) return
    clearScene()
    document.body.classList.remove('questFight')
    view.fightCamera?.(false)
    F = null
    card.hidden = true
    win.hidden = true
    C.hud?.()
  }
  function finish(status, extra) {
    const done = F.opts.onEnd, round = F.opts.story && F.q
    stop()
    if (round) done?.(round.fled ? 'left' : status, extra, round)
    else done?.(status, extra)
  }
  const lines = (list) => (list || []).map(([who, line]) => '<p>' + (who ? '<b>' + esc(who) + ':</b> ' : '') + esc(line) + '</p>').join('')
  function result(status) {
    const q = F.q
    if (F.opts.story && status === 'lost') {
      C.save?.()
      return finish(status) // the story owns Retry and Leave
    }
    if (F.opts.quiet && status === 'won') return C.save?.(), finish(status) // (the street goes on at once: no card)
    if (status === 'won') {
      C.save?.()
      C.hud?.()
      C.sound?.([294, 440, 587])
      card.innerHTML = '<h2>' + esc(F.opts.title || F.def.title) + '</h2>' + lines(F.opts.win) + '<div class="row"><button class="primary" data-qf="won">Continue</button></div>'
    } else {
      const n = (losses[F.opts.story || F.id] = (losses[F.opts.story || F.id] || 0) + 1)
      C.save?.()
      card.innerHTML =
        '<h2>' + (q.fled ? 'You backed off' : 'Driven back') + '</h2>' + lines(F.opts.lose) +
        '<p><small>The red on the ground is a blow on its way: tap away to step out of it.' + (q.stats.boomHits ? ' ' + q.stats.boomHits + ' caught you.' : '') + '</small></p>' +
        '<div class="row">' + (n >= 2 ? '<button class="primary" data-qf="steady">Try again, steadier</button><button data-qf="again">Try again</button>' : '<button class="primary" data-qf="again">Try again</button>') + '<button data-qf="lost">Later</button></div>'
    }
    card.hidden = false
  }
  card.addEventListener('click', (e) => {
    const k = e.target.closest('[data-qf]')?.dataset.qf
    if (!k || !F) return
    e.stopPropagation()
    if (k === 'won') return finish('won', { hp: F.q.you.hp, max: F.q.you.max })
    if (k === 'lost') return finish('lost')
    card.hidden = true
    begin(k === 'steady' || F.steady)
  })
  win.addEventListener('click', (e) => {
    e.stopPropagation()
    settle('won')
  })
  function settle(status) {
    if (!F || F.q.status !== 'play') return
    if (status === 'won') for (const f of F.q.foes) f.hp = 0
    else F.q.you.hp = 0
    F.q.status = status
    for (const f of F.q.foes) calm(f)
    handle([{ type: status }])
  }

  // Attack a man exactly as a rival: walk into reach, then the fight's rounds run.
  function engage(f) {
    if (!F || F.q.status !== 'play' || !(f?.hp > 0) || patrol.target === f) return
    const reach = fighter(s).reach
    const go = () => F && f.hp > 0 && patrol.startBoss(f, link)
    if (hypot(f.x - p.x, f.z - p.z) <= reach + 0.35) return go()
    approach(f)
  }
  // Walk to the nearest open paving within reach of him, and strike from there.
  function approach(f) {
    const reach = fighter(s).reach
    const d = hypot(f.x - p.x, f.z - p.z)
    const k = max(0, d - reach * 0.8) / d
    let to = { x: p.x + (f.x - p.x) * k, z: p.z + (f.z - p.z) * k }
    let best = Infinity
    const r = Math.ceil(reach)
    for (let x = Math.round(f.x) - r; x <= f.x + r; x++)
      for (let z = Math.round(f.z) - r; z <= f.z + r; z++) {
        const near = hypot(x - f.x, z - f.z)
        const far = hypot(x - p.x, z - p.z)
        if (near <= reach + 0.2 && near > 0.8 && far < best && open(x, z)) (best = far), (to = { x, z })
      }
    C.travel({ ...to, arrival: () => F && f.hp > 0 && patrol.startBoss(f, link) })
  }
  function pick(x, y) {
    if (!F || F.q.status !== 'play') return false
    let best = null,
      bd = 34
    // Standing in red, any tap means "walk there", even right beside a man (22 Dec review: a dodge near a foe was
    // taken for an attack, and he stood where he was).
    const dodge = shapesOf(F.q).some((q) => gap(q, p.x, p.z) < CLEAR)
    if (!dodge) for (const f of standing(F.q)) {
      const el = F.labels[f.i]
      const r = el && !el.hidden ? el.getBoundingClientRect() : null
      if (r && x >= r.left && x <= r.right && y >= r.top && y <= r.bottom) {
        best = f
        break
      }
      const [u, v, z] = view.screen(f, 1.1)
      if (z < 0 || z > 1) continue
      const d = hypot(x - u, (y - v) * 0.8)
      if (d < bd) (bd = d), (best = f)
    }
    if (!best || patrol.target === best) {
      // The ground he tapped, never the hall or the bystander drawn over it.
      const to = view.paving(x, y)
      if (!to) return false
      // A tap high on the screen lands far down the street: he goes that way, but not so far that he has fled.
      const c = F.q.centre,
        d = hypot(to.x - c.x, to.z - c.z),
        far = (F.q.def.flee || FLEE) - 8
      C.travel(d > far ? { ...to, x: c.x + ((to.x - c.x) * far) / d, z: c.z + ((to.z - c.z) * far) / d } : to)
      return true
    }
    engage(best)
    return true
  }

  function handle(events) {
    const q = F.q
    for (const e of events) {
      if (e.type === 'add') {
        const f = q.foes[e.i]
        const r = person(f.look, false, f.kit || {})
        F.opts.dress?.(r, e.i) // (a man of a story, as he stood there: what he carries, and his size)
        r.g.traverse((m) => (m.frustumCulled = false))
        group.add(r.g)
        F.rigs[e.i] = r
        const el = document.createElement('div')
        el.className = 'mark red'
        el.innerHTML = '<span></span><i><b></b></i>'
        ;(document.getElementById('turf') || document.body).append(el)
        F.labels[e.i] = el
        if (e.i >= q.def.foes.length) C.notify?.(f.name + ' joins in', 2200)
      } else if (e.type === 'tele') {
        marks.cast(e.n ? e.tele : e.i, e.tele)
        if (hypot(p.x - e.tele.x, p.z - e.tele.z) < 20) C.sound?.([130, 98, 65])
      } else if (e.type === 'boom') {
        marks.boom(e.n ? e.tele : e.i)
        const f = q.foes[e.i]
        safe(() => pose(F.rigs[e.i], aim(), e.dmg, false))
        if (e.hit) {
          C.sound?.('hit')
          patrol.giantHit(p, f, e.dmg, 'hit', 0, -1)
          shake()
        }
      } else if (e.type === 'open') {
        marks.open(e.i)
        tellOpening(C.notify)
      } else if (e.type === 'fx') {
        if (e.from === -1) {
          const f = q.foes[e.to]
          const delay = safe(() => view.strikeGiant(F.rigs[e.to], e.dmg))
          patrol.giantHit(f, p, e.dmg, e.kind, delay)
          setTimeout(() => C.sound?.(e.dmg ? 'hit' : 'miss'), delay)
          if (e.dmg) {
            s.xp[hitSkill(s)] += e.dmg * 2
            C.save?.()
            C.hud?.()
          }
        } else {
          const f = q.foes[e.from]
          const delay = safe(() => pose(F.rigs[e.from], aim(), e.dmg, false))
          patrol.giantHit(p, f, e.dmg, e.kind, delay, -1)
          setTimeout(() => C.sound?.(e.dmg ? 'hit' : 'miss'), delay)
          // Struck while standing about: Lucius turns and fights back, as with any rival.
          if (!patrol.target && F.idle > 0.4 && safeBack(q, p, f, fighter(s).reach)) engage(f)
        }
      } else if (e.type === 'hp') patrol.bossHealth?.({ hp: e.hp, max: e.max })
      else if (e.type === 'down') {
        const r = F.rigs[e.i]
        if (r) r.dead = true
        marks.drop(e.i)
        patrol.endBoss(q.foes[e.i])
        // On to the next man, as the street fights do.
        const next = standing(q)[0]
        if (next) setTimeout(() => F && engage(next), 600)
      } else if (e.type === 'phase') {
        if (e.say) C.notify?.(e.say, 3600)
      } else if (e.type === 'won' || e.type === 'lost') {
        marks.clear()
        if (e.type === 'lost' && q.foes.some((f) => patrol.fighting?.e === f)) patrol.bossDown?.('Step out of the red next time')
        for (const f of q.foes) patrol.endBoss(f)
        const at = q
        setTimeout(() => F && F.q === at && result(e.type), 900)
      }
    }
  }
  function frame(dt) {
    if (!F) return
    const q = F.q
    const moved = hypot(p.x - F.last.x, p.z - F.last.z)
    F.idle = moved < 0.01 && !C.moving?.() ? F.idle + dt : 0
    F.last.x = p.x
    F.last.z = p.z
    if (card.hidden && q.status === 'play') {
      handle(questTick(q, min(dt, 0.1) * 1000, p))
      // Stepping away isn't giving up (as with Cacus): standing still again, he goes back to his man.
      // (His man is down and he stepped out of the red instead of going on to the next: then it's the next one now.)
      const mine = q.foes[q.you.fight],
        tg = mine?.hp > 0 ? mine : q.foes.some((f) => f.hp <= 0) ? standing(q)[0] : null
      if (F && tg?.hp > 0 && !patrol.target && F.idle > (tg === mine ? 0.3 : 0.9) && safeBack(q, p, tg, fighter(s).reach)) {
        if (tg !== mine) F.idle = 0
        engage(tg)
      }
      // He stopped short (a wall or a step in the way, or the man moved off): go up to him again, so an opening isn't lost.
      else if (F && tg?.hp > 0 && patrol.target === tg && F.idle > 0.6 && hypot(tg.x - p.x, tg.z - p.z) > fighter(s).reach + 0.6 && safeBack(q, p, tg, fighter(s).reach)) {
        F.idle = 0
        approach(tg)
      }
    }
    if (!F) return
    const time = performance.now() / 1000
    marks.frame(q)
    const tags = []
    for (const f of q.foes) {
      const r = F.rigs[f.i]
      if (!r) continue
      r.g.position.set(f.x, 0.07, f.z) // (the hill under him is added when he is drawn: art.js stand, roads.js groundMatrix)
      r.g.rotation.y = f.yaw
      safe(() => animate(r, time, dt, false, false, !!f.tele))
      const el = F.labels[f.i]
      const [x, y, z] = view.screen(f, 2.72)
      el.hidden = !(f.hp > 0) || z < 0 || z > 1
      if (el.hidden) continue
      // Clear of Lucius's own health label (field.js places it at the same height).
      const [hx, hy] = view.screen(p, s.kit.weapon === 'sling' ? 3.88 : s.kit.weapon === 'pilum' ? 3.52 : 2.7)
      const up = abs(x - hx) < 119 && abs(y - hy) < 46 ? hy - 48 : y
      room.read(time * 1000)
      const free = keepClear(x, up, room.rects) // clear of the health orb and the map
      const at = free.moved <= 74 ? free : { x, y: up }
      const { text, cls } = foeLabel(q, f, p)
      const span = el.firstChild
      const look = 'mark red' + cls + (patrol.target === f ? ' locked' : '')
      if (span.textContent !== text || el.className !== look || !el.high) {
        span.textContent = text
        el.className = look
        el.high = span.offsetHeight + 8 // (a long name takes two lines; 8 for the bar)
      }
      el.querySelector('b').style.width = (100 * f.hp) / f.max + '%'
      tags.push({ el, x: at.x, y: at.y, from: at.y, high: el.high, up: el.up })
    }
    for (const t of stack(tags)) {
      const raise = t.from - t.y
      t.el.up = t.up
      t.el.raise = t.el.raise === undefined ? raise : t.el.raise + (raise - t.el.raise) * (1 - Math.exp(-dt * 14)) // (it glides up and down, no jump)
      t.el.style.transform = 'translate(' + Math.round(t.x - 59) + 'px,' + Math.round(t.from - t.el.raise - 46) + 'px)'
    }
  }

  const room = fixedParts()
  // The nearest man still up who isn't on the picture (or stands under the buttons): the arrow points to him (main.js guidance).
  function stray() {
    if (!F || F.q.status !== 'play' || !card.hidden) return null
    let best = null
    for (const f of standing(F.q)) {
      const [x, y, z] = view.screen(f, 1.1)
      if (z > 0 && z < 1 && x > 12 && x < innerWidth - 12 && y > 24 && y < innerHeight - 80) continue
      if (!best || hypot(f.x - p.x, f.z - p.z) < hypot(best.x - p.x, best.z - p.z)) best = f
    }
    return best
  }
  const api = { frame, pick, active: () => !!F, start, stop, stray }
  globalThis.__arena = {
    start: (id, o = {}) => start(id, { onEnd: (st) => (globalThis.__arena.result = st), ...o }),
    get state() {
      if (!F) return null
      const q = F.q
      return {
        id: F.id,
        card: card.hidden ? '' : card.querySelector('h2')?.textContent,
        status: q.status,
        t: q.t,
        hp: q.you.hp,
        max: q.you.max,
        target: q.you.fight,
        engaged: !!patrol.target,
        foes: q.foes.map((f) => ({ i: f.i, name: f.name, hp: f.hp, max: f.max, x: f.x, z: f.z, open: isOpen(q, f), tele: f.tele ? { n: f.tele.n, sh: f.tele.sh, x: f.tele.x, z: f.tele.z, r: f.tele.r, r2: f.tele.r2, w: f.tele.w, a: f.tele.a, left: f.tele.at - q.t, inside: inShape(f.tele, p.x, p.z) } : null, more: f.more.map((t) => ({ n: t.n, sh: t.sh, x: t.x, z: t.z, r: t.r, r2: t.r2, w: t.w, a: t.a, left: t.at - q.t, inside: inShape(t, p.x, p.z) })) })),
        stats: { ...q.stats },
        me: { x: p.x, z: p.z },
        steady: !!F.steady,
      }
    },
    spot: () => F && safeSpot(F.q, p, { react: 0 }),
    engage: (i) => F && engage(F.q.foes[i]),
    walk: (x, z) => C.travel({ x, z }),
    me: () => ({ x: p.x, z: p.z, battle: !!patrol.battle }),
    win: () => settle('won'),
    lose: () => settle('lost'),
    result: null,
  }
  globalThis.__arenaScreen = (x, z) => {
    const [u, v, d] = view.screen({ x, z }, 0)
    return d > 0 && d < 1 && u > 0 && u < innerWidth && v > 0 && v < innerHeight ? [u, v] : null
  }
  const want = new URLSearchParams(globalThis.location?.search || '').get('arena')
  if (want && FIGHTS[want]) {
    const poll = setInterval(() => {
      if (document.getElementById('welcome')) return
      clearInterval(poll)
      globalThis.__arena.start(want)
    }, 300)
  }
  return { api, start }
}
