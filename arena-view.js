// Quest fights in the street on the game's own combat (arena.js): the foes stand in the real street, Lucius taps
// one to attack exactly as he attacks any rival (field.js runs the fight through patrol.startBoss, as it runs the
// offline Cacus: the same auto-attack, rolls, health bar, hitsplats and Eat), and he dodges their telegraphed
// moves by tapping or clicking away, out of the red painted with Cacus's own telegraph (boss.js paintTele).
// One main.js stage:
//   const questArena = arenaStage({ s, p, view, patrol, travel, save, hud, notify, sound }) // quest arena hook
// then questArena.frame(dt) in the loop and questArena.pick(x, y) on a tap. Quest bosses call startArena(id, opts).
// Dev and tests: ?arena=<fight id> starts a fight where Lucius stands; ?dev=1 shows a Win button; window.__arena.
import * as T from 'three'
import { person } from './art.js'
import { animate, strikePose as pose } from './animation.js'
import { elevation } from './geography.js'
import { walkable } from './world.js'
import { fighter, strike, hitSkill } from './brawl.js'
import { inShape } from './foes.js'
import { paintTele, teleProgress, dropTele } from './boss.js'
import { createQuestFight, questTick, questSend, standing, FIGHTS } from './arena.js'

const { min, max, hypot, sin, cos, PI } = Math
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
body.questHit #world{animation:qfShake .2s}
@keyframes qfShake{25%{translate:-4px 3px}50%{translate:3px -2px}75%{translate:-2px 1px}}
`
  document.head.append(style)
  document.body.append(card, win)
  const group = new T.Group()
  group.userData.travels = true // M3: fights happen in regions too
  view.scene.add(group)
  const dummy = { g: new T.Object3D() }
  let F = null // { id, def, opts, q, rigs, teles, labels, home, steady, link, last }
  const losses = {}

  // field.js speaks to the fight through this link, as to the offline Cacus.
  const link = { local: true, send: (m) => F && questSend(F.q, m) }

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
    for (const r of F.rigs) r && group.remove(r.g)
    for (const g of F.teles.values()) dropTele(g)
    for (const el of F.labels) el?.remove()
    for (const f of F.q?.foes || []) if (patrol.target === f) patrol.endBoss(f)
    F.rigs = []
    F.labels = []
    F.teles = new Map()
  }
  function begin(steady = false) {
    clearScene()
    if (F.home) Object.assign(p, F.home)
    F.home = { x: p.x, z: p.z }
    F.steady = steady
    F.q = createQuestFight(F.id, {
      hero: fighter(s),
      centre: p,
      open,
      spots: spots(4),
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
    const def = FIGHTS[id]
    F = { id, def, opts, rigs: [], teles: new Map(), labels: [], home: null }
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
    F = null
    card.hidden = true
    win.hidden = true
    C.hud?.()
  }
  function finish(status, extra) {
    const done = F.opts.onEnd
    stop()
    done?.(status, extra)
  }
  const lines = (list) => (list || []).map(([who, line]) => '<p>' + (who ? '<b>' + esc(who) + ':</b> ' : '') + esc(line) + '</p>').join('')
  function result(status) {
    const q = F.q
    if (status === 'won') {
      C.save?.()
      C.hud?.()
      C.sound?.([294, 440, 587])
      card.innerHTML = '<h2>' + esc(F.opts.title || F.def.title) + '</h2>' + lines(F.opts.win) + '<div class="row"><button class="primary" data-qf="won">Continue</button></div>'
    } else {
      const n = (losses[F.id] = (losses[F.id] || 0) + 1)
      C.save?.()
      card.innerHTML =
        '<h2>' + (q.fled ? 'You backed off' : 'Driven back') + '</h2>' + lines(F.opts.lose) +
        '<p><small>The red on the ground is a blow on its way: tap away to step out of it.' + (q.stats.boomHits ? ' ' + q.stats.boomHits + ' caught you.' : '') + '</small></p>' +
        '<div class="row"><button class="primary" data-qf="again">Try again</button>' + (n >= 2 ? '<button data-qf="steady">Try again, steadier</button>' : '') + '<button data-qf="lost">Later</button></div>'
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
    for (const f of F.q.foes) f.tele = null
    handle([{ type: status }])
  }

  // Attack a man exactly as a rival: walk into reach, then the fight's rounds run.
  function engage(f) {
    if (!F || F.q.status !== 'play' || !(f?.hp > 0) || patrol.target === f) return
    const reach = fighter(s).reach
    const go = () => F && f.hp > 0 && patrol.startBoss(f, link)
    const d = hypot(f.x - p.x, f.z - p.z)
    if (d <= reach + 0.35) return go()
    const k = max(0, d - reach * 0.8) / d
    C.travel({ x: p.x + (f.x - p.x) * k, z: p.z + (f.z - p.z) * k, arrival: go })
  }
  function pick(x, y) {
    if (!F || F.q.status !== 'play') return false
    let best = null,
      bd = 34
    for (const f of standing(F.q)) {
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
    if (!best || patrol.target === best) return false
    engage(best)
    return true
  }

  function handle(events) {
    const q = F.q
    for (const e of events) {
      if (e.type === 'add') {
        const f = q.foes[e.i]
        const r = person(f.look, false, f.kit || {})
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
        const holder = new T.Group()
        holder.position.y = elevation(e.tele.x, e.tele.z) + 0.09
        group.add(holder)
        paintTele(holder, e.tele, { x: 0, z: 0 })
        F.teles.set(e.i, holder)
        if (hypot(p.x - e.tele.x, p.z - e.tele.z) < 20) C.sound?.([130, 98, 65])
      } else if (e.type === 'boom') {
        dropTele(F.teles.get(e.i))
        F.teles.delete(e.i)
        const f = q.foes[e.i]
        safe(() => pose(F.rigs[e.i], aim(), e.dmg, false))
        if (e.hit) {
          C.sound?.('hit')
          patrol.giantHit(p, f, e.dmg, 'hit', 0, -1)
          if (!document.body.classList.contains('still')) {
            document.body.classList.add('questHit')
            setTimeout(() => document.body.classList.remove('questHit'), 220)
          }
        }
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
          if (!patrol.target && F.idle > 0.4) engage(f)
        }
      } else if (e.type === 'hp') patrol.bossHealth?.({ hp: e.hp, max: e.max })
      else if (e.type === 'down') {
        const r = F.rigs[e.i]
        if (r) r.dead = true
        dropTele(F.teles.get(e.i))
        F.teles.delete(e.i)
        if (patrol.target === q.foes[e.i]) patrol.endBoss(q.foes[e.i])
        // On to the next man, as the street fights do.
        const next = standing(q)[0]
        if (next) setTimeout(() => F && engage(next), 600)
      } else if (e.type === 'phase') {
        if (e.say) C.notify?.(e.say, 3600)
      } else if (e.type === 'won' || e.type === 'lost') {
        for (const g of F.teles.values()) dropTele(g)
        F.teles.clear()
        for (const f of q.foes) if (patrol.target === f) e.type === 'lost' ? patrol.bossDown?.() : patrol.endBoss(f)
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
      const tg = q.foes[q.you.fight]
      if (F && tg?.hp > 0 && !patrol.target && F.idle > 0.3 && !q.foes.some((f) => f.tele)) engage(tg)
    }
    if (!F) return
    const time = performance.now() / 1000
    for (const f of q.foes) {
      const r = F.rigs[f.i]
      if (!r) continue
      r.g.position.set(f.x, elevation(f.x, f.z), f.z)
      r.g.rotation.y = f.yaw
      safe(() => animate(r, time, dt, false, false, !!f.tele))
      const g = F.teles.get(f.i)
      if (g && f.tele) teleProgress(g.children[0], f.tele, min(1, (q.t - f.tele.start) / f.tele.ms))
      const el = F.labels[f.i]
      const [x, y, z] = view.screen(f, 2.72)
      el.hidden = !(f.hp > 0) || z < 0 || z > 1
      if (el.hidden) continue
      el.style.transform = 'translate(' + Math.round(x - 59) + 'px,' + Math.round(y - 46) + 'px)'
      const text = f.tele ? f.tele.n + (inShape(f.tele, p.x, p.z) ? ' · step out!' : '') : f.name + ' · Lv ' + f.level
      const span = el.firstChild
      if (span.textContent !== text) span.textContent = text
      el.className = 'mark red' + (f.tele ? ' hostile' : '') + (patrol.target === f ? ' locked' : '')
      el.querySelector('b').style.width = (100 * f.hp) / f.max + '%'
    }
  }

  const api = { frame, pick, active: () => !!F, start, stop }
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
        foes: q.foes.map((f) => ({ i: f.i, name: f.name, hp: f.hp, max: f.max, x: f.x, z: f.z, tele: f.tele ? { n: f.tele.n, sh: f.tele.sh, x: f.tele.x, z: f.tele.z, r: f.tele.r, r2: f.tele.r2, w: f.tele.w, a: f.tele.a, left: f.tele.at - q.t, inside: inShape(f.tele, p.x, p.z) } : null })),
        stats: { ...q.stats },
        me: { x: p.x, z: p.z },
        steady: !!F.steady,
      }
    },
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
