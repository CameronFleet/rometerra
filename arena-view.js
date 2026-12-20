// Quest fights in the world (arena.js rules): the foes stand in the real street around Lucius, he walks with
// the city's own controls (tap, joystick, WASD) and strikes on his own tick; the telegraphs are painted on the
// ground; Dodge, Guard and Eat are buttons (Space, F, E on a desk). One main.js stage:
//   const arena = arenaStage({ s, p, view, save, hud, notify, sound, halt: stop, stamina: () => sk.dodge() }) // quest arena hook
// then arena.frame(dt) in the loop and arena.pick(x, y) on a tap. The quest bosses call startArena(id, opts).
// Dev and tests: ?arena=<fight id> starts a fight where Lucius stands; window.__arena; ?dev=1 shows Win.
import * as T from 'three'
import { person } from './art.js'
import { animate, strikePose as pose } from './animation.js'
import { elevation } from './geography.js'
import { walkable } from './world.js'
import { fighter, hitSkill } from './brawl.js'
import { equipment } from './kit.js'
import { healing, items } from './game.js'
import { bestFood } from './quest-fights.js'
import { watch as watchVow, vows } from './vows.js'
import { inShape } from './foes.js'
import { createArena, arenaTick, arenaDodge, arenaGuard, arenaEat, arenaTarget, arenaSettle, targetOf, FIGHTS, RULES, alive } from './arena.js'

const { PI, sin, cos, min, max, hypot } = Math
// A pose must never stop the fight's frame (a rig without a joint, a missile without a hand).
const strikePose = (...x) => {
  try {
    return pose(...x)
  } catch {
    return 0
  }
}
const esc = (t) => String(t ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
const dev = () => new URLSearchParams(globalThis.location?.search || '').get('dev') === '1'
const open = (x, z) => walkable(Math.round(x), Math.round(z))
const TEACH = {
  dodge: ['<i class="tile red"></i>', '<b>Red on the ground</b> is a blow on its way. <b>Dodge</b> (Space, or the button) as it fills, or walk out. A dodge costs stamina and needs a breath before the next.'],
  guard: ['<i class="tile gold"></i>', '<b>Gold</b> is a heavy blow you can turn: <b>Guard</b> (F) just before it lands and he is left open. Your blows bite harder.'],
  ring: ['<i class="tile ring"></i>', 'A <b>ring</b> is safe in the middle: step in close.'],
  flank: ['<i class="tile two"></i>', 'Two at once: keep them <b>both in front</b> of you. One will try to get behind.'],
  eat: ['<i class="tile eat"></i>', '<b>Eat</b> (E) heals, but your next blow waits.'],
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
  const { s, p, view } = C
  const root = document.createElement('div')
  root.id = 'arena'
  root.hidden = true
  root.innerHTML =
    '<div class="ar-top"><strong></strong><span class="ar-hint"></span></div>' +
    '<div class="ar-me"><span>Lucius</span><i><b></b></i><em></em></div>' +
    '<div class="ar-tags"></div><div class="ar-splats"></div><div class="ar-shout"></div>' +
    '<div class="ar-btns">' +
    '<button data-ar="eat" class="ar-eat"><b>Eat</b><small></small><kbd>E</kbd></button>' +
    '<button data-ar="guard" class="ar-guard"><b>Guard</b><kbd>F</kbd></button>' +
    '<button data-ar="dodge" class="ar-dodge"><b>Dodge</b><kbd>Space</kbd></button>' +
    '</div>' +
    '<button class="ar-dev" data-ar="win" hidden>Win (dev)</button>' +
    '<div class="ar-card" hidden></div>'
  const style = document.createElement('style')
  style.textContent = `
#arena{position:fixed;inset:0;z-index:40;pointer-events:none;color:#fff8e8;font-family:inherit;-webkit-user-select:none;user-select:none}
#arena[hidden]{display:none}
#arena button{pointer-events:auto;font:inherit;cursor:pointer;touch-action:manipulation}
#arena .ar-top{position:absolute;left:50%;top:calc(env(safe-area-inset-top) + 8px);transform:translateX(-50%);width:min(92vw,420px);background:rgba(28,18,12,.82);border:1px solid #c9a15a;border-radius:12px;padding:6px 12px;text-align:center;box-sizing:border-box}
#arena .ar-top strong{display:block;font-family:Cinzel,serif;font-size:15px;color:#f3d79a}
#arena .ar-hint{display:block;font-size:13px;min-height:17px;margin-top:2px}
#arena .ar-top.danger{background:rgba(130,20,12,.92);border-color:#ff8a6a}
#arena .ar-top.gold{background:rgba(110,80,8,.92);border-color:#ffd54a}
#arena .ar-me{position:absolute;left:10px;top:calc(env(safe-area-inset-top) + 74px);display:flex;align-items:center;gap:6px;background:rgba(28,18,12,.75);padding:4px 9px;border-radius:9px;font-size:12px}
#arena .ar-me i{display:block;width:96px;height:8px;border-radius:4px;background:#3a2a20;overflow:hidden}
#arena .ar-me i b{display:block;height:100%;background:#6dc26b;transition:width .2s}
#arena .ar-me i b.low{background:#e0503f}
#arena .ar-me em{font-style:normal;min-width:40px}
#arena .ar-tags div{position:absolute;transform:translate(-50%,-100%);font-size:11px;text-align:center;white-space:nowrap;background:rgba(28,18,12,.7);padding:1px 6px 3px;border-radius:6px;pointer-events:none}
#arena .ar-tags div.target{outline:2px solid #f3d79a}
#arena .ar-tags div.open{background:rgba(30,110,60,.85)}
#arena .ar-tags i{display:block;width:64px;height:5px;background:#3a2a20;border-radius:3px;overflow:hidden;margin:2px auto 0}
#arena .ar-tags i b{display:block;height:100%;background:#e0703f}
#arena .ar-tags .bang{display:block;font-weight:700;color:#ffd54a;font-size:16px;line-height:14px}
#arena .ar-splats span{position:absolute;transform:translate(-50%,-50%);font-weight:800;font-size:16px;padding:1px 6px;border-radius:10px;background:#b3261e;color:#fff;animation:arSplat .9s forwards;pointer-events:none}
#arena .ar-splats span.zero{background:#2f5fb3}
#arena .ar-splats span.mine{background:#c6611a}
#arena .ar-splats span.word{background:#2c6e3a;font-size:13px}
@keyframes arSplat{0%{opacity:0;margin-top:6px}15%{opacity:1;margin-top:0}75%{opacity:1}100%{opacity:0;margin-top:-18px}}
#arena .ar-shout{position:absolute;left:50%;top:32%;transform:translateX(-50%);width:min(86vw,380px);text-align:center;font-size:15px;background:rgba(28,18,12,.85);border-radius:10px;padding:8px 12px;opacity:0;transition:opacity .25s}
#arena .ar-shout.on{opacity:1}
#arena .ar-btns{position:absolute;right:calc(env(safe-area-inset-right) + 12px);bottom:calc(env(safe-area-inset-bottom) + 18px);display:grid;grid-template-columns:auto auto;grid-template-areas:"eat guard" "dodge dodge";gap:10px;justify-items:end}
#arena .ar-btns button{position:relative;border:2px solid #c9a15a;background:rgba(40,26,16,.9);color:#fff8e8;border-radius:40px;min-width:64px;min-height:64px;padding:6px 10px;display:flex;flex-direction:column;align-items:center;justify-content:center}
#arena .ar-btns button b{font-size:14px}
#arena .ar-btns button small{font-size:10px;opacity:.85;max-width:70px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#arena .ar-btns kbd{display:none;font-size:10px;opacity:.7}
body.desk #arena .ar-btns kbd{display:block}
#arena .ar-eat{grid-area:eat}#arena .ar-guard{grid-area:guard;border-color:#ffd54a!important}
#arena .ar-dodge{grid-area:dodge;min-width:150px!important;min-height:76px!important;border-color:#ff8a6a!important;background:rgba(120,30,18,.92)!important}
#arena .ar-btns button.cool{opacity:.45}
#arena .ar-btns button.hot{box-shadow:0 0 0 4px rgba(255,213,74,.7);animation:arPulse .5s infinite alternate}
@keyframes arPulse{to{box-shadow:0 0 0 8px rgba(255,213,74,.25)}}
#arena .ar-btns button:disabled{opacity:.35}
#arena .ar-dev{position:absolute;left:10px;top:calc(env(safe-area-inset-top) + 108px);font-size:12px;border-radius:8px;border:1px dashed #f3d79a;background:rgba(0,0,0,.6);color:#f3d79a;padding:4px 8px}
#arena .ar-card{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:min(90vw,420px);max-height:80vh;overflow:auto;background:rgba(28,18,12,.95);border:1px solid #c9a15a;border-radius:14px;padding:14px 16px;box-sizing:border-box;pointer-events:auto}
#arena .ar-card h2{font-family:Cinzel,serif;font-size:18px;color:#f3d79a;margin:2px 0 8px}
#arena .ar-card h3{font-size:12px;letter-spacing:.08em;text-transform:uppercase;opacity:.75;margin:0}
#arena .ar-card p{margin:6px 0;font-size:14px;line-height:1.35}
#arena .ar-card .teach{display:grid;grid-template-columns:28px 1fr;gap:8px;align-items:center;margin:6px 0;font-size:13.5px}
#arena .tile{display:block;width:26px;height:18px;border-radius:50%}
#arena .tile.red{background:radial-gradient(#ff8d1f,#da170e)}#arena .tile.gold{background:radial-gradient(#fff2a8,#e0a800)}
#arena .tile.ring{background:radial-gradient(transparent 45%,#da170e 47%)}#arena .tile.two{background:linear-gradient(90deg,#b64 45%,transparent 45% 55%,#b64 55%)}
#arena .tile.eat{background:#6dc26b}
#arena .ar-card .row{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px}
#arena .ar-card .row button{flex:1;min-height:44px;border-radius:10px;border:1px solid #c9a15a;background:#3b2718;color:#fff8e8;font-size:15px}
#arena .ar-card .row button.primary{background:#9a6a24;border-color:#f3d79a}
body.arenaHit #world{animation:arShake .2s}
@keyframes arShake{25%{translate:-4px 3px}50%{translate:3px -2px}75%{translate:-2px 1px}}
body.arena #stick{z-index:41}
body.arena :is(#health,#bearing,#range,#advance,#skillAct,#vowChoose,#quest){display:none!important}
`
  document.head.append(style)
  document.body.append(root)
  const $ = (q) => root.querySelector(q)
  const top = $('.ar-top'),
    hint = $('.ar-hint'),
    tags = $('.ar-tags'),
    splats = $('.ar-splats'),
    card = $('.ar-card'),
    shoutEl = $('.ar-shout')
  const group = new T.Group()
  view.scene.add(group)
  const dummy = { g: new T.Object3D() }

  let F = null // the running fight: { id, a, opts, rigs, teles, paused, dash, losses, ... }
  const losses = {}

  // ---------- 3D ----------
  function floor(parent, geo, color, opacity, y) {
    const m = new T.Mesh(geo, new T.MeshBasicMaterial({ color, opacity, transparent: true, side: T.DoubleSide, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }))
    m.rotation.x = -PI / 2
    m.position.y = y
    m.renderOrder = 5
    parent.add(m)
    return m
  }
  function teleMesh(t) {
    const g = new T.Group()
    g.position.set(t.x, elevation(t.x, t.z) + 0.14, t.z)
    g.rotation.y = t.a || 0
    const line = t.sh === 'line'
    const w = t.sh === 'cone' ? t.w : PI * 2
    const geo = line ? new T.PlaneGeometry(t.w, t.r).translate(0, -t.r / 2, 0) : new T.RingGeometry(t.r2 || 0, t.r, 48, 1, -PI / 2 - w / 2, w)
    const [base, fillC, edge] = t.parry ? [0xd29a00, 0xffe36a, 0xfff6c0] : [0xda170e, 0xff8d1f, 0xffec8c]
    floor(g, geo, base, 0.4, 0)
    const fill = floor(g, geo.clone(), fillC, 0.75, 0.03)
    if (line) for (const i of [-1, 1]) floor(g, new T.PlaneGeometry(0.14, t.r), edge, 1, 0.05).position.set((i * t.w) / 2, 0.05, t.r / 2)
    else for (const r of [t.r, t.r2].filter(Boolean)) floor(g, new T.RingGeometry(r - 0.08, r + 0.08, 48, 1, -PI / 2 - w / 2, w), edge, 1, 0.05)
    g.fill = fill
    group.add(g)
    return g
  }
  function dropMesh(g) {
    if (!g) return
    g.traverse((o) => {
      o.geometry?.dispose()
      o.material?.dispose()
    })
    g.removeFromParent()
  }
  function rigFor(f) {
    const r = person(f.look, false, f.kit || {})
    r.g.traverse((m) => (m.frustumCulled = false))
    group.add(r.g)
    return r
  }

  // ---------- the fight ----------
  function spots(n) {
    // Walkable places 4.5-7 m off, spread round Lucius, the first in front of the camera.
    const out = []
    const yaw = view.yaw ?? 0
    for (let k = 0; out.length < n && k < 48; k++) {
      const ang = yaw + PI + (k % 12) * ((PI * 2) / 12) * (k % 2 ? -1 : 1) * 0.5 + (k >= 12 ? 0.3 : 0)
      const r = 5 + (k % 3) * 0.8
      const q = { x: p.x + sin(ang) * r, z: p.z + cos(ang) * r }
      if (!open(q.x, q.z) || out.some((o) => hypot(o.x - q.x, o.z - q.z) < 2.4)) continue
      out.push(q)
    }
    while (out.length < n) out.push({ x: p.x + 2 + out.length, z: p.z + 2 })
    return out
  }
  function begin(steady = false) {
    for (const r of F.rigs) r && group.remove(r.g)
    for (const g of F.teles.values()) dropMesh(g)
    F.rigs = []
    F.teles = new Map()
    tags.replaceChildren()
    splats.replaceChildren()
    if (F.home) Object.assign(p, F.home)
    F.home = { x: p.x, z: p.z }
    const hero = fighter(s)
    hero.missile = !!equipment[s.kit.weapon]?.missile
    F.w = s.vows?.active
      ? watchVow(s, { now: 0, ring: RULES.radius - 1, centre: { x: p.x, z: p.z }, weapon: s.kit.weapon, onBreak: (v) => (C.notify?.(vows[v].name + ' broken · the protection lapses', 3000), C.save?.()) })
      : null
    F.a = createArena(F.id, { hero, centre: p, open, spots: spots(4), w: F.w, steady })
    F.dash = null
    F.last = { x: p.x, z: p.z }
    F.vel = { x: 0, z: 0 }
    F.xp = 0
    F.steady = steady
    handle(arenaTick(F.a, 0, p))
    paintMe()
  }
  function start(id, opts = {}) {
    if (F) stop()
    const def = FIGHTS[id]
    F = { id, def, opts, rigs: [], teles: new Map(), paused: true, home: null }
    root.hidden = false
    document.body.classList.add('duel', 'arena')
    view.reset?.()
    C.halt?.()
    if (def.at) Object.assign(p, def.at) // a fight that has its own ground (the Saturn steps)
    $('.ar-top strong').textContent = opts.title || def.title
    $('.ar-dev').hidden = !dev()
    begin()
    intro()
    return stop
  }
  function stop() {
    if (!F) return
    if (F.w && !F.w.over) F.w.end(false)
    for (const r of F.rigs) r && group.remove(r.g)
    for (const g of F.teles.values()) dropMesh(g)
    F = null
    root.hidden = true
    card.hidden = true
    tags.replaceChildren()
    document.body.classList.remove('duel', 'arena', 'arenaHit')
    C.hud?.()
  }
  function finish(status, extra) {
    const done = F.opts.onEnd
    stop()
    done?.(status, extra)
  }

  // ---------- cards ----------
  function showCard(html) {
    card.innerHTML = html
    card.hidden = false
    F.paused = true
  }
  function intro() {
    const def = F.def
    const foes = [...new Set(def.foes.concat((def.phases || []).flatMap((ph) => ph.adds || [])))]
    showCard(
      '<h3>' + esc(F.opts.kicker || 'A fight') + '</h3><h2>' + esc(F.opts.title || def.title) + '</h2>' +
        (F.opts.start ? '<p>' + esc(F.opts.start) + '</p>' : '') +
        '<p>You strike on your own when a man is in reach: walk up to him (tap one to choose him).</p>' +
        def.teach.map((k) => '<div class="teach">' + TEACH[k][0] + '<span>' + TEACH[k][1] + '</span></div>').join('') +
        '<div class="row"><button class="primary" data-ar="ready">Ready</button></div>',
    )
    F.foesSeen = foes
  }
  const lineHtml = (list) => (list || []).map(([who, line]) => '<p>' + (who ? '<b>' + esc(who) + ':</b> ' : '') + esc(line) + '</p>').join('')
  function ended(status) {
    const a = F.a
    if (status === 'won') {
      C.save?.()
      C.hud?.()
      C.sound?.([294, 440, 587])
      showCard(
        '<h3>' + esc(F.opts.title || F.def.title) + '</h3><h2>Won</h2>' + lineHtml(F.opts.win) +
          '<p><small>+' + F.xp + ' ' + hitSkill(s) + ' XP · ' + a.stats.dodges + ' dodges · ' + a.stats.parries + ' turned · hit by ' + a.stats.hitBy + ' big blows</small></p>' +
          '<div class="row"><button class="primary" data-ar="won">Continue</button></div>',
      )
    } else {
      losses[F.id] = (losses[F.id] || 0) + 1
      C.save?.()
      C.sound?.([196, 147, 110])
      const n = losses[F.id]
      showCard(
        '<h3>' + esc(F.opts.title || F.def.title) + '</h3><h2>' + (a.fled ? 'You backed off' : 'You go down') + '</h2>' + lineHtml(F.opts.lose) +
          '<p><small>Watch the ground: red means move, gold means Guard. ' + (a.stats.hitBy ? 'The big blows caught you ' + a.stats.hitBy + ' times.' : '') + '</small></p>' +
          '<div class="row"><button class="primary" data-ar="again">Try again</button>' +
          (n >= 2 ? '<button data-ar="steady">Try again, steadier</button>' : '') +
          '<button data-ar="lost">Later</button></div>',
      )
    }
  }

  // ---------- input ----------
  function act(k) {
    if (!F) return
    if (k === 'ready') {
      card.hidden = true
      F.paused = false
      return
    }
    if (k === 'won') return finish('won', { hp: F.a.hero.hp, max: F.a.hero.max })
    if (k === 'lost') return finish('lost')
    if (k === 'again' || k === 'steady') {
      card.hidden = true
      begin(k === 'steady' || F.steady)
      F.paused = false
      return
    }
    if (k === 'win') {
      handle(arenaSettle(F.a, 'won'))
      return
    }
    if (F.paused || F.a.status !== 'play') return
    if (k === 'dodge') return dodge()
    if (k === 'guard') {
      if (arenaGuard(F.a)) {
        C.sound?.([520])
        handle([])
      }
      return
    }
    if (k === 'eat') {
      const food = bestFood(s.bag, healing)
      if (!food) return
      const got = arenaEat(F.a, healing[food])
      if (got) {
        if (!--s.bag[food]) delete s.bag[food]
        splat(p, '+' + got, 'word')
        C.sound?.([329, 440])
        C.save?.()
      }
    }
  }
  function dodge() {
    const moving = hypot(F.vel.x, F.vel.z) > 1.2
    // Stamina: a dodge with too little left is only a stumble.
    const ok = C.stamina ? C.stamina() !== false : true
    const d = arenaDodge(F.a, p, moving ? F.vel : null, ok)
    if (!d) return
    C.halt?.()
    F.dash = { ...d, t: 0, from: { x: p.x, z: p.z } }
    C.sound?.([ok ? 640 : 300])
  }
  root.addEventListener('click', (e) => {
    const b = e.target.closest('[data-ar]')
    if (!b) return
    e.stopPropagation()
    act(b.dataset.ar)
  })
  // Touch: the Dodge button answers on the finger going down (no 300 ms wait for a click).
  for (const k of ['dodge', 'guard']) {
    const b = $('[data-ar="' + k + '"]')
    b.addEventListener('pointerdown', (e) => {
      e.preventDefault()
      e.stopPropagation()
      b.dataset.down = '1'
      act(k)
    })
    b.addEventListener('click', (e) => {
      e.stopPropagation()
      if (b.dataset.down) delete b.dataset.down
      else act(k)
    })
  }
  addEventListener(
    'keydown',
    (e) => {
      if (!F) return
      const k = e.key.toLowerCase()
      if (!card.hidden) {
        if (k === 'enter' || k === ' ') {
          e.preventDefault()
          e.stopImmediatePropagation()
          card.querySelector('button.primary')?.click()
        }
        return
      }
      const map = { ' ': 'dodge', f: 'guard', e: 'eat', q: 'dodge' }
      if (!map[k] || e.repeat) return
      e.preventDefault()
      e.stopImmediatePropagation()
      act(map[k])
    },
    true,
  )
  // A tap on a foe chooses him. Returns true when the tap was his.
  function pick(x, y) {
    if (!F || F.paused) return false
    let best = null,
      bd = max(40, innerHeight / 18)
    for (const f of alive(F.a)) {
      const [u, v, z] = view.screen({ x: f.x, z: f.z }, 1.1)
      if (z < 0 || z > 1) continue
      const d = hypot(x - u, (y - v) * 0.8)
      if (d < bd) {
        bd = d
        best = f
      }
    }
    if (!best) return false
    arenaTarget(F.a, best.i)
    F.nextGo = 0
    return true
  }

  // ---------- each frame ----------
  function splat(at, text, kind = '') {
    const [u, v, z] = view.screen({ x: at.x, z: at.z }, 1.6)
    if (z < 0 || z > 1) return
    const el = document.createElement('span')
    el.className = kind
    el.textContent = text
    el.style.left = u + (Math.random() * 24 - 12) + 'px'
    el.style.top = v + 'px'
    splats.append(el)
    setTimeout(() => el.remove(), 900)
  }
  let shoutUntil = 0
  function shout(text, ms = 2600) {
    shoutEl.textContent = text
    shoutEl.classList.add('on')
    shoutUntil = performance.now() + ms
  }
  function handle(events) {
    const a = F.a
    for (const e of events) {
      if (e.type === 'add') {
        F.rigs[e.i] = rigFor(a.foes[e.i])
        if (!F.paused && e.i >= a.def.foes.length) shout(a.foes[e.i].name + ' joins in')
      } else if (e.type === 'tele') {
        F.teles.set(e.i, teleMesh(e.tele))
        C.sound?.(e.tele.parry ? [392, 523] : [150, 110])
      } else if (e.type === 'land') {
        dropMesh(F.teles.get(e.i))
        F.teles.delete(e.i)
        const r = F.rigs[e.i]
        if (r) strikePose(r, aim(), e.hit ? e.dmg : 0, false)
        if (e.parried) {
          splat(a.foes[e.i], 'Turned!', 'word')
          C.sound?.([660, 880])
        } else if (e.hit) {
          splat(p, e.dmg, 'mine')
          C.sound?.('hit')
          if (!document.body.classList.contains('still')) {
            document.body.classList.add('arenaHit')
            setTimeout(() => document.body.classList.remove('arenaHit'), 220)
          }
        } else C.sound?.('miss')
      } else if (e.type === 'blow') {
        if (e.from === -1) {
          const r = F.rigs[e.to]
          if (r)
            try {
              view.strikeGiant?.(r, e.dmg)
            } catch {}
          splat(a.foes[e.to], e.dmg, e.dmg ? (e.open ? 'mine' : '') : 'zero')
          if (e.dmg) {
            const xp = e.dmg * 2
            s.xp[hitSkill(s)] += xp
            F.xp += xp
          }
          C.sound?.(e.dmg ? 'hit' : 'miss')
        } else {
          const r = F.rigs[e.from]
          if (r) strikePose(r, aim(), e.dmg, false)
          splat(p, e.kind === 'block' && !e.dmg ? 'Block' : e.dmg, e.dmg ? 'mine' : 'zero')
        }
      } else if (e.type === 'down') {
        const r = F.rigs[e.i]
        if (r) r.dead = true
        dropMesh(F.teles.get(e.i))
        F.teles.delete(e.i)
        if (alive(a).length) shout(a.foes[e.i].name + ' is down')
      } else if (e.type === 'phase') {
        if (e.say) shout(e.say, 3600)
      } else if (e.type === 'won' || e.type === 'lost') {
        for (const g of F.teles.values()) dropMesh(g)
        F.teles.clear()
        F.dash = null
        setTimeout(() => F && F.a === a && ended(e.type), e.type === 'won' ? 900 : 700)
      }
    }
  }
  function aim() {
    dummy.g.position.set(p.x, elevation(p.x, p.z), p.z)
    dummy.g.updateMatrixWorld(true)
    return dummy
  }
  function paintMe() {
    const H = F.a.hero
    const b = $('.ar-me b')
    b.style.width = (100 * H.hp) / H.max + '%'
    b.classList.toggle('low', H.hp < H.max * 0.35)
    $('.ar-me em').textContent = H.hp + '/' + H.max
    const food = bestFood(s.bag, healing)
    const eat = $('.ar-eat')
    eat.disabled = !food || H.hp >= H.max
    eat.querySelector('small').textContent = food ? items[food]?.[0] || food : 'No food'
  }
  function frame(dt) {
    if (!F) return
    const a = F.a
    const now = performance.now()
    if (shoutUntil && now > shoutUntil) {
      shoutEl.classList.remove('on')
      shoutUntil = 0
    }
    // Lucius's speed (for the way a dodge goes).
    const vx = (p.x - F.last.x) / max(dt, 1e-3),
      vz = (p.z - F.last.z) / max(dt, 1e-3)
    if (!F.dash) {
      F.vel.x += (vx - F.vel.x) * 0.4
      F.vel.z += (vz - F.vel.z) * 0.4
    }
    if (F.paused) {
      if (F.home && !card.hidden && a.status === 'play') Object.assign(p, F.home) // the clock waits; so does he
    } else {
      if (F.dash) {
        const d = F.dash
        const u0 = min(1, d.t / d.dur)
        d.t += dt
        const u1 = min(1, d.t / d.dur)
        const k = u1 - u0
        const q = { x: p.x + d.dx * k, z: p.z + d.dz * k }
        if (open(q.x, q.z)) Object.assign(p, q)
        else d.t = d.dur
        if (d.t >= d.dur) F.dash = null
      }
      const moving = !!F.dash || hypot(vx, vz) > 0.6
      handle(arenaTick(a, min(dt, 0.1), p, { moving }))
      if (F?.w && !F.w.over) {
        F.w.move(a.t, p)
        F.w.weapon(a.t, s.kit.weapon)
      }
    }
    if (!F) return
    // Auto-retaliate (one thumb): standing still with no blow on its way, he closes on his man.
    if (!F.paused && a.status === 'play' && C.go && !F.dash && hypot(vx, vz) < 0.3 && !a.foes.some((f) => f.tele) && now > (F.nextGo || 0)) {
      const tg = targetOf(a, p)
      const d = tg ? hypot(tg.x - p.x, tg.z - p.z) : 0
      if (tg && d > a.hero.reach + 0.2) {
        F.nextGo = now + 700
        const k = Math.max(0, d - a.hero.reach * 0.8) / d
        C.go({ x: p.x + (tg.x - p.x) * k, z: p.z + (tg.z - p.z) * k })
      }
    }
    F.last.x = p.x
    F.last.z = p.z
    draw(dt, now / 1000)
  }
  function draw(dt, time) {
    const a = F.a
    let urgent = null
    for (const f of a.foes) {
      const r = F.rigs[f.i]
      if (!r) continue
      r.g.position.set(f.x, elevation(f.x, f.z), f.z)
      r.g.rotation.y = f.yaw
      animate(r, time, dt, false, false, !!f.tele)
      const g = F.teles.get(f.i)
      if (g && f.tele) {
        const u = min(1, (a.t - f.tele.start) / (f.tele.end - f.tele.start))
        if (f.tele.sh === 'line') g.fill.scale.y = max(0.02, u)
        else if (f.tele.sh === 'ring') g.fill.scale.setScalar(1)
        else g.fill.scale.setScalar(max(0.02, u))
        g.fill.material.opacity = 0.35 + 0.5 * u
        if (!urgent || f.tele.end < urgent.end) urgent = f.tele
      }
    }
    // The hint: the next blow to land, and what to do about it.
    let text = '',
      cls = ''
    if (a.status === 'play' && urgent) {
      const left = max(0, urgent.end - a.t).toFixed(1)
      const inside = inShape(urgent, p.x, p.z)
      if (urgent.parry) {
        text = urgent.name + ' · Guard! ' + left + 's'
        cls = 'gold'
      } else {
        text = urgent.name + ' · ' + (inside ? 'Dodge! ' : 'Clear ') + left + 's'
        cls = inside ? 'danger' : ''
      }
    } else if (a.status === 'play') {
      const tg = a.foes[a.target]?.hp > 0 ? a.foes[a.target] : null
      text = (tg ? 'On ' + tg.name : 'Walk up to strike') + ' · ' + alive(a).length + ' standing'
    }
    if (hint.textContent !== text) hint.textContent = text
    top.className = 'ar-top ' + cls
    $('.ar-dodge').classList.toggle('cool', a.t < a.hero.dodgeReady)
    $('.ar-dodge').classList.toggle('hot', cls === 'danger')
    $('.ar-guard').classList.toggle('cool', a.t < a.hero.guardReady)
    $('.ar-guard').classList.toggle('hot', cls === 'gold')
    paintMe()
    // Tags over the foes.
    const tg = alive(a).length ? (a.foes[a.target]?.hp > 0 ? a.foes[a.target] : null) : null
    while (tags.children.length < a.foes.length) tags.append(document.createElement('div'))
    a.foes.forEach((f, i) => {
      const el = tags.children[i]
      const [u, v, z] = view.screen({ x: f.x, z: f.z }, 2.3)
      const show = f.hp > 0 && z > 0 && z < 1
      el.hidden = !show
      if (!show) return
      el.style.left = u + 'px'
      el.style.top = v + 'px'
      el.className = (f === tg ? 'target ' : '') + (a.t < f.open ? 'open' : '')
      const html = (f.tele?.parry ? '<span class="bang">!</span>' : '') + esc(f.name) + (a.t < f.open ? ' · open' : '') + '<i><b style="width:' + (100 * f.hp) / f.max + '%"></b></i>'
      if (el.dataset.h !== html) {
        el.innerHTML = html
        el.dataset.h = html
      }
    })
  }

  // ---------- dev and tests ----------
  const api = {
    frame,
    pick,
    active: () => !!F,
    start,
    stop,
  }
  globalThis.__arena = {
    start: (id, o = {}) => start(id, { onEnd: (st) => (globalThis.__arena.result = st), ...o }),
    get state() {
      if (!F) return null
      const a = F.a
      return {
        id: F.id,
        paused: F.paused,
        card: card.hidden ? '' : card.querySelector('h2')?.textContent,
        status: a.status,
        t: a.t,
        hp: a.hero.hp,
        max: a.hero.max,
        iframe: a.hero.iframe > a.t,
        guard: a.hero.guard > a.t,
        foes: a.foes.map((f) => ({ name: f.name, hp: f.hp, max: f.max, x: f.x, z: f.z, tele: f.tele ? { name: f.tele.name, sh: f.tele.sh, parry: f.tele.parry, left: f.tele.end - a.t, inside: inShape(f.tele, p.x, p.z) } : null })),
        stats: { ...a.stats },
        me: { x: p.x, z: p.z },
        steady: !!F.steady,
      }
    },
    act,
    ready: () => act('ready'),
    dodge: () => act('dodge'),
    guard: () => act('guard'),
    win: () => act('win'),
    lose: () => F && handle(arenaSettle(F.a, 'lost')),
    result: null,
  }
  // ?arena=<id>: start a fight where Lucius stands once the game has begun (dev and playtests).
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
