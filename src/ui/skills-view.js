// M2 (W3): Athletics and Pietas in the world. One stage main.js mounts with a few lines marked
// `// M2 hook`:
//   - stamina (stamina.js): a thin ring round the health orb; running pace and dodges;
//   - shortcuts (shortcuts.js): map pins with a lock and the requirement, a prompt at either end,
//     the planner for walks and Go, and the traversal (climb, rope, swim, roofs) as a cheap
//     animation of Lucius along the shortcut's line (p.lift raises or sinks him);
//   - courses (courses.js): the Circus lap and the Campus course, timed, with one gate marker;
//   - Pietas (pietas.js): offerings at the crossroads shrines (a 5 s rite, then the shrine
//     rests), temple rites (the rite rhythm game), the vow teachers;
//   - vows (vows.js): arena shrines (stand 2 s: the vows you know, to make or change one, or to
//     relight Vesta's lamp) and the HUD chip with the vow and its obligation during a fight.
// Rules live in the pure modules; this file only draws and routes taps. Cheap: two instanced
// meshes for every marker in the city, one gate marker while a course runs, a few DOM nodes.
import * as T from 'three'
import { level } from '../player/xp.js'
import { money } from '../game/game.js'
import { skillOpen, lockedSkills } from '../buildings/gates.js'
import { TUNE } from '../player/tuning.js'
import { createStamina, stepStamina, dodge as spend, pace as staminaPace, runningNow } from '../player/stamina.js'
import * as SC from '../map/shortcuts.js'
import * as C from '../player/courses.js'
import { crossroads, temples, offer, offerable, resting, riteBlocked, riteData, riteStart, riteDone, riteXp, festival, dailyDue } from '../player/pietas.js'
import { vows, arenaShrines, teachers, teachBlocked, teach, current as liveVow, change as changeVow, make as makeVow, blocked as vowBlocked, cost as vowCost, hooks as vowHooks } from '../quests/vows.js'
import { mapExtras } from '../map/map.js'
import { minigames } from '../game/registry.js'
import { items } from '../game/game.js'
import { text as ink2 } from '../../quests/text-ink2.js'

const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)
const kindVerb = { gap: 'Squeeze through', roofs: 'Over the roofs', scaffold: 'Climb the scaffold', swim: 'Swim', stair: 'Take the stair', rope: 'Rope down', climb: 'Climb' }
const hint = { mars: 'stay in the ring', apollo: 'a missile hit every 20 s', vesta: 'keep the lamp lit', carna: 'no weapon swaps', jupiter: 'strike first', junoSospita: 'an offering at each niche', neptune: 'stay in the water', disPater: 'speak to no one' }
const godName = (id) => vows[id].name.replace('Vow to ', '').replace(' (minor)', '')

const css = `
#skillsHud{position:fixed;left:19px;top:120px;display:flex;flex-direction:column;gap:4px;pointer-events:none;z-index:4;min-width:114px}
#skillsHud[hidden]{display:none}
#stam{position:fixed;z-index:4;pointer-events:none;border-radius:50%;--full:1;--ring:#e7cf6a;background:conic-gradient(var(--ring) calc(var(--full)*1turn),#1a1210b0 0);-webkit-mask:radial-gradient(farthest-side,#0000 calc(100% - 4px),#000 calc(100% - 3.5px));mask:radial-gradient(farthest-side,#0000 calc(100% - 4px),#000 calc(100% - 3.5px))}
#stam[hidden]{display:none}
#stam.tired{--ring:#ff6a45;animation:tired .7s ease-in-out infinite alternate}
@keyframes tired{to{opacity:.45}}
.still #stam.tired{animation:none}
#skillsHud .chip{align-self:flex-start;max-width:min(58vw,230px);background:#271914e6;color:#ffe7b5;border-radius:9px;padding:3px 8px;font:650 11px/15px system-ui,sans-serif;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#skillsHud .chip b{color:#fff}
#skillsHud .chip.broken{background:#6d2318e6}
#skillsHud .chip.warn{background:#7a4a12e6}
#skillsHud .chip.tired{color:#ffb79d}
#skillAct{position:fixed;left:50%;translate:-50%;bottom:calc(var(--safe,0px) + 138px);display:flex;gap:6px;z-index:5;max-width:92vw;flex-wrap:wrap;justify-content:center}
#skillAct[hidden],body:has(#veil:not([hidden])) #skillAct{display:none}
#skillAct button{font:650 13px/1.2 system-ui,sans-serif;padding:9px 13px;border-radius:13px;border:1px solid #e2ae5f;background:#3b2a1df2;color:#fff3d6;min-height:40px}
#skillAct button.locked{background:#3a3532f2;border-color:#8d8379;color:#d9d1c6}
#skillAct button.go{background:#7b4a17f2}
#vowChoose{position:fixed;left:50%;translate:-50%;bottom:calc(var(--safe,0px) + 190px);z-index:30;background:#1d1410f2;border:1px solid #e2ae5f;border-radius:14px;padding:8px;display:flex;flex-direction:column;gap:6px;max-width:92vw;color:#ffe7b5;font:600 12px/1.3 system-ui,sans-serif}
#vowChoose[hidden]{display:none}
#vowChoose .row{display:flex;gap:6px;flex-wrap:wrap;justify-content:center}
#vowChoose button{font:650 12px/1.2 system-ui,sans-serif;padding:8px 10px;border-radius:11px;border:1px solid #e2ae5f;background:#4a3020;color:#fff3d6;min-height:38px}
#vowChoose button:disabled{opacity:.45}
#vowChoose button small{display:block;font-weight:500;opacity:.8}
`

export function skillsStage(s, view, deps) {
  const { p, save, hud, notify, sound, travel, walk, getPath, m1, display, btn, close } = deps
  const style = document.createElement('style')
  style.textContent = css
  document.head.append(style)
  const box = document.createElement('div')
  box.id = 'skillsHud'
  box.innerHTML = '<div class="chip" data-k="vow" hidden></div><div class="chip" data-k="course" hidden></div>'
  const bar = document.createElement('div') // stamina: a ring round the health orb
  bar.id = 'stam'
  bar.className = 'full'
  document.body.append(bar, box)
  const vowChip = box.querySelector('[data-k=vow]'),
    courseChip = box.querySelector('[data-k=course]')
  const act = document.createElement('div')
  act.id = 'skillAct'
  act.hidden = true
  document.body.append(act)
  const choose = document.createElement('div')
  choose.id = 'vowChoose'
  choose.hidden = true
  document.body.append(choose)

  const athletics = () => level(s.xp.Athletics || 0)
  const stamina = createStamina(athletics())
  const secs = () => performance.now() / 1000
  let tr = null, // a traversal in progress: { v, u, line, kind, secs, name }
    run = null, // a course run (courses.js)
    hop = 0, // a hurdle jump: seconds left
    frameNo = 0,
    actKey = '',
    shrineAt = null, // the arena shrine Lucius stands at, and since when
    shrineSince = 0,
    lemuresCtx = null // the Lemures fight's shrine context while Lucius stands at its altar

  // Build all the shortcut furniture and course posts in the same box pool.
  const posts = []
  const oak = 0x794228, ochre = 0xc98a3a, stone = 0xc6a47a
  for (const c of SC.shortcuts) SC.ends(c).forEach((end, from) => {
    const next = SC.directed(c, from)[1]
    const yaw = Math.atan2(next.x - end.x, next.z - end.z)
    // Leave the centre of the approach and the start of the traversal clear.
    const put = (x, y, z, w, h, d, tint, roll = 0) => {
      const u = x * Math.cos(yaw) + z * Math.sin(yaw)
      const v = z * Math.cos(yaw) - x * Math.sin(yaw)
      posts.push([end.x + u, y, end.z + v, w, h, d, tint, yaw, roll])
    }
    if (c.kind === 'gap') {
      for (const side of [-1, 1]) {
        put(side * 1.22, 0.48, 0, 0.88, 0.96, 0.48, stone)
        put(side * 1.39, 1.23, 0, 0.54, 0.54, 0.48, ochre)
      }
    } else if (c.kind === 'stair') {
      for (let i = 1; i <= 3; i++) put(1.32, 0.16 * i, (i - 2) * 0.43, 1, 0.32 * i, 0.43, i === 3 ? ochre : stone)
    } else if (c.kind === 'rope') {
      put(1.65, 1.32, 0, 0.2, 2.64, 0.2, oak)
      put(1.24, 2.5, 0, 1.21, 0.16, 0.21, ochre)
      put(0.84, 1.32, 0, 0.085, 2.5, 0.085, 0xffdd8c)
      put(0.84, 2.49, 0, 0.2, 0.24, 0.26, 0xffdd8c)
    } else if (c.kind === 'swim') {
      for (const z of [-0.39, 0.39]) put(1.29, 0.46, z, 0.18, 0.92, 0.18, oak)
      put(1.29, 0.67, 0, 0.24, 0.22, 1.1, 0x4b9da5)
    } else {
      const scaffold = c.kind === 'scaffold'
      for (const side of [-1, 1]) put(1.39 + side * 0.44, 1.12, 0, 0.13, 2.24, 0.15, oak)
      if (scaffold) {
        put(1.39, 1.12, 0.12, 0.1, 2.33, 0.1, ochre, 0.39)
        put(1.39, 2.29, 0, 1.5, 0.12, 0.84, ochre)
      } else {
        for (const y of [0.51, 1.09, 1.67]) put(1.39, y, 0, 0.9, 0.11, 0.12, ochre)
        put(1.39, 2.27, 0, 1.21, 0.15, 0.52, 0xba522a)
      }
    }
  })
  for (const { start } of Object.values(C.courses)) posts.push([start.x, 1.2, start.z, 0.22, 2.4, 0.22, ochre])
  const postMesh = new T.InstancedMesh(new T.BoxGeometry(), new T.MeshLambertMaterial(), posts.length)
  const node = new T.Object3D()
  posts.forEach(([x, y, z, w, h, d, tint, yaw = 0, roll = 0], i) => {
    node.position.set(x, y, z)
    node.rotation.set(0, yaw, roll, 'YXZ')
    node.scale.set(w, h, d)
    node.updateMatrix()
    postMesh.setMatrixAt(i, node.matrix)
    postMesh.setColorAt(i, new T.Color(tint))
  })
  node.scale.setScalar(1)
  node.rotation.set(0, 0, 0)
  // The shrines and altars themselves are drawn with the city (compita.js, art.js).
  for (const m of [postMesh]) {
    m.frustumCulled = false // the terrain shader lifts them; they are tiny
    view.add(m, { x: 0, z: 0 }) // M3: Rome's
  }
  // The course's next gate: a ground ring and two poles, moved from gate to gate.
  const gate = new T.Group()
  const ringMat = new T.MeshBasicMaterial({ color: 0xffd34f, transparent: true, opacity: 0.75, side: T.DoubleSide, depthWrite: false })
  const ring = new T.Mesh(new T.RingGeometry(C.GATE - 0.35, C.GATE, 40).rotateX(-Math.PI / 2), ringMat)
  ring.position.y = 0.12
  gate.add(ring)
  for (const sx of [-1, 1]) {
    const pole = new T.Mesh(new T.CylinderGeometry(0.09, 0.09, 3.2, 6), new T.MeshLambertMaterial({ color: 0xffc24a }))
    pole.position.set(sx * C.GATE, 1.6, 0)
    gate.add(pole)
  }
  gate.visible = false
  gate.traverse((o) => (o.frustumCulled = false))
  view.add(gate, { x: 0, z: 0 })

  // ---- Map pins.
  const pins = new Map()
  function pinsSync() {
    for (const c of SC.shortcuts) {
      const locked = !SC.open(s, c)
      const mid = SC.along(SC.directed(c), 0.5)
      const pin = {
        id: 'sc:' + c.id,
        type: 'shortcut',
        name: c.name,
        sub: locked ? 'Locked · ' + SC.lockedText(c) : 'Shortcut · ' + c.saves + ' · ' + c.text,
        x: mid.x,
        z: mid.z,
        locked,
        link: c.line,
        act: 'm1 shortcut ' + c.id,
      }
      const had = pins.get(pin.id)
      if (had) Object.assign(had, pin)
      else (pins.set(pin.id, pin), mapExtras.push(pin))
    }
    const training = [
      ...Object.values(C.courses).map((c) => ({ id: 'course:' + c.id, name: c.name, sub: c.sub + (C.best(s, c.id) ? ' · best ' + C.clock(C.best(s, c.id)) : '') + (C.blocked(s, c.id) ? ' · ' + C.blocked(s, c.id) : ''), ...c.start, act: 'm1 course ' + c.id })),
      ...crossroads.map((q) => ({ id: 'lar:' + q.id, name: q.name, sub: q.sub + ' · offerings', x: q.x, z: q.z, act: 'm1 goto lar:' + q.id })),
      ...temples.map((q) => ({ id: 'rite:' + q.id, name: q.name + ' · rite', sub: q.sub, x: q.x, z: q.z, act: 'm1 goto rite:' + q.id })),
      ...arenaShrines.map((q) => ({ id: 'ara:' + q.id, name: q.name, sub: q.sub + ' · stand 2 s to make a vow', x: q.x, z: q.z, act: 'm1 goto ara:' + q.id })),
      ...teachers.map((q) => ({ id: 'teach:' + q.id, name: q.name, sub: q.sub, x: q.x, z: q.z, act: 'm1 goto teach:' + q.id })),
    ]
    for (const t of training) {
      const pin = { ...t, type: 'training', tier: 1, pri: 5 }
      const had = pins.get(pin.id)
      if (had) Object.assign(had, pin)
      else (pins.set(pin.id, pin), mapExtras.push(pin))
    }
  }
  pinsSync()
  const placeOf = (key) => {
    const [kind, id] = key.split(':')
    if (kind === 'lar') return crossroads.find((q) => q.id === id)
    if (kind === 'rite') return temples.find((q) => q.id === id)
    if (kind === 'ara') return arenaShrines.find((q) => q.id === id)
    if (kind === 'teach') return teachers.find((q) => q.id === id)
    return null
  }

  // ---- Shortcuts.
  const walkFn = (a, d) => deps.journey(a, d)
  // Main's travel(): a route that takes an open shortcut when it saves enough (or `dest.shortcut`).
  function plan(dest) {
    if (!dest || tr) return null
    if (dest.shortcut) return SC.plan(s, p, dest, walkFn, { only: dest.shortcut })?.path || null
    if (!(dist(p, dest) > 60) || !SC.shortcuts.some((c) => SC.open(s, c))) return null
    return SC.plan(s, p, dest, walkFn)?.path || null
  }
  // Take a shortcut from where Lucius stands (within reach of one end): the traversal starts now.
  function take(c, from) {
    if (!SC.open(s, c)) {
      notify(c.name + ' · ' + SC.requirement(c) + ' · ' + SC.missing(s, c).map((m) => m.text).join(', ') + ' needed', 3600)
      sound?.([196, 165])
      return false
    }
    const line = SC.directed(c, from)
    const end = line.at(-1)
    walk([{ x: end.x, z: end.z, via: c.id, from, line }])
    return true
  }
  // A map pin: locked tells what it needs; open walks to the nearer end and takes it.
  function goShortcut(id) {
    const c = SC.byId(id)
    if (!c) return
    if (!SC.open(s, c)) {
      close?.()
      return take(c, 0)
    }
    const [a, b] = SC.ends(c)
    const from = dist(p, a) <= dist(p, b) ? 0 : 1
    const far = from ? a : b
    travel({ x: far.x, z: far.z, shortcut: id, across: true })
  }
  // Each frame while path[0] is a via point. Returns true on the frame the far end is reached.
  function traverse(path, dt) {
    const v = path[0]
    if (!tr || tr.v !== v) {
      const c = SC.byId(v.via)
      const line = [...(v.line || [])]
      if (!line.length || dist(p, line[0]) > 0.3) line.unshift({ x: p.x, z: p.z })
      const kind = c?.kind || v.kind || 'swim'
      const length = SC.length(line.map((q) => [q.x, q.z]))
      tr = { v, u: 0, line, kind, secs: Math.max(0.6, length / (TUNE.shortcuts.speed[kind] || 6)), c }
      if (c) notify((kindVerb[kind] || 'Shortcut') + ' · ' + c.name, Math.min(4000, tr.secs * 1000 + 600))
      sound?.(kind === 'swim' ? [220, 196] : [330, 392])
    }
    tr.u += dt / tr.secs
    const q = SC.along(tr.line, tr.u)
    p.x = q.x
    p.z = q.z
    p.lift = SC.lift(tr.kind, tr.u)
    if (tr.u < 1) return false
    p.lift = 0
    p.x = v.x
    p.z = v.z
    path.shift()
    if (tr.c) {
      s.xp.Athletics = (s.xp.Athletics || 0) + SC.crossingXp(s, tr.c)
      save()
      hud?.()
    }
    tr = null
    return true
  }
  const traversing = () => !!tr

  // ---- Courses.
  function startCourse(id) {
    const r = C.start(s, id, secs())
    if (typeof r === 'string') {
      notify(C.courses[id].name + ' · ' + r + ' needed', 3200)
      return
    }
    run = r
    notify(C.courses[id].name + ' · Go! Run through the gates', 2400)
    sound?.([392, 523])
    gateShow()
  }
  function gateShow() {
    const g = run && C.courses[run.id].gates[run.at]
    gate.visible = !!g
    if (g) gate.position.set(g.x, 0, g.z)
  }
  function courseFrame() {
    if (!run) return
    const t = secs()
    const c = C.courses[run.id]
    const g = c.gates[run.at]
    // Wandered off or gave up: the run lapses.
    if (!g || dist(p, g) > 320 || C.elapsed(run, t) > 600) {
      run = null
      gate.visible = false
      notify(c.name + ' · run abandoned')
      return
    }
    if (tr) return // a swim in progress: the gate after it is checked when he climbs out
    const r = C.step(run, p, t)
    if (!r) return
    sound?.(r.done ? [523, 659, 784] : [587])
    if (r.jump) hop = 0.55
    if (r.swim) {
      const line = r.swim.map(([x, z]) => ({ x, z }))
      const end = line.at(-1)
      walk([{ x: end.x, z: end.z, via: 'swim', kind: 'swim', line }])
    }
    if (r.done) {
      const f = C.finish(s, run, t)
      run = null
      gate.visible = false
      notify(c.name + ' · ' + C.clock(f.secs) + ' · +' + f.xp + ' Athletics XP' + (f.record ? (f.first ? ' · first finish' : ' · new best') : ' · best ' + C.clock(f.best)), 5200)
      save()
      hud?.()
      pinsSync()
    } else gateShow()
  }

  // ---- Pietas at the crossroads (a 5 s rite, then the offering), temple rites, the teachers.
  let offering = null // { id, item, t0, at: {x, z} }
  function offerAt(id) {
    const k = offerable(s)[0]
    if (!skillOpen(s, 'Pietas')) return notify(lockedSkills.Pietas.note)
    if (!k) return notify('Bring a lamp, a honey cake, wine or oil to offer', 3200)
    const rest = resting(s, id)
    if (rest) return notify('The Lares here have had their due · ' + rest + ' s', 2600)
    offering = { id, item: k, t0: secs(), at: { x: p.x, z: p.z } }
    sound?.([392])
  }
  function offeringFrame() {
    if (!offering) return
    if (dist(p, offering.at) > 1.5 || getPath().length) {
      offering = null
      return notify('The offering is interrupted')
    }
    if (secs() - offering.t0 < TUNE.pietas.offerSeconds) return
    const r = offer(s, offering.item, offering.id)
    offering = null
    notify(r || 'The Lares ignore you', 4200)
    if (r) {
      sound?.([440, 554])
      save()
      hud?.()
    }
  }
  let halt = null
  function rite(id) {
    const q = temples.find((x) => x.id === id)
    const why = riteBlocked(s)
    if (!q || why) return notify('Temple rite · ' + why, 3200)
    const ext = minigames.rite
    if (!ext) return notify('The rite is not ready')
    const used = riteStart(s)
    const fest = festival(s.calendar || 0)
    save()
    const st = ext.create({ level: level(s.xp.Pietas || 0), s, data: riteData() })
    display('rite', 'Rite · ' + q.name + (fest ? ' · ' + fest.name : ''), '<div class="mgStage"></div><div class="actions">' + btn('Leave', 'close') + '</div>', 'mgPanel')
    const mount = document.querySelector('#veil .mgStage') || document.querySelector('.mgStage')
    import(ext.ui).then((m) => {
      halt = m.play(st, {
        mount,
        sound,
        onEnd(status) {
          halt?.()
          halt = null
          const xp = riteDone(s, ext.result(st))
          save()
          hud?.()
          close?.()
          notify((status === 'won' ? 'The rite is kept · ' : 'The rhythm broke · ') + (items[used]?.[0] || used) + ' offered · +' + xp + ' Pietas XP', 4200)
        },
      })
    })
  }
  function learnAt(id) {
    const t = teachers.find((x) => x.id === id)
    const r = t && teach(s, t)
    notify(r || vows[t.vow].name + ' · ' + teachBlocked(s, t), 4200)
    if (r) {
      save()
      hud?.()
    }
  }

  // ---- Vows at the arena shrines.
  function vowButtons(ctxLemures) {
    const known = s.vows?.known || []
    const w = liveVow()
    if (!skillOpen(s, 'Pietas')) return '<span>' + esc(lockedSkills.Pietas.note) + '</span>'
    if (!known.length) return '<span>You know no vows yet.</span>'
    return (
      '<span>' + (w || ctxLemures ? 'Make a new vow for the rest of the fight' : 'Make a vow before the fight') + '</span><div class="row">' +
      known
        .map((id) => {
          const why = vowBlocked(s, id) || (money(s) < vowCost(s, id) * 16 ? 'Bring ' + vowCost(s, id) + ' d' : '')
          const on = (w?.id || s.vows?.active) === id && !(w?.lapsed)
          return '<button data-vow="' + id + '"' + (why || on ? ' disabled' : '') + '>' + esc(godName(id)) + ' · ' + vowCost(s, id) + ' d<small>' + esc(on ? 'made' : why || hint[id] || '') + '</small></button>'
        })
        .join('') +
      '</div>'
    )
  }
  function chooserShow(on, ctx = null) {
    lemuresCtx = on ? ctx : null
    if (!on) {
      choose.hidden = true
      choose.dataset.k = ''
      return
    }
    choose.innerHTML = vowButtons(!!ctx)
    choose.hidden = false
  }
  choose.addEventListener('click', (e) => {
    const b = e.target.closest('button[data-vow]')
    if (!b || b.disabled) return
    e.stopPropagation()
    const id = b.dataset.vow
    const w = liveVow()
    let r
    if (lemuresCtx) {
      r = changeVow(s, null, id)
      if (r) lemuresCtx.setVow(id)
    } else if (w) r = w.change(id, w.clock ?? secs())
    else r = makeVow(s, id, 'coin')
    notify(r || vowBlocked(s, id) || 'Bring ' + vowCost(s, id) + ' denarii', 3200)
    if (r) {
      sound?.([392, 494, 587])
      save()
      hud?.()
    }
    chooserShow(true, lemuresCtx)
  })
  // The Lemures has its own scene: it tells us when Lucius has stood at its altar long enough.
  vowHooks.shrine = (on, ctx) => chooserShow(on, on ? ctx : null)
  function shrineFrame(dt) {
    if (lemuresCtx) return
    const q = arenaShrines.find((x) => dist(p, x) < 2.6) || null
    if (q !== shrineAt) {
      shrineAt = q
      shrineSince = 0
      if (!q) chooserShow(false)
    }
    if (!q || tr) return
    const was = shrineSince
    shrineSince += dt
    if (was < TUNE.vows.stand && shrineSince >= TUNE.vows.stand) {
      const w = liveVow()
      if (w?.lampOut && w.relight(secs())) notify('The lamp is lit again · Vesta’s vow holds', 3000)
      chooserShow(true)
    }
  }

  // ---- The HUD.
  function hudFrame() {
    const h = document.querySelector('#health')
    const r = h?.getBoundingClientRect()
    const show = !!r && r.height > 0 && !document.body.classList.contains('flying')
    if (box.hidden === show) box.hidden = bar.hidden = !show
    if (!show) return
    const put = (el, k, v) => el.style[k] !== v && (el.style[k] = v)
    // The ring goes round the orb; the chips stand beside it, the first level with its middle.
    const rim = 5
    put(bar, 'left', r.left - rim + 'px')
    put(bar, 'top', r.top - rim + 'px')
    put(bar, 'width', r.width + 2 * rim + 'px')
    put(bar, 'height', r.height + 2 * rim + 'px')
    put(box, 'left', Math.round(r.right + rim + 6) + 'px')
    put(box, 'top', Math.round(r.top + r.height / 2 - 11) + 'px')
  }
  function chips() {
    const k = stamina.value / stamina.max
    const full = k.toFixed(2)
    if (bar.full !== full) bar.style.setProperty('--full', (bar.full = full))
    bar.classList.toggle('tired', stamina.tired)
    bar.classList.toggle('full', k > 0.999)
    bar.title = 'Stamina ' + Math.round(stamina.value) + ' / ' + Math.round(stamina.max) + (stamina.tired ? ' · tired' : '')
    // The vow and its obligation (in a fight), or the vow made (before one), or at a shrine.
    const w = liveVow()
    let text = '',
      cls = ''
    if (w?.id) {
      const st = w.state()
      text = '<b>' + esc(godName(w.id)) + '</b> · ' + (st === 'broken' ? 'lapsed · amends owed' : st === 'lamp-out' ? 'lamp out · relight it at the altar' : 'kept · ' + hint[w.id])
      cls = st === 'broken' ? 'broken' : st === 'lamp-out' ? 'warn' : ''
    } else if (shrineAt && shrineSince < TUNE.vows.stand) text = '<b>' + esc(shrineAt.name) + '</b> · hold still…'
    else if (shrineAt && s.vows?.active) text = '<b>' + esc(godName(s.vows.active)) + '</b> · vow made'
    if (vowChip.innerHTML !== text) vowChip.innerHTML = text
    vowChip.hidden = !text
    vowChip.className = 'chip ' + cls
    // The course: gate, clock, best.
    let ct = ''
    if (run) {
      const c = C.courses[run.id]
      const b = C.best(s, run.id)
      ct = '<b>' + esc(c.name) + '</b> · ' + run.at + '/' + run.n + ' · ' + C.clock(C.elapsed(run, secs())) + (b ? ' · best ' + C.clock(b) : '')
    }
    if (courseChip.innerHTML !== ct) courseChip.innerHTML = ct
    courseChip.hidden = !ct
  }
  // The action prompt: what Lucius can do where he stands.
  function prompt() {
    let key = '',
      html = ''
    const free = !getPath().length && !tr
    const here = free && SC.at(p, 3.5)
    const course = free && !run && Object.values(C.courses).find((c) => dist(p, c.start) < 5)
    const lar = free && crossroads.find((q) => dist(p, q) < 3.5)
    const temple = free && temples.find((q) => dist(p, q) < 4)
    const teacher = free && teachers.find((q) => dist(p, q) < 4)
    if (here) {
      const { c, from } = here
      const ok = SC.open(s, c)
      key = 'sc ' + c.id + ' ' + from + ' ' + ok
      html = '<button class="' + (ok ? 'go' : 'locked') + '" data-act="m1 take ' + c.id + ':' + from + '">' + (ok ? esc(kindVerb[c.kind] || 'Take') + ' · ' + esc(c.name) : 'Locked · ' + esc(c.name) + ' · ' + esc(SC.requirement(c))) + '</button>'
    } else if (course) {
      const why = C.blocked(s, course.id)
      const b = C.best(s, course.id)
      key = 'course ' + course.id + ' ' + why + ' ' + b
      html = '<button class="' + (why ? 'locked' : 'go') + '" data-act="m1 course-start ' + course.id + '">' + (why ? esc(course.name) + ' · ' + why : 'Start · ' + esc(course.name) + (b ? ' · best ' + C.clock(b) : '')) + '</button>'
    } else if (lar) {
      const k = offerable(s)[0]
      const open = skillOpen(s, 'Pietas')
      const rest = resting(s, lar.id)
      const busy = offering?.id === lar.id
      key = 'lar ' + lar.id + ' ' + k + ' ' + open + ' ' + rest + ' ' + busy + ' ' + dailyDue(s)
      html =
        '<button class="' + (open && k && !rest && !busy ? 'go' : 'locked') + '" data-act="m1 offer ' + lar.id + '">' +
        (!open
          ? 'The Lares · learn Pietas first'
          : busy
            ? 'Offering…'
            : rest
              ? 'The Lares are content · ' + rest + ' s'
              : k
                ? 'Offer ' + esc(items[k]?.[0]?.toLowerCase() || k) + ' · +' + TUNE.pietas.offerings[k] * (dailyDue(s) ? TUNE.pietas.daily : 1) + ' Pietas'
                : 'Lares · bring a lamp or a cake') +
        '</button>'
    } else if (temple) {
      const why = riteBlocked(s)
      const fest = festival(s.calendar || 0)
      key = 'rite ' + temple.id + ' ' + why + ' ' + !!fest
      html =
        '<button class="' + (why ? 'locked' : 'go') + '" data-act="m1 rite ' + temple.id + '">' +
        (why ? 'Temple rite · ' + esc(why) : 'Hold a rite · +' + riteXp(level(s.xp.Pietas || 0), s.calendar || 0) + ' Pietas' + (fest ? ' · ' + fest.name : '')) +
        '</button>'
    } else if (teacher) {
      const why = teachBlocked(s, teacher)
      key = 'teach ' + teacher.id + ' ' + why
      html = '<button class="' + (why ? 'locked' : 'go') + '" data-act="m1 learn ' + teacher.id + '">' + (why === 'known' ? esc(vows[teacher.vow].name) + ' · learned' : why ? esc(vows[teacher.vow].name) + ' · ' + esc(why) : 'Learn the ' + esc(vows[teacher.vow].name)) + '</button>'
    }
    const blocked = !document.querySelector('#repeat')?.hidden || !document.querySelector('#veil')?.hidden
    if (blocked) key = ''
    if (key !== actKey) {
      actKey = key
      act.innerHTML = key ? html : ''
      act.hidden = !key
    }
  }

  // ---- Each frame (main loop): dt, whether Lucius moves, and whether he wants to run.
  function frame(dt, moving, wantRun) {
    frameNo++
    // A traversal cut short (keys pressed, a new route): he lands at the far end.
    if (tr && getPath()[0] !== tr.v) {
      p.x = tr.v.x
      p.z = tr.v.z
      p.lift = 0
      tr = null
    }
    if (hop > 0 && !tr) {
      hop = Math.max(0, hop - dt)
      p.lift = 0.9 * Math.sin((Math.PI * (0.55 - hop)) / 0.55)
      if (!hop) p.lift = 0
    }
    const wasTired = stamina.tired
    stepStamina(stamina, { dt, lv: athletics(), running: wantRun && !tr && !deps.rested?.(), moving: moving && !tr })
    if (stamina.tired !== wasTired) notify(ink2.athletics.stamina[stamina.tired ? 'low' : 'back'], 2200)
    shrineFrame(dt)
    courseFrame()
    offeringFrame()
    if (frameNo % 6 === 0) {
      hudFrame()
      chips()
      prompt()
    }
    if (frameNo % 240 === 0) pinsSync()
  }
  m1.on('shortcut', goShortcut)
  m1.on('take', (x) => {
    const [id, from] = x.split(':')
    const c = SC.byId(id)
    if (c) take(c, Number(from) || 0)
  })
  m1.on('course', (id) => {
    const c = C.courses[id]
    if (!c) return
    if (dist(p, c.start) < 5) return startCourse(id)
    travel({ x: c.start.x, z: c.start.z })
  })
  m1.on('course-start', startCourse)
  m1.on('offer', offerAt)
  m1.on('rite', rite)
  m1.on('learn', learnAt)
  m1.on('goto', (key) => {
    const q = placeOf(key)
    if (q) travel({ x: q.x, z: q.z })
  })
  // For the playtests (tests/m2-skills.js), like window.__lemures: walk with the real travel().
  globalThis.__skills = {
    walkTo: (x, z) => travel({ x, z }),
    get p() {
      return { x: p.x, z: p.z, lift: p.lift || 0 }
    },
    get run() {
      return run && { ...run }
    },
    get traversing() {
      return tr ? { kind: tr.kind, u: tr.u } : null
    },
    get stamina() {
      return { ...stamina }
    },
    get vow() {
      const w = liveVow()
      return w ? { id: w.id, state: w.state() } : null
    },
  }
  return {
    frame,
    plan,
    traverse,
    traversing,
    // Running pace (share of full running speed) and whether this counts as a real run.
    pace: () => staminaPace(stamina),
    running: (want) => runningNow(stamina, want) && !tr,
    refresh: () => ((stamina.value = stamina.max), (stamina.tired = false), hudFrame()), // (a swim in the great baths)
    dodge: () => spend(stamina),
    atShrine: () => !!shrineAt || arenaShrines.some((q) => dist(p, q) < 3),
    get stamina() {
      return stamina
    },
    get run() {
      return run
    },
    // M2-W10: during a lap the bearing arrow and Go point at the next gate, not the quest.
    courseGate() {
      const g = run && C.courses[run.id].gates[run.at]
      return g ? { x: g.x, z: g.z, name: C.courses[run.id].name + ' · gate ' + (run.at + 1) + ' of ' + run.n, radius: C.GATE } : null
    },
  }
}
