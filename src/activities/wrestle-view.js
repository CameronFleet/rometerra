// The wrestling as he plays it (rules: wrestle.js), on the sand of the west yard. Fetched the first time he steps in.
// wrestleStage(ctx, { place }) -> { frame(dt), press(side), quit() }; it calls ctx.done() when he has left the ring.
// The lens stands behind Lucius: `side` 1 is the left of the picture, which is the other man's right arm.
import { createWrestle, tick, tap, gradeOf, RULES } from './wrestle.js'
import { blank } from '../people/routines.js'
import { seen, settle } from './bath-record.js'
import { screen, bend, aside, result, ease, mix, sin, cos, min, max, atan2, PI } from './bath-game.js'
import { text } from '../../quests/text-bath.js'
const W = text.wrestle
const more = `
#wrestle .bar{height:8px;margin-top:5px;border-radius:4px;background:#0008;overflow:hidden}#wrestle .bar u{display:block;height:100%;background:#8ff0c4;transform-origin:0 0}#wrestle .bar.low u{background:#ff9d7a}
#wrestle .top>div{min-width:122px}#wrestle .top i{color:#ffd23e}
#wrestle .side.look{background:#a4502acc;border-color:#ffd98a}#wrestle .side.safe{background:#14808aee;border-color:#fff}
#wrestle .big{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);padding:16px 30px;border-radius:16px;background:#c8892cf2;border:2px solid #fff1c4;font:700 26px/1.1 Cinzel,serif;pointer-events:none}`

export function wrestleStage(ctx, { place }) {
  const { s, p, view, folk, uv, world, lot: house = 'caracalla' } = ctx
  const lot = folk.lot(house), sim = lot?.sim, group = sim?.groups.find((g) => g.places[0].id === 'wrestle0')
  const foe = group?.places[0].who, other = group?.places[1].who
  if (!foe || !other) return null
  let g = null, gone = false, clock = 0, act = { kind: '', at: -9, side: 0 }
  const still = () => document.body.classList.contains('still'), pose = blank()
  const ui = screen({
    id: 'wrestle', more, leave: W.leave, press, go: start, quit,
    html: `<div class="top">${[W.you, W.man].map((n, i) => `<div data-man="${i}"><b>${n}</b><i></i><div class="bar"><u></u></div></div>`).join('')}</div><div class="big" hidden></div><div class="side l">◀<small></small></div><div class="side r">▶<small></small></div>`,
  })
  const men = [...ui.el.querySelectorAll('[data-man]')], big = ui.$('.big'), sides = [null, ui.$('.l'), ui.$('.r')]
  const home = [0.62, -0.62] // from the middle of the ring, towards the lens and away from it
  const back = aside(other, { x: place.x + place.r + 0.9, z: place.z - 0.8 }, place)

  // Both of them by one shape: who 0 Lucius, 1 the other man.
  function shape(who, o) {
    const u = clock - act.at, sway = still() ? 0 : sin(clock * 2.1 + who * 2), me = who ? 1 : -1
    o.lean = 0.34 + 0.03 * sway
    o.hipR = -0.55; o.hipL = -0.12; o.kneeR = 0.78; o.kneeL = 0.52; o.y -= 0.09
    o.armR = o.armL = -1.25 - 0.05 * sway; o.elbR = o.elbL = -0.85; o.outR = o.outL = 0.28
    if (!g) return
    if (who && g.state === 'circle') { // the arm that is low is the way in: side 1 is his right
      const k = g.low === 1 ? 'R' : 'L', up = g.low === 1 ? 'L' : 'R'
      o['arm' + k] = -0.25; o['elb' + k] = -0.25; o['out' + k] = 0.42
      o['arm' + up] = -1.75; o['elb' + up] = -0.7
    }
    if (who && g.state === 'reach') { // drawn back, then through
      const f = (g.t - g.at) / (g.till - g.at), k = g.side === 1 ? 'R' : 'L', draw = ease(f / 0.25) * (1 - ease((f - 0.68) / 0.3)), go = ease((f - 0.68) / 0.3)
      o['arm' + k] = mix(mix(-1.25, 0.35, draw), -1.6, go); o['elb' + k] = mix(mix(-0.85, -1.5, draw), -0.05, go); o['out' + k] = mix(0.28, 0.7, draw)
      o.lean += 0.22 * go; o.yaw += (g.side === 1 ? 1 : -1) * 0.35 * (draw - go)
    }
    const hit = u < 0.7 ? ease(u / 0.12) * (1 - ease((u - 0.35) / 0.35)) : 0
    if (hit && act.kind === 'slip') { if (who) o.lean += 0.4 * hit; else { const d = act.side === 1 ? -1 : 1; o.X += d * 0.5 * hit; o.lean += 0.1 * hit; o.armR = o.armL = -1.6 } }
    if (hit && act.kind === 'grip') { o.armR = o.armL = mix(o.armR, -1.6, hit); o.elbR = o.elbL = mix(o.elbR, -0.15, hit); o.Z += me * 0.2 * hit; if (who) o.lean -= 0.4 * hit }
    if (hit && act.kind === 'hurt') { if (who) o.armR = o.armL = mix(o.armR, -1.55, hit); else { o.lean -= 0.55 * hit; o.Z += 0.3 * hit; o.armR = o.armL = -0.7 } }
    if ((g.state === 'throw' && who) || (g.state === 'save' && !who)) { const w = still() ? 0 : sin(clock * 13); o.armR = -1.4 + 0.9 * w; o.armL = -1.4 - 0.9 * w; o.outR = o.outL = 0.95; o.lean = -0.22; o.hipL = -0.5 }
    if (g.state === 'down' || g.state === 'over') {
      const d = g.t - g.at, lost = g.state === 'down' ? g.side : -1, up = g.state === 'down' ? ease((d - 1.7) / 0.6) : 1
      if (lost === who) {
        const k = ease(d / 0.5) * (1 - up)
        o.down = k; o.lean = mix(o.lean, 0, k); o.hipR = -0.45 * k; o.kneeR = 0.9 * k; o.hipL *= 1 - k; o.kneeL *= 1 - k
        o.armR = o.armL = mix(o.armR, -0.4, k); o.outR = o.outL = mix(0.28, 1.0, k); o.elbR = o.elbL = -0.2
        o.high = still() ? 0 : 0.55 * sin(PI * min(1, d / 0.5)) * (d < 0.5 ? 1 : 0)
        o.Z += me * -0.35 * k
      } else if (lost >= 0) {
        const heave = ease(d / 0.18) * (1 - ease((d - 0.45) / 0.3)), cheer = ease((d - 0.8) / 0.25) * (1 - ease((d - 1.8) / 0.3))
        o.armR = mix(mix(o.armR, -2.3, heave), -2.8, cheer); o.armL = mix(o.armL, -2.3, heave); o.elbR = mix(o.elbR, -0.1, max(heave, cheer)); o.lean = mix(o.lean, 0.05, cheer)
      }
    }
    if (g.over && g.t - g.at > 0 && (g.over === 'won') === (who === 0) && g.over !== 'level') { o.armR = o.armL = -2.8; o.elbR = o.elbL = -0.15; o.lean = 0 }
  }
  foe.puppet = (q, o) => {
    q.x = mix(q.x, place.x, 0.15); q.z = mix(q.z, place.z + home[1], 0.15)
    q.y = lot.floor(q.x, q.z) ?? q.y
    o.X = q.x; o.Z = q.z; o.yaw = 0
    q.yaw = 0
    shape(1, o)
    // On his back: tipped about the hips and let down to the sand (routines.js wrestle).
    const k = o.down || 0
    o.pitch = -1.5 * k
    o.y += -0.7 * k + (o.high || 0)
    o.down = o.high = 0
  }
  function him(a) {
    if (gone) return
    Object.assign(pose, blank(), { down: 0, high: 0 })
    shape(0, pose)
    bend(a, pose)
    const k = pose.down
    a.rig.rotation.x = -1.5 * k // (his own frame: he faces the other way, so left and right change over)
    a.rig.position.set(-pose.X, pose.y + 0.14 * k + pose.high, -pose.Z + 0.85 * k)
  }
  view.hero.pose = him

  const tellSides = () => {
    for (const i of [1, 2]) {
      const reach = g?.state === 'reach' && !g.over, from = reach && g.side === i, way = g?.state === 'circle' && !g.over && g.low === i
      sides[i].classList.toggle('look', !!from)
      sides[i].classList.toggle('safe', reach && !from)
      sides[i].lastChild.textContent = from ? W.reaches : reach ? W.slip : way ? W.open : ''
    }
  }
  function tell(e) {
    const note = (kind, side = 0) => (act = { kind, at: clock, side })
    if (e.type === 'slip') note('slip', e.side), ui.say(e.sharp ? W.sharp : W.slipped, 0.8), ctx.sound(e.sharp ? [523, 659] : [440], 0.07)
    else if (e.type === 'grip') note('grip', e.side), ui.say(W.grip, 0.8), ctx.sound([392], 0.08)
    else if (['shove', 'wrong', 'caught'].includes(e.type)) note('hurt', e.side), ui.say(W[e.type], 0.9), ctx.sound([165], 0.1)
    else if (e.type === 'feint') ui.say(W.feint, 0.7)
    else if (e.type === 'saved') ui.say(W.saved, 1), ctx.sound([440, 523])
    else if (e.type === 'away') ui.say(W.away, 1)
    else if (e.type === 'fall') ui.say((e.who ? W.fell : W.fellYou).replace('{n}', e.falls[1 - e.who]), 1.8), ctx.sound(e.who ? [523, 784] : [165, 131])
    else if (e.type === 'over') over(e)
  }
  function over(e) {
    const last = settle(s, 'wrestle', { result: e.result, best: e.falls[0] })
    ctx.save()
    ctx.hud()
    ctx.sound(e.result === 'won' ? [523, 659, 784] : [330, 262])
    setTimeout(() => gone || ui.lay(W.over[e.result], result(W, last, seen(s, 'wrestle'), [W.count.replace('{you}', e.falls[0]).replace('{man}', W.man).replace('{x}', e.falls[1])]), W.again), 1300)
  }
  function start() {
    g = createWrestle({ grade: gradeOf(seen(s, 'wrestle').won) })
    act = { kind: '', at: -9, side: 0 }
    ui.say(W.ready, 1.2)
  }
  function press(side) {
    if (!g || g.over || !ui.card.hidden) return
    ui.flash(side)
    return tap(g, side)
  }
  function frame(dt) {
    if (gone) return
    if (folk.lot(house)?.sim !== sim || view.region) return quit()
    const at = world(place.x, place.z + home[0]), to = world(place.x, place.z + home[1]), wide = innerWidth > innerHeight
    p.x = mix(p.x, at.x, min(1, dt * 6)); p.z = mix(p.z, at.z, min(1, dt * 6))
    view.aimLens({ yaw: ctx.yaw, pitch: wide ? 0.26 : 0.3, zoom: wide ? 8 : 9.5, quick: true, bare: true, face: atan2(to.x - at.x, to.z - at.z), ring: { ...world(place.x, place.z), r: 5 } })
    clock += dt
    if (g && ui.card.hidden) for (const e of tick(g, dt)) tell(e)
    ui.frame(dt)
    tellSides()
    men.forEach((q, i) => {
      q.querySelector('i').textContent = '●'.repeat(g?.falls[i] || 0) || '·'
      const bar = q.querySelector('.bar'), k = g ? g.bal[i] / 100 : 1
      bar.firstChild.style.transform = `scaleX(${k})`
      bar.classList.toggle('low', k < 0.35)
    })
    const now = g && !g.over && (g.state === 'throw' ? W.throwNow : g.state === 'save' ? W.saveNow : '')
    big.hidden = !now
    if (now && big.textContent !== now) big.textContent = now
  }
  function quit() {
    if (gone) return
    gone = true
    ui.close()
    if (view.hero.pose === him) view.hero.pose = null
    foe.puppet = null
    back()
    view.aimLens(null)
    ctx.done()
  }
  if (seen(s, 'wrestle').played) start()
  else ui.lay(W.title, W.how.map((l) => `<p>${l}</p>`).join(''), W.begin)
  return { frame, press, quit, get game() { return g }, el: ui.el }
}
