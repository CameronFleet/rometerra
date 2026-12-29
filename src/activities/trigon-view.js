// Trigon as he plays it (rules: trigon.js): in the yellow yard of the great baths, against the two who are always there.
// Fetched the first time he joins in. trigonStage(ctx) -> { frame(dt), quit() }; it calls ctx.done() when he has left the game.
import { createTrigon, tick, tap, coming, gradeOf, RULES } from './trigon.js'
import { handOf, blank } from '../people/routines.js'
import { screen, bend, aside, result, ease, mix, wrap, sin, cos, min, max, abs, atan2, PI } from './bath-game.js'
import { seen, settle } from './bath-record.js'
import { text } from '../../quests/text-bath.js'
const G = text.trigon
const more = `
#trigon .ring{position:absolute;left:0;top:0;width:76px;height:76px;margin:-38px;border-radius:50%;border:4px solid #fff;box-sizing:border-box;opacity:0;pointer-events:none}
#trigon .mark{border-color:#ffe08a;border-width:5px}
#trigon .open{position:absolute;left:0;top:0;transform:translate(-50%,-50%);padding:3px 10px;border-radius:9px;background:#c8892cf0;pointer-events:none;font-size:14px;white-space:nowrap}`

export function trigonStage(ctx, { place }) {
  const { s, p, view, folk, uv, world, lot: house = 'caracalla' } = ctx
  const lot = folk.lot(house), sim = lot?.sim, group = sim?.groups.find((g) => g.places[0].id === 'trigon0')
  const seats = group?.places, men = [null, seats?.[2].who, seats?.[1].who] // on his left, on his right (he stands at the corner towards the lens)
  if (!men[1] || !men[2]) return null
  const idler = seats[0].who
  const ui = screen({
    id: 'trigon', more, leave: G.leave, press, go: start, quit,
    html: `<div class="top">${[1, 0, 2].map((i) => `<div data-man="${i}"><b>${i ? G.men[i - 1] : G.you}</b><i></i></div>`).join('')}</div><div class="open" hidden>${G.unready}</div><div class="ring mark"></div><div class="ring go"></div><div class="side l">◀ ${G.men[0]}<small></small></div><div class="side r">${G.men[1]} ▶<small></small></div>`,
  })
  const { el, $, card, say: speak } = ui, ring = $('.go'), mark = $('.mark'), open = $('.open'), sides = [null, $('.l'), $('.r')]
  const clock = document.createElement('div')
  clock.className = 'clock'
  $('.top').children[1].append(clock)
  let g = null, t = 0, last = null, gone = false, fell = []
  const still = () => document.body.classList.contains('still')
  // ---- The three of them.
  const spots = [0, 1, 2].map((i) => { const a = [0, -2 * PI / 3, 2 * PI / 3][i]; return { x: place.x + place.r * 0.94 * sin(a), z: place.z + place.r * 0.94 * cos(a) } })
  const acts = [0, 1, 2].map(() => ({ kind: '', at: -9, side: 0 })), pose = blank()
  const looks = (i) => { const b = g?.balls.find((b) => (b.state === 'air' ? b.to === i || b.from === i : b.by === i)) || g?.balls[0]; const q = b && (b.at3 || spots[b.state === 'held' ? b.by : b.from === i ? b.to : b.from]); return q || { x: place.x, z: place.z } }
  // Knees bent and hands ready; both hands up as it comes; one arm back and through as it goes.
  function shape(i, o) {
    const a = acts[i], u = t - a.at, air = g?.balls.filter((b) => b.state === 'air' && b.to === i).sort((x, y) => x.till - y.till)[0], left = air ? air.till - t : 9
    const up = ease((0.55 - left) / 0.35), bob = still() ? 0 : 0.04 * sin(t * 3.3 + i * 2)
    o.hipR = o.hipL = -0.3 - bob; o.kneeR = o.kneeL = 0.55 + bob; o.y -= 0.05
    o.armR = o.armL = mix(-0.9, -1.7, up); o.elbR = o.elbL = mix(-0.85, -0.35, up); o.outR = o.outL = mix(0.14, 0.02, up)
    if (a.kind === 'throw' && u < 0.5) { const go = ease(u / 0.1) * (1 - ease((u - 0.24) / 0.26)); o.armR = mix(o.armR, -1.95, go); o.elbR = mix(o.elbR, -0.05, go); o.lean = 0.3 * go; o.hipL = mix(o.hipL, -0.8, go) }
    const held = g?.balls.find((b) => b.state === 'held' && b.by === i)
    if (held) { const back = ease((t - held.at) / 0.2) * (held.hard ? 1 : 0.65); o.armR = mix(-1, 0.75, back); o.elbR = mix(-1.4, -1.75, back); o.lean = -0.2 * back }
    if (a.kind === 'drop' && u < 1.2) { const k = ease(u / 0.25) * (1 - ease((u - 0.8) / 0.4)); o.lean = 0.5 * k; o.armR = o.armL = mix(o.armR, -0.4, k); o.elbR = o.elbL = -0.2; o.head = 0.3 * sin(u * 9) * k }
    if (g?.over && t - g.t > 0.3 && ((g.over === 'won') === (i === 0) || (i && g.over === 'lost'))) { o.armR = o.armL = -2.8; o.elbR = o.elbL = -0.2; o.outR = o.outL = 0.25 }
  }
  for (const i of [1, 2]) {
    const q = men[i]
    q.puppet = (q, o) => { const to = looks(i); q.x += (spots[i].x - q.x) * 0.15; q.z += (spots[i].z - q.z) * 0.15; o.X = q.x; o.Z = q.z; o.yaw = q.yaw = q.yaw + wrap(atan2(to.x - q.x, to.z - q.z) - q.yaw) * 0.2; shape(i, o) }
    q.y = lot.floor(spots[i].x, spots[i].z) ?? q.y
  }
  // Whose corner it was steps aside and keeps the count.
  const back = idler ? aside(idler, { x: place.x + 5.2, z: place.z + 0.6 }, place) : () => {}
  function him(a) { // Lucius, by the same shape
    if (gone) return
    Object.assign(pose, blank())
    shape(0, pose)
    bend(a, pose)
    a.rig.position.y -= 0.05
  }
  view.hero.pose = him
  const hand = (i) => {
    if (i) return handOf(men[i].pose, 1, men[i].size)
    const [x, z] = uv(p), to = looks(0), a = atan2(to.x - x, to.z - z), y = lot.floor(x, z) ?? men[1].y
    return { x: x + sin(a) * 0.55, y: y + 1.5, z: z + cos(a) * 0.55 }
  }
  lot.extra = (put) => {
    if (!g) return
    for (const b of g.balls) {
      const A = b.hand || hand(b.state === 'held' ? b.by : b.from)
      if (b.state === 'held') { const h = hand(b.by); b.at3 = h; put('ball', h.x, h.y + 0.05, h.z); continue }
      const k = min(1.06, (g.t - b.at) / (b.till - b.at)), B = hand(b.to), l = Math.hypot(B.x - A.x, B.z - A.z), high = (b.hard ? 0.35 : 1.0) + l * 0.12
      b.hand = A
      b.at3 = { x: mix(A.x, B.x, k), y: mix(A.y, B.y, k) + high * 4 * k * (1 - k), z: mix(A.z, B.z, k) }
      put('ball', b.at3.x, b.at3.y, b.at3.z, g.t * 7, g.t * 5)
    }
    for (const f of fell) { const u = t - f.at; if (u < 1.6) put('ball', f.x + f.dx * min(u, 0.9), f.y0 + max(0.17, (f.y - f.y0) * (1 - u * 2.4) + 0.4 * abs(sin(u * 7)) * max(0, 1 - u)), f.z + f.dz * min(u, 0.9)) }
    fell = fell.filter((f) => t - f.at < 1.6)
  }
  // ---- What it tells him.
  const beans = () => { for (const q of el.querySelectorAll('[data-man]')) q.querySelector('i').textContent = '●'.repeat(g.drops[q.dataset.man]) || '·' }
  function tell(e) {
    const mine = e.who === 0
    if (e.type === 'throw') { acts[e.from] = { kind: 'throw', at: t }; if (e.from === 0) ctx.sound(e.hard ? [660] : [440], 0.07); else if (e.to === 0) ctx.sound(e.hard ? [294] : [262], 0.05) }
    else if (e.type === 'catch' && mine) speak(e.hard ? (e.run > 4 ? G.hard + ' ' + e.run : G.hard) : e.run > 4 ? String(e.run) : '', 0.6)
    else if (e.type === 'soon') speak(G.soon, 0.8)
    else if (e.type === 'two') speak(G.two, 1.8), ctx.sound([523, 659])
    else if (e.type === 'drop') {
      acts[e.who] = { kind: 'drop', at: t }
      const h = hand(e.who), away = e.who ? spots[e.who] : { x: uv(p)[0], z: uv(p)[1] }
      fell.push({ at: t, x: h.x, y: h.y, z: h.z, y0: lot.floor(place.x, place.z) ?? 0, dx: (away.x - place.x) * 0.3, dz: (away.z - place.z) * 0.3 })
      speak(mine ? (e.why === 'soon' ? G.soon : G.late) : G.drops[e.why].replace('{name}', G.men[e.who - 1]), 1.3)
      ctx.sound(mine ? [165, 131] : [523, 784])
      beans()
    } else if (e.type === 'over') over(e)
  }
  function over(e) {
    last = settle(s, 'trigon', { result: e.result, best: e.best })
    ctx.save()
    ctx.hud()
    const r = seen(s, 'trigon')
    ctx.sound(e.result === 'won' ? [523, 659, 784] : [330, 262])
    setTimeout(() => {
      if (gone) return
      ui.lay(G.over[e.result], result(G, last, r, [G.count.replace('{you}', e.drops[0]).replace('{a}', G.men[0]).replace('{x}', e.drops[1]).replace('{b}', G.men[1]).replace('{y}', e.drops[2]), G.run.replace('{n}', e.best) + (last.record ? ' · ' + G.record : '')]), G.again)
    }, 1500)
  }
  function start() {
    fell = []
    g = createTrigon({ grade: gradeOf(seen(s, 'trigon').won) })
    beans()
    speak(G.ready, 1.2)
  }
  function press(side) {
    if (!g || g.over || !card.hidden) return
    const r = tap(g, side)
    ui.flash(side)
    return r
  }
  function frame(dt) {
    if (gone) return
    if (!folk.lot(house) || folk.lot(house).sim !== sim || view.region) return quit()
    // His own corner, whatever moved him; the lens behind him, both men before him.
    const at = world(spots[0].x, spots[0].z), to = looks(0), W = world(to.x, to.z)
    p.x = mix(p.x, at.x, min(1, dt * 6)); p.z = mix(p.z, at.z, min(1, dt * 6))
    const wide = innerWidth > innerHeight
    view.aimLens({ yaw: ctx.yaw, pitch: wide ? 0.34 : 0.4, zoom: wide ? 13 : 15.5, quick: true, bare: true, face: atan2(W.x - p.x, W.z - p.z), ring: { ...world(place.x, place.z), r: 6 } })
    if (g) { for (const e of tick(g, dt)) (t = g.t), tell(e); if (g.over) t += dt; else t = g.t }
    clock.textContent = g ? Math.ceil(max(0, g.secs - g.t)) : ''
    ui.frame(dt)
    // The moment: a ring that closes on the one round his hands.
    const b = g && !g.over && coming(g), left = b ? b.till - g.t : 9
    const [x, y] = view.screen(p, 1.35)
    const on = b && !b.early && left < 0.95
    mark.style.opacity = b ? 0.95 : 0.25
    mark.style.transform = `translate(${x}px,${y}px)`
    ring.style.opacity = on ? 1 : 0
    if (on) (ring.style.transform = `translate(${x}px,${y}px) scale(${max(0.55, 1 + left * 2.6)})`), (ring.style.borderColor = abs(left) <= RULES.sharp ? '#ffd23e' : abs(left) <= RULES.fair ? '#8ff0c4' : '#fff')
    mark.style.borderColor = b && abs(left) <= RULES.sharp ? '#fff' : '#ffe08a'
    // Who isn't ready for it.
    const slow = b && [1, 2].find((i) => i === b.from && g.t - g.threw[i] < RULES.unready + 0.25)
    open.hidden = !slow
    if (slow) { const w = world(men[slow].x, men[slow].z), [X, Y] = view.screen(w, 2.5); open.style.left = max(52, min(innerWidth - 52, X)) + 'px'; open.style.top = Y + 'px' }
    for (const i of [1, 2]) sides[i].lastChild.textContent = slow === i ? G.back : ''
  }
  function quit() {
    if (gone) return
    gone = true
    ui.close()
    if (view.hero.pose === him) view.hero.pose = null
    lot.extra = null
    men[1].puppet = men[2].puppet = null
    back()
    group.beat = 0
    view.aimLens(null)
    ctx.done()
  }
  const first = !seen(s, 'trigon').played
  if (first) ui.lay(G.title, G.how.map((l) => `<p>${l}</p>`).join(''), G.begin)
  else start()
  return { frame, quit, press, get game() { return g }, el }
}
