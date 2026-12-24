// Trigon as he plays it (rules: trigon.js): in the yellow yard of the great baths, against the two who are always there.
// Fetched the first time he joins in. trigonStage(ctx) -> { frame(dt), quit() }; it calls ctx.done() when he has left the game.
import { createTrigon, tick, tap, coming, gradeOf, RULES } from './trigon.js'
import { handOf, blank } from './routines.js'
import { seen, settle } from './bath-record.js'
import { text } from './quests/text-bath.js'
const { sin, cos, min, max, abs, atan2, PI } = Math, G = text.trigon
const ease = (v) => { const t = min(1, max(0, v)); return t * t * (3 - 2 * t) }, mix = (a, b, k) => a + (b - a) * k
const css = `
#trigon{position:fixed;inset:0;z-index:40;touch-action:none;user-select:none;-webkit-user-select:none;color:#fff6df;font:600 15px/1.25 system-ui}
#trigon .top{position:absolute;top:calc(env(safe-area-inset-top) + 10px);left:12px;right:12px;display:flex;justify-content:center;gap:8px;pointer-events:none}
#trigon .top div{min-width:84px;padding:6px 10px;border-radius:10px;background:#1d2b2ee0;text-align:center}
#trigon .top b{display:block;font:700 14px/1.2 Cinzel,serif}#trigon .top i{font-style:normal;letter-spacing:3px;color:#ff9d7a}
#trigon .clock{color:#ffe1ab;font:700 22px/1.5 Cinzel,serif}
#trigon .leave{position:absolute;right:12px;top:calc(env(safe-area-inset-top) + 74px);min-width:44px;min-height:44px;border-radius:12px;border:1px solid #ffffff55;background:#1d2b2ecc;color:#fff;font-size:20px}
#trigon .ring{position:absolute;left:0;top:0;width:76px;height:76px;margin:-38px;border-radius:50%;border:4px solid #fff;box-sizing:border-box;opacity:0;pointer-events:none}
#trigon .mark{border-color:#ffe08a;border-width:5px}
#trigon .side{position:absolute;bottom:calc(env(safe-area-inset-bottom) + 26px);width:40%;padding:14px 0;border-radius:14px;background:#14545ecc;border:1px solid #bfe6e2;text-align:center;pointer-events:none;font:700 17px/1.2 Cinzel,serif}
#trigon .side small{display:block;font:500 13px/1.3 system-ui}
#trigon .l{left:16px}#trigon .r{right:16px}#trigon .side.hit{background:#c8892c}
#trigon .open{position:absolute;left:0;top:0;transform:translate(-50%,-50%);padding:3px 10px;border-radius:9px;background:#c8892cf0;pointer-events:none;font-size:14px;white-space:nowrap}
#trigon .say{position:absolute;left:0;right:0;top:27%;text-align:center;font:700 25px/1.2 Cinzel,serif;text-shadow:0 2px 6px #000b;pointer-events:none}
#trigon .card{position:absolute;left:16px;right:16px;top:50%;translate:0 -50%;max-width:380px;margin:auto;padding:18px;border-radius:16px;background:#1d2b2ef2;border:1px solid #bfe6e2;text-align:center;font-weight:500}
#trigon .card h2{margin:0 0 8px;font:700 22px/1.2 Cinzel,serif;color:#ffe1ab}#trigon .card p{margin:6px 0}
#trigon .card button{min-height:48px;margin:10px 5px 0;padding:0 20px;border-radius:12px;border:1px solid #bfe6e2;background:#22474c;color:#fff;font:600 16px system-ui}#trigon .card .primary{background:#14808a}
#trigon [hidden]{display:none!important}
@media (max-height:480px){#trigon .side{width:26%;padding:8px 0}#trigon .say{top:20%}}`

export function trigonStage(ctx, { place }) {
  const { s, p, view, folk, uv, world } = ctx
  const lot = folk.lot('caracalla'), sim = lot?.sim, group = sim?.groups.find((g) => g.places[0].id === 'trigon0')
  const seats = group?.places, men = [null, seats?.[2].who, seats?.[1].who] // on his left, on his right (he stands at the corner towards the lens)
  if (!men[1] || !men[2]) return null
  const idler = seats[0].who
  const el = document.createElement('div'), style = document.createElement('style')
  el.id = 'trigon'
  style.textContent = css
  el.innerHTML = `<div class="top">${[1, 0, 2].map((i) => `<div data-man="${i}"><b>${i ? G.men[i - 1] : G.you}</b><i></i></div>`).join('')}</div><button class="leave" aria-label="${G.leave}">×</button><div class="open" hidden>${G.unready}</div><div class="ring mark"></div><div class="ring go"></div><div class="say" aria-live="polite"></div><div class="side l">◀ ${G.men[0]}<small></small></div><div class="side r">${G.men[1]} ▶<small></small></div><div class="card" hidden></div>`
  document.body.append(style, el)
  document.body.classList.add('bathGame')
  const $ = (q) => el.querySelector(q), ring = $('.go'), mark = $('.mark'), say = $('.say'), card = $('.card'), open = $('.open'), sides = [null, $('.l'), $('.r')]
  const clock = document.createElement('div')
  clock.className = 'clock'
  $('.top').children[1].append(clock)
  let g = null, t = 0, sayFor = 0, last = null, gone = false, fell = []
  const still = () => document.body.classList.contains('still')
  // ---- The three of them.
  const spots = [0, 1, 2].map((i) => { const a = [0, -2 * PI / 3, 2 * PI / 3][i]; return { x: place.x + place.r * 0.94 * sin(a), z: place.z + place.r * 0.94 * cos(a) } })
  const acts = [0, 1, 2].map(() => ({ kind: '', at: -9, side: 0 })), hands = [null, null, null], pose = blank()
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
  if (idler) { const from = { x: idler.x, z: idler.z }, to = { x: place.x + 5.2, z: place.z + 0.6 }, began = performance.now(); idler.puppet = (q, o) => { const k = ease((performance.now() - began) / 1700); q.x = mix(from.x, to.x, k); q.z = mix(from.z, to.z, k); o.X = q.x; o.Z = q.z; o.yaw = q.yaw = atan2(place.x - q.x, place.z - q.z); if (k > 0.02 && k < 0.98) { const w = sin(performance.now() / 110) * 0.8; o.hipR = 0.5 * w; o.hipL = -0.5 * w; o.armR = -0.4 * w; o.armL = 0.4 * w } else { o.armL = -1.0; o.elbL = -0.9; o.armR = -0.9 + 0.1 * sin(t * 4); o.elbR = -1.2; o.head = 0.4 * sin(t * 0.8) } } }
  const wrap = (a) => atan2(sin(a), cos(a))
  function him(a) { // Lucius, by the same shape
    if (gone) return
    Object.assign(pose, blank())
    shape(0, pose)
    const [aR, aL] = [a.limbs[0], a.limbs[2]]
    a.rig.position.y -= 0.05
    a.body.rotation.x = pose.lean
    aR.rotation.set(pose.armR, 0, -pose.outR, 'YXZ'); aL.rotation.set(pose.armL, 0, pose.outL, 'YXZ')
    if (a.joints[0]) a.joints[0].rotation.x = pose.elbR
    if (a.joints[2]) a.joints[2].rotation.x = pose.elbL
    a.limbs[1].rotation.x = pose.hipR; a.limbs[3].rotation.x = pose.hipL
    if (a.joints[1]) a.joints[1].rotation.x = pose.kneeR
    if (a.joints[3]) a.joints[3].rotation.x = pose.kneeL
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
  const speak = (line, secs = 1.1) => { say.textContent = line; sayFor = secs }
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
      lay(G.over[e.result], `<p>${G.count.replace('{you}', e.drops[0]).replace('{a}', G.men[0]).replace('{x}', e.drops[1]).replace('{b}', G.men[1]).replace('{y}', e.drops[2])}</p><p>${G.run.replace('{n}', e.best)}${last.record ? ' · ' + G.record : ''}</p><p>+${last.xp} Athletics${last.first ? ' · ' + G.first : ''}</p><p><small>${G.tally.replace('{won}', r.won).replace('{played}', r.played)}</small></p>`, G.again)
    }, 1500)
  }
  function lay(title, html, go) {
    card.innerHTML = `<h2></h2>${html}<button class="primary" data-k="go"></button><button data-k="leave"></button>`
    card.querySelector('h2').textContent = title
    card.querySelector('[data-k=go]').textContent = go
    card.querySelector('[data-k=leave]').textContent = G.leave
    card.hidden = false
  }
  function start() {
    card.hidden = true
    fell = []
    g = createTrigon({ grade: gradeOf(seen(s, 'trigon').won) })
    beans()
    speak(G.ready, 1.2)
  }
  function press(side) {
    if (!g || g.over || !card.hidden) return
    g.t = min(g.t, g.secs)
    const r = tap(g, side)
    sides[side].classList.add('hit')
    setTimeout(() => sides[side].classList.remove('hit'), 160)
    return r
  }
  el.addEventListener('pointerdown', (e) => { if (e.target.closest('button,.card')) return; e.preventDefault(); e.stopPropagation(); press(e.clientX < innerWidth / 2 ? 1 : 2) })
  for (const k of ['pointerup', 'pointermove', 'wheel']) el.addEventListener(k, (e) => e.stopPropagation())
  el.addEventListener('click', (e) => { e.stopPropagation(); const k = e.target.closest('[data-k]')?.dataset.k; if (e.target.closest('.leave') || k === 'leave') quit(); else if (k === 'go') start() })
  function frame(dt) {
    if (gone) return
    if (!folk.lot('caracalla') || folk.lot('caracalla').sim !== sim || view.region) return quit()
    // His own corner, whatever moved him; the lens behind him, both men before him.
    const at = world(spots[0].x, spots[0].z), to = looks(0), W = world(to.x, to.z)
    p.x = mix(p.x, at.x, min(1, dt * 6)); p.z = mix(p.z, at.z, min(1, dt * 6))
    const wide = innerWidth > innerHeight
    view.aimLens({ yaw: ctx.yaw, pitch: wide ? 0.34 : 0.4, zoom: wide ? 13 : 15.5, quick: true, bare: true, face: atan2(W.x - p.x, W.z - p.z), ring: { ...world(place.x, place.z), r: 6 } })
    if (g) { for (const e of tick(g, dt)) (t = g.t), tell(e); if (g.over) t += dt; else t = g.t }
    clock.textContent = g ? Math.ceil(max(0, g.secs - g.t)) : ''
    if ((sayFor -= dt) <= 0) say.textContent = ''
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
    el.remove()
    style.remove()
    document.body.classList.remove('bathGame')
    if (view.hero.pose === him) view.hero.pose = null
    lot.extra = null
    for (const q of [men[1], men[2], idler]) if (q) q.puppet = null
    if (idler) (idler.x = seats[0].x), (idler.z = seats[0].z)
    group.beat = 0
    view.aimLens(null)
    ctx.done()
  }
  const first = !seen(s, 'trigon').played
  if (first) lay(G.title, G.how.map((l) => `<p>${l}</p>`).join(''), G.begin)
  else start()
  return { frame, quit, press, get game() { return g }, el }
}
