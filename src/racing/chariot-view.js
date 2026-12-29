// The chariot race in the real Circus Maximus, seen from low behind his own four horses. The rules are chariot.js; the city
// stands still meanwhile (view.js `racing`), the Circus is kept whole (great-view.js holdGreat), and all that moves is here:
// sixteen horses out of one drawing, four chariots, the drivers, reins and dust, in about twenty draws.
import * as T from 'three'
import { create, step, go, part, place, LAP, DT, COLOURS, FEEL, START, LEVEL, tutor, reason, holdAt, STRAIGHT, inside, slide, keyLean } from './chariot.js'
import { text, cast as castOf } from '../../quests/text-races.js'
import { good } from './chariot-bots.js'
import { models, POSES, UNIT } from '../../models/chariot-models.js'
import { raceSound } from './chariot-sound.js'
import { ribbons } from './chariot-record.js'
import { figure, merge, M as at3 } from '../quests/hearth-view.js'
import { dye, VOLUSIUS } from '../quests/cutscene-set.js'
import { great, within, without } from '../landmarks/great.js'
import { hands as RAKERS } from '../../tools/street/plan/circus.js'
const { PI, sin, cos, min, max, abs, hypot, atan2, exp, floor } = Math
const clamp = (v, a = 0, b = 1) => min(b, max(a, v)), ease = (rate, dt) => 1 - exp(-rate * dt)
const CLOTH = { red: 0xc42a1e, white: 0xf6eedd, blue: 0x2468b4, green: 0x2f8f45 }
const COATS = { red: [0xd9cdbd, 0x7a4630, 0xb8703e, 0x4a3430], white: [0x5a4038, 0xc08048, 0x8a5236, 0xe6dac8], blue: [0xc58a56, 0xe2d6c6, 0x54403a, 0x96583a], green: [0x7c4c36, 0x46342f, 0xdccfbc, 0xbf7a46] }
const ACROSS = [-1.26, -0.42, 0.42, 1.26], HITCH = 3.1, FLOOR = 0.15
const NTH = ['', '1st', '2nd', '3rd', '4th'], clock = (t) => floor(t / 60) + ':' + (t % 60).toFixed(1).padStart(4, '0')

function geometry(id) {
  const [n, count, data] = models[id], raw = Uint8Array.from(atob(data), (c) => c.charCodeAt(0)), g = new T.BufferGeometry()
  const pos = new Int16Array(raw.buffer, 0, n * 3), index = new Uint16Array(raw.buffer.slice(n * 6, n * 6 + count * 2)), col = raw.subarray(n * 6 + count * 2)
  const p = new Float32Array(n * 3), c = new Uint8Array(n * 3)
  for (let i = 0; i < n * 3; i++) (p[i] = pos[i] * UNIT), (c[i] = Math.round(255 * (col[i] / 255) ** 2))
  g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('color', new T.BufferAttribute(c, 3, true)); g.setIndex(new T.BufferAttribute(index, 1))
  return g
}
// What comes between the lens and him goes, in a fine pattern of dots: a rival close behind must not hide the track.
const CLEAR = { value: 5 }
const clearing = (m) => {
  const before = m.onBeforeCompile
  m.onBeforeCompile = function (shader, renderer) { before.call(this, shader, renderer); shader.uniforms.clearAt = CLEAR; shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nattribute float veil;varying float veiled;').replace('#include <begin_vertex>', '#include <begin_vertex>\nveiled=veil;'); shader.fragmentShader = shader.fragmentShader.replace('#include <common>', '#include <common>\nuniform float clearAt;varying float veiled;').replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\nif(fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))>smoothstep(clearAt-2.,clearAt,vViewPosition.z)*(1.-veiled))discard;') }
  m.customProgramCacheKey = () => 'race'
  m.defines.RIGID_BODY = 1
  return m
}
const matter = () => clearing(new T.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 1, side: T.DoubleSide }))

// ---- Everything that moves, in the Circus's own axes.
function stage() {
  const root = new T.Group(), kinds = {}, stone = matter()
  const add = (id, most, g = geometry(id)) => { g.setAttribute('veil', new T.InstancedBufferAttribute(new Float32Array(most), 1).setUsage(T.DynamicDrawUsage)); const m = new T.InstancedMesh(g, stone, most); m.frustumCulled = false; m.instanceMatrix.setUsage(T.DynamicDrawUsage); m.setColorAt(0, new T.Color(1, 1, 1)); m.count = 0; root.add(m); return (kinds[id] = m) }
  add('horse', 16); add('horseDyed', 16); add('wheel', 20); add('chariot', 10); add('chariotDyed', 10); add('heap', 60); add('sack', 40); add('lamp', 40); add('egg', 7); add('dolphin', 7); add('starter', 2); add('cloth', 6); add('banner', 2)
  for (let i = 0; i < POSES; i++) add('legs' + i, 16)
  for (const k of ['stands', 'dragged', 'sits']) add(k, 5), add(k + 'Dyed', 5)
  // The two on one chariot, told apart: Sura without a cap, grey, a rag round his blister; Lucius in his courier's green, a boy's dark hair.
  { const part1 = (id, keep, hue) => { const g = geometry(id), p = g.attributes.position, c = g.attributes.color, ix = g.index.array, out = []; for (let i = 0; i < ix.length; i += 3) if (keep(min(p.getY(ix[i]), p.getY(ix[i + 1]), p.getY(ix[i + 2])))) out.push(ix[i], ix[i + 1], ix[i + 2]); g.setIndex(out); if (hue) for (let i = 0; i < c.count; i++) hue(c, i, p.getY(i)); return g }
    const grey = (c, i, y) => { const v = c.getX(i) * 255; if (y > 1.75 && v > 3.2 && v < 32) c.setXYZ(i, 0.42, 0.4, 0.38) } // (colours lie squared; eyes are darker, skin is lighter)
    add('tunic', 2, part1('standsDyed', (y) => y < 1.9)); add('hair', 2, part1('standsDyed', (y) => y >= 1.9)); add('elder', 1, part1('stands', () => true, grey)); add('hopper', 1, part1('groom', () => true, grey))
    const cube = new T.BoxGeometry(1, 1, 1); cube.deleteAttribute('uv'); cube.setAttribute('color', new T.BufferAttribute(new Uint8Array(72).fill(255), 3, true)); add('cube', 4, cube) }
  // Volusius near by, while he speaks before the quest's race: his box, and himself with the cloth held out.
  const speaker = () => { if (kinds.speaker) return
    const g = geometry('starter'), y = g.attributes.position, ix = g.index.array, out = []; for (let i = 0; i < ix.length; i += 3) if (max(y.getY(ix[i]), y.getY(ix[i + 1]), y.getY(ix[i + 2])) < 2.9) out.push(ix[i], ix[i + 1], ix[i + 2]); g.setIndex(out); add('stand', 1, g)
    const linen = new T.BoxGeometry(1, 1, 1), him = merge(dye(figure('titus', 0, 0, 0, [], () => [[linen, 0xfffdf6, at3(0, -0.34, 0.02, 0.3, 0.66, 0.06)], [linen, 0xe9dfc9, at3(0.09, -0.3, -0.03, 0.2, 0.56, 0.05)]]), VOLUSIUS)); for (const k of Object.keys(him.attributes)) if (!['position', 'color'].includes(k)) him.deleteAttribute(k)
    add('speaker', 1, him) }
  for (const k of ['rake', 'groom']) add(k, 30), add(k + 'Dyed', 30)
  // Reins: a thin band from his hands to each horse's bit.
  const reins = new T.BufferGeometry(), REINS = 16
  reins.setAttribute('position', new T.BufferAttribute(new Float32Array(REINS * 12), 3).setUsage(T.DynamicDrawUsage))
  reins.setIndex(Array.from({ length: REINS }, (_, i) => [0, 1, 2, 2, 1, 3].map((k) => i * 4 + k)).flat())
  const bands = new T.Mesh(reins, clearing(new T.MeshStandardMaterial({ color: 0x5a3322, roughness: 1, side: T.DoubleSide, flatShading: true })))
  bands.frustumCulled = false; root.add(bands)
  const dot = document.createElement('canvas'); dot.width = dot.height = 64
  const c = dot.getContext('2d'), fade = c.createRadialGradient(32, 32, 0, 32, 32, 32); fade.addColorStop(0, 'rgba(255,255,255,1)'); fade.addColorStop(0.45, 'rgba(255,255,255,.55)'); fade.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = fade; c.fillRect(0, 0, 64, 64)
  const soft = new T.CanvasTexture(dot)
  const shade = new T.InstancedMesh(new T.PlaneGeometry(1, 1).rotateX(-PI / 2), Object.assign(new T.MeshBasicMaterial({ map: soft, color: 0x3a2012, transparent: true, opacity: 0.55, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }), { defines: { RIGID_BODY: 1 } }), 64)
  shade.frustumCulled = false; shade.renderOrder = 1; root.add(shade)
  // The shadow of a team that is just behind him: four horses, necks and ears, as one shape.
  const sheet = document.createElement('canvas'); sheet.width = 184; sheet.height = 216
  { const g = sheet.getContext('2d'); g.fillStyle = g.shadowColor = '#fff'; g.shadowBlur = 9; g.shadowOffsetY = 400; g.translate(0, -400)
    for (let i = 0; i < 4; i++) { const x = 32 + i * 40, y = [20, 8, 12, 24][i], el = (cx, cy, a, b, turn = 0) => { g.beginPath(); g.ellipse(cx, cy, a, b, turn, 0, 2 * PI); g.fill() }
      el(x, y + 146, 19, 62); el(x, y + 74, 10, 34); el(x, y + 38, 8, 17); el(x - 7, y + 20, 2.6, 9, -0.25); el(x + 7, y + 20, 2.6, 9, 0.25) }
    g.shadowBlur = 0; g.shadowOffsetY = 0; g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'destination-in'; const f = g.createLinearGradient(0, 120, 0, 216); f.addColorStop(0, '#fff'); f.addColorStop(1, '#fff0'); g.fillStyle = f; g.fillRect(0, 0, 184, 216) }
  const print = new T.CanvasTexture(sheet), team = new T.Mesh(new T.PlaneGeometry(1, 1).rotateX(-PI / 2).rotateY(PI), Object.assign(new T.MeshBasicMaterial({ map: print, color: 0x3a2012, transparent: true, opacity: 0, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }), { defines: { RIGID_BODY: 1 } }))
  team.frustumCulled = false; team.renderOrder = 1; root.add(team)
  // Flat marks on the sand: grit that rushes past, the lines before the posts, freshly raked ground.
  const mark = new T.InstancedMesh(new T.PlaneGeometry(1, 1).rotateX(-PI / 2), Object.assign(new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.62, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 }), { defines: { RIGID_BODY: 1 } }), 240)
  mark.frustumCulled = false; mark.renderOrder = 0; mark.setColorAt(0, new T.Color(1, 1, 1)); mark.count = 0; root.add(mark)
  // Dust: soft dots, larger and fainter as they age.
  const N = 260, dust = new T.BufferGeometry(), at = new Float32Array(N * 3), look = new Float32Array(N * 3), tone = new Float32Array(N * 3), life = Array.from({ length: N }, () => ({ age: 9, last: 1, x: 0, y: 0, z: 0, u: 0, v: 0, w: 0, size: 1, thick: 1 }))
  dust.setAttribute('position', new T.BufferAttribute(at, 3).setUsage(T.DynamicDrawUsage)); dust.setAttribute('look', new T.BufferAttribute(look, 3).setUsage(T.DynamicDrawUsage)); dust.setAttribute('tone', new T.BufferAttribute(tone, 3).setUsage(T.DynamicDrawUsage))
  const tall = { value: 600 }
  const cloud = new T.Points(dust, new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { map: { value: soft }, tall },
    vertexShader: 'attribute vec3 look;attribute vec3 tone;varying float thick;varying vec3 hue;uniform float tall;void main(){vec4 q=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*q;gl_PointSize=min(tall*.6,look.x*tall*projectionMatrix[1][1]*.5/max(.5,-q.z));thick=look.y*smoothstep(1.2,4.5,-q.z);hue=tone;}',
    fragmentShader: 'uniform sampler2D map;varying float thick;varying vec3 hue;void main(){float a=texture2D(map,gl_PointCoord).a*thick;if(a<.004)discard;gl_FragColor=vec4(hue,a);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' }))
  cloud.frustumCulled = false; cloud.renderOrder = 8; root.add(cloud)
  let next = 0
  const puff = (x, y, z, u, v, w, size, last, thick, spark = false, tint = null) => { const q = life[(next = (next + 1) % N)]; Object.assign(q, { age: 0, last, x, y, z, u, v, w, size, thick, spark, tint }) }
  const drift = (dt) => {
    for (let i = 0; i < N; i++) {
      const q = life[i]; q.age += dt
      const k = q.age / q.last
      if (k >= 1) { look[i * 3 + 1] = look[i * 3] = 0; continue }
      const slow = exp(-(q.spark ? 1 : 2.6) * dt); q.u *= slow; q.w *= slow; q.v = q.tint ? q.v + (-1.5 - q.v) * min(1, 3 * dt) : q.spark ? q.v - 9 * dt : q.v * slow
      q.x += q.u * dt; q.y = max(0.18, q.y + q.v * dt); q.z += q.w * dt
      at[i * 3] = q.x; at[i * 3 + 1] = q.y; at[i * 3 + 2] = q.z
      look[i * 3] = q.spark || q.tint ? q.size : q.size * (0.5 + 1.7 * k); look[i * 3 + 1] = q.thick * (q.tint ? min(1, 4 - 4 * k) : q.spark ? 1 - k : min(1, k * 7) * (1 - k) ** 1.4)
      tone[i * 3] = q.spark ? 1.6 : 1.0; tone[i * 3 + 1] = q.spark ? 1.15 : 0.86; tone[i * 3 + 2] = q.spark ? 0.45 : 0.66; if (q.tint) tone.set(q.tint, i * 3)
    }
    for (const k of ['position', 'look', 'tone']) dust.attributes[k].needsUpdate = true
  }
  return { root, kinds, speaker, reins, shade, team, mark, puff, drift, tall, clear: () => life.forEach((q) => (q.age = 9)), dispose() { root.removeFromParent(); root.traverse((m) => { m.geometry?.dispose(); m.isInstancedMesh && m.dispose() }); stone.dispose(); soft.dispose(); print.dispose(); team.material.dispose(); cloud.material.dispose(); shade.material.dispose(); bands.material.dispose() } }
}

const SIDE = new T.Matrix4(), M = new T.Matrix4(), A = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(0, 0, 0, 'YXZ'), V = new T.Vector3(), W = new T.Vector3(), HUE = new T.Color()
const pose = (out, x, y, z, yaw, pitch = 0, roll = 0, size = 1) => out.compose(V.set(x, y, z), Q.setFromEuler(E.set(pitch, yaw, roll)), W.setScalar(size))

// how.kind: 'free'; 'white' (the quest's race: the gates before it, one of his own words after); 'ride' (beside Sura); 'rough' (tests);
// 'story' (a storyline's race: no card, and `guest` looks on. begin(root) once, line(race) before each start, drive(race, hand, dt, tell) every frame, horse(at, dt) draws the inside horse).
export function raceStage({ s, p, view, kind = 'rough', colour = 'white', best = 0, first: fresh = true, level = () => LEVEL, star = () => undefined, wins = () => 0, pay, mute, settings, closed, tune, guest }) {
  const gone = new AbortController(), on = { signal: gone.signal }
  const o = great.circus, R = view.racing, home = { x: p.x, z: p.z }
  const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = new URL('../../styles/chariot.css', import.meta.url).href; document.head.append(css)
  const ui = document.createElement('div'); ui.id = 'race'
  ui.innerHTML = `<div class="top" hidden><div class="place"></div><div class="lap"></div><div class="wheel" hidden>${text.race.cracked}</div></div><div class="breath" hidden><span></span><i><b></b></i></div><div class="word" role="status"></div><div class="hint" hidden><i></i><span></span><small></small></div><div class="rush"></div><div class="haze"></div><div class="glow"></div><div class="tail"><i></i><i></i><i></i></div><div class="talk" role="status" hidden><b></b><span></span></div><div class="stick" hidden><i></i></div><button class="far plain" hidden>${text.result.on}</button><button class="knife" hidden>${text.race.cutLoose}<small>${text.race.cutLooseNote}${matchMedia('(pointer: coarse)').matches ? '' : ' · Space'}</small></button><button class="stop plain" aria-label="Pause" hidden>❚❚</button><div class="card"></div>`
  document.body.append(ui)
  const $ = (q) => ui.querySelector(q), card = $('.card'), word = $('.word')
  const ears = raceSound(s), lens = new T.PerspectiveCamera(66, 1, 0.3, 700)
  let mode = 'fetch', frames = 0, sc = null, race = null, last = 0, owed = 0, clockT = 0, act = {}, seen = null, wait = 0, hold = 0, crowd = { full: 0.75, cheer: 0.1 }
  const mine = COLOURS.includes(colour) ? colour : 'white'
  let later = null, slow = 0, slowed = false, round = 0, taught = 0, seedFrom = +(new URLSearchParams(location.search).get('seed') || (Date.now() % 100000))
  const calm = () => document.body.classList.contains('still')
  const stats = (globalThis.__race = { get mode() { return mode }, get race() { return race }, times: [], slow: [], hand: () => hand, begin: () => begin(), start: () => start(), set auto(f) { auto = f }, lens })
  let auto = null
  const sura = good(Math.random, { spare: 0.7 })

  // ---- His hands: a thumb anywhere, or keys.
  const hand = { lean: 0, pull: 0, cut: false }, keys = new Set(), stick = $('.stick')
  let thumb = null
  const held = { way: 0, up: -9 }
  ui.addEventListener('pointerdown', (e) => {
    ears.wake()
    if (e.target.closest('button, .card') || thumb || mode !== 'run') return
    if (talk && !drives()) return void (talk.left = 0)
    if (honour && clockT - honour > 4) return void (race.over = true) // (a tap goes on to the card)
    thumb = { id: e.pointerId, x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, u: 0, v: 0, rest: true, asks: { lean: 0, pull: 0, rest: true } }
    try { ui.setPointerCapture(e.pointerId) } catch {}
    stick.hidden = false; feel()
  })
  ui.addEventListener('pointermove', (e) => {
    if (e.pointerId !== thumb?.id) return
    thumb.asks = slide(thumb, e.clientX, e.clientY); feel()
  })
  const lift = (e) => { if (e.pointerId === thumb?.id) (thumb = null), (stick.hidden = true) }
  for (const k of ['pointerup', 'pointercancel', 'lostpointercapture']) ui.addEventListener(k, lift)
  for (const k of ['touchstart', 'touchmove', 'contextmenu']) ui.addEventListener(k, (e) => e.target.closest('button, .card') || e.preventDefault(), { passive: false })
  function feel() { stick.style.left = thumb.x + 'px'; stick.style.top = thumb.y + 'px'; stick.firstChild.style.transform = `translate(${thumb.u}px,${thumb.v}px)` }
  const KEYS = { KeyA: 'left', ArrowLeft: 'left', KeyD: 'right', ArrowRight: 'right', KeyW: 'up', ArrowUp: 'up', KeyS: 'down', ArrowDown: 'down' }
  addEventListener('keydown', (e) => {
    if (!active() || document.body.classList.contains('setting')) return
    ears.wake()
    if (KEYS[e.code]) keys.add(KEYS[e.code]), e.preventDefault()
    if (e.code === 'Space') talk ? (talk.left = 0) : (hand.cut = true), e.preventDefault()
    if (e.code === 'Escape' && !e.repeat) pause(mode === 'run')
    if (e.code === 'Enter') e.preventDefault(), card.hidden ? talk ? (talk.left = 0) : honour && clockT - honour > 4 && (race.over = true) : card.querySelector('button')?.click()
  }, on)
  addEventListener('keyup', (e) => keys.delete(KEYS[e.code]), on)
  addEventListener('blur', () => keys.clear(), on)
  document.addEventListener('visibilitychange', () => document.hidden && mode === 'run' && pause(true), on)
  function hands(dt) {
    const k = (a, b) => (keys.has(b) ? 1 : 0) - (keys.has(a) ? 1 : 0)
    const at = race && part(race.you.s), lean = thumb ? thumb.asks.lean : keyLean(held, k('left', 'right'), clockT, !!at && (at.arc || at.to < 12)), pull = thumb ? thumb.asks.pull : k('down', 'up')
    hand.soft = !thumb && !!held.soft; hand.rest = thumb ? thumb.asks.rest : undefined; if (thumb) stick.classList.toggle('rests', !!race && race.you.state === 'drive' && !race.you.gait && thumb.rest)
    hand.on = !!thumb || keys.size > 0
    // (A key is all or nothing; his hands are not.)
    if (thumb) (hand.lean = lean), (hand.pull = pull)
    else hand.lean += clamp(lean - hand.lean, -7 * dt, 7 * dt), (hand.pull += clamp(pull - hand.pull, -9 * dt, 9 * dt))
  }

  // ---- Cards
  const put = (html) => { card.innerHTML = html; card.hidden = !html }
  const buttons = (...list) => { const row = document.createElement('div'); row.className = 'row'; for (const [name, f, plain] of list) { const b = document.createElement('button'); b.textContent = name; if (plain) b.className = 'plain'; b.onclick = f; row.append(b) } card.append(row) }
  const touchy = matchMedia('(pointer: coarse)').matches, how = touchy ? 'touch' : 'keys'
  function rules() {
    put(`<h2>${text.card1.title}</h2>${text.card1[how].map((l) => `<p>${l}</p>`).join('')}`)
    buttons([text.atCircus.button, begin])
  }
  function pause(on) {
    if (on && mode === 'run') { mode = 'pause'; thumb = null; stick.hidden = true; word.className = 'word'; wait = 0; later = null; $('.hint').hidden = true; put(`<h2>${text.pause.title}</h2>`); buttons([text.pause.on, () => pause(false)], ...(kind === 'ride' ? [] : [[text.pause.again, begin, 1]]), ...(mute ? [[s.sound === false ? text.pause.soundOn : text.pause.soundOff, (e) => (e.target.textContent = mute() === false ? text.pause.soundOn : text.pause.soundOff), 1]] : []), ...(settings ? [[text.pause.settings, settings, 1]] : []), [ride ? text.pause.leaveRide : text.race.quit, () => leave('later'), 1]) }
    else if (!on && mode === 'pause') (mode = 'run'), put(''), (last = 0)
  }
  // One text at a time. A word that comes while a pill is needed waits for it, two and a half seconds at most (arrange).
  function tell(text, gold = false, small = '', secs = 1.5, big = false) {
    // (nothing but the finish itself is written over the finish)
    if (big !== 2 && big !== 3 && race && mode === 'run' && race.going && !ride && (race.you.done !== null || (race.end - race.you.s < 30 && race.you.state === 'drive'))) return
    later = { text, gold, small, secs, big, at: clockT } }
  function arrange(dt) {
    const el = $('.hint'), m = race?.tutor, easing = m?.say === 'ease' && shownHint && !ride && clockT - hintAt > 2, urgent = shownHint && !easing && (clockT - hintAt < 1.15 || ['hold', 'lean', 'deep', 'back', 'round', 'spare', 'now', 'ease'].includes(m?.say))
    if (later && (m?.say === 'round' && shownHint ? later.big > 1 : !urgent || later.big)) {
      const w = later; later = null; word.textContent = w.text
      if (w.small) { const s1 = document.createElement('small'); s1.textContent = w.small; word.append(s1) }
      word.className = 'word on' + (w.gold ? ' gold' : '') + (w.big === 2 ? ' huge' : '') + (w.text.length > 22 ? ' long' : ''); wait = w.secs; bigWord = +w.big || 0
    } else if (later && clockT - later.at > 2.5) later = null
    if (wait > 0 && ((wait -= dt) <= 0 || (urgent && (!bigWord || (m?.say === 'round' && bigWord < 2))))) (wait = 0), (word.className = 'word')
    // (short of breath: big at first, then small over the bar until they have recovered)
    el.hidden = !shownHint || wait > 0 || (!!talk && !drives()) || easing; $('.breath span').classList.toggle('now', !!easing); eased = !!easing
    if (shownHint && (m.say === 'lean' || m.say === 'deep')) el.style.setProperty('--full', clamp(-hand.lean / 0.86).toFixed(2))
  }
  let eased = false, bigWord = false, honour = 0, learnt = 0

  const both = (k, secs) => tell(text.moments[k].title, false, text.moments[k].sub, secs)
  const glow = () => { const el = $('.glow'); el.classList.remove('on'); void el.offsetWidth; el.classList.add('on') }

  // ---- A race
  function line() {
    race = create({ seed: seedFrom + round * 7, you: mine, level: level() ?? LEVEL, star: star(), ...(ride ? { crowd: [mine], laps: 7 } : {}) })
    if (ride) Object.assign(race.you, { s: STRAIGHT - 92, d: 9.2, v: 6 }), (race.things = []), (race.strips = [])
    lone = 0; mate = null; act = {}; honour = 0; const goodAt = race.you; goodAt.good = learnt; race.teach = ride; race.knows = !(kind !== 'free' || (fresh && taught < 3)); later = null; shownHint = ''; slow = 0; slowed = false
    for (const q of race.teams) act[q.colour] = { stride: race.roll(), legs: [0, 0.27, 0.55, 0.81].map((v) => v + race.roll() * 0.12), axle: null, yaw: PI / 2, roll: 0, spin: 0, jolt: 0, fall: null, was: null }
    guest?.line(race)
    owed = 0; seen = null; hold = 0; hand.lean = hand.pull = 0; hand.cut = false; crowd = { full: ride ? 0.12 : 0.75, cheer: 0.1, beat: 0 }; sc.clear()
    stats.last = null
  }
  function begin() {
    round++; line(); hung = ribbons(ride || kind === 'white' ? 0 : wins()); put(''); mode = 'run'; last = 0; wait = 0; later = null; talk = null; shaved = 0; word.className = 'word'
    for (const k of ['.top', '.breath', '.stop']) $(k).hidden = false
    if (ride) return $('.top').hidden = true, go(race), race.events.splice(0), aboard()
    if (kind === 'white' && round === 1) return (drop = counted = 0), (hold = 3), speech(text.steps.gates, () => (hold = 1.2))
    drop = 0; counted = 0; hold = round > 1 ? 3 : 4.6; tell(text.race.start, false, kind === 'free' ? text.moments.watch.replace('{name}', driverOf(race.star).name) : '“' + text.starter.ready[floor(Math.random() * text.starter.ready.length)] + '”', hold - 0.4)
  }
  // ---- Talk while the horses run: one line after another, a tap for the next. A line may wait for its moment.
  const ride = kind === 'ride'
  let talk = null, shaved = 0
  function speech(lines, then, waits = {}) { talk = { lines, then, waits, n: -1, left: 0 }; word.className = 'word'; wait = 0; later = null }
  function talks(dt) {
    if (!talk || (talk.left -= dt) > 0) return
    const next = talk.n + 1
    if (next >= talk.lines.length) { const f = talk.then; talk = null; $('.talk').hidden = true; return f?.() }
    if (talk.waits[next] && !talk.waits[next]()) return void ($('.talk').hidden = true)
    if (drives() && next) { const at = part(race.you.s); if (at.arc || at.to < 24 || race.you.s % (LAP / 2) < 14) return void ($('.talk').hidden = true) } // (nothing is begun in a turn)
    const [who, line] = talk.lines[(talk.n = next)]
    $('.talk').hidden = false; $('.talk').className = 'talk' + (who === 'lucius' ? ' me' : ''); $('.talk b').textContent = who === 'lucius' ? 'Lucius' : text.rivals[who]?.name || castOf[who].name; $('.talk span').textContent = line
    talk.left = 1.5 + line.length * 0.052
    if (ride && next === 0 && line === text.steps.letter[0][1]) act.opened = 1
    if (ride && who === 'narrator') (gives = 1), (act.letter = clockT), ears.knock(300, 0.12, 0.4, 0.7), setTimeout(() => ears.knock(240, 0.15, 0.4, 0.8), 260)
  }
  // The ride: a stretch at a walk, a post at a gallop, then the reins are his.
  const straight = (a, b = 999) => () => { const q = part(race.you.s); return !q.arc && q.to > a && q.to < b }
  let gives = 0, held2 = -0.3 // the reins: from Sura's hands (left) into his
  let mood = 'walk', off = null // walk (Sura drives), his, off (Sura stands on the sand)
  const drives = () => ride && mood === 'his'
  function aboard() {
    // The letter is shouted over at a trot, the reins change hands in a close picture, and from then on he drives: whatever else there is to say is said meanwhile.
    mood = 'walk'; race.you.breath = 1
    speech([...text.steps.gallop, ...text.steps.reins.slice(0, 4)], () => {
      mood = 'his'; Object.assign(race.you, { breath: 1, slump: 0, gait: 0, bent: 0, held: 0 }); hand.lean = hand.pull = 0; ui.classList.add('his')
      speech([...text.steps.reins.slice(4), ...text.steps.driving], () => (act.said = 1))
    }, { 3: straight(6, 45), 4: straight(0) })
  }
  function start() { hold = 0; go(race); tell(text.starter.drop, false, '', 0.8); crowd.beat = 1; ears.horn(); ears.knock(140, 0.3, 0.5, 0.8) }
  function tell1(why) {
    const w = text.result, line = (why.n === 1 && w.why[why.say + '1']) || w.why[why.say], n = String(w.count[why.n] || why.n), start = line.startsWith('{n}')
    return line.replace('{name}', why.by ? driverOf(why.by).name : '').replace('{n}', start ? n[0].toUpperCase() + n.slice(1) : n).replace('{s}', (why.s || 0).toFixed(1))
  }
  function ended() {
    const q = race.you, home = q.done !== null
    mode = 'done'; taught++ // (a race begun again teaches him nothing: only finished ones count)
    $('.far').hidden = $('.knife').hidden = $('.breath').hidden = $('.stop').hidden = $('.top').hidden = true
    if (ride) return
    const w = text.result, name = w.titles[q.place - 1], tail = home && q.state === 'loose' ? 'alone' : home && q.state === 'drag' ? 'dragged' : home ? null : 'out'
    const result = { home, place: q.place, time: home ? q.done - race.t0 : 0, shaved, laps: race.laps, ahead: home && q.place === 1 && isFinite(q.gapTo) ? max(0, q.gapTo) : 0, share: q.s / race.end, state: q.state, spares: q.spares || 0, skipped: !!race.skipped, leant: act.best < 1.2 }, paid = pay?.(result), R1 = w.rows
    const title = tail ? w.lines[tail].title.replace('{place}', text.race.places[q.place - 1]) : name
    const said = tail ? w.lines[tail].text : one('end', w.lines[q.place === 1 ? 'first' : q.spares ? 'spare' : q.place === 4 ? 'last' : 'placed'])
    const gapName = race.teams.filter((o) => o !== q && (q.place > 1 ? o.place === 1 : o.place === 2))[0], why = home && q.state === 'drive' || q.spares ? reason(race, q) : null, tale = why && tell1(why)
    const gap = home && gapName && isFinite(q.gapTo) ? (q.place > 1 ? w.gap : w.ahead).replace('{s}', Math.max(0.1, q.gapTo).toFixed(1)).replace('{name}', driverOf(gapName.colour).name) : ''
    const rows = [home && !race.skipped && !paid?.newBest && [R1.time, clock(result.time)], home && best > 0 && !paid?.newBest && [R1.best, clock(paid?.best || best)], shaved && [R1.shaved, shaved], home && q.state === 'drive' && q.gain >= 1 && [R1.saved, R1.metres.replace('{n}', Math.round(q.gain))], paid?.gold && [R1.purse, paid.gold + (paid.gold === 1 ? ' denarius' : ' denarii')], paid?.firstWin && [w.firstWin, '+' + paid.firstWin + ' denarii'], paid?.ribbon && [w.ribbon, w.ribbonFor.replace('{n}', paid.wins)], paid?.xp && ['Athletics', '+' + paid.xp + ' XP']].filter(Boolean)
    best = paid?.best || best
    if (!pay && home && !race.skipped && q.state !== 'loose') best = best ? min(best, result.time) : result.time
    put(`<h2>${title}</h2>${paid?.newBest ? `<p class="best">${w.newBest}: ${clock(result.time)}</p>` : ''}${gap ? `<p class="gap">${gap}</p>` : ''}<p>${said}</p>${tale ? `<p class="why">${tale}</p>` : ''}${rows.length ? '<dl class="rows">' + rows.map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('') + '</dl>' : ''}${shaved && first('shaves') ? `<p class="thin">${w.shavedNote}</p>` : ''}${paid?.pace ? `<p class="thin">${paid.pace > 0 ? w.quicker : w.slower}</p>` : ''}`)
    if (guest) return leave(home ? 'won' : 'lost', result)
    if (kind === 'white') home ? buttons(['Go on', () => leave('won', result)]) : buttons([w.again, begin], ['Leave', () => leave('lost'), 1])
    else buttons([w.again, begin], [w.out, () => leave('done', result), 1])
    stats.last = { place: q.place, home, time: q.done && q.done - race.t0, state: q.state }
  }
  let back = []
  function leave(status, result) {
    if (mode === 'off') return
    const loaded = mode !== 'fetch'
    mode = 'off'; gone.abort(); ui.hidden = true; keys.clear()
    // Each on its own: whatever broke, the street comes back whole.
    for (const f of [...back, () => ears.stop(), () => loaded && R.end(), () => sc?.dispose(), () => ui.remove(), () => css.remove()]) try { f() } catch (e) { console.warn(e) }
    back = []; document.body.classList.remove('racing', 'setting'); Object.assign(p, home); closed?.(status, result)
  }
  // One of a few lines, never the same twice running.
  const said1 = {}
  const one = (k, list = text.moments[k]) => { let i = floor(Math.random() * list.length); if (list.length > 1 && i === said1[k]) i = (i + 1) % list.length; said1[k] = i; return list[i] }
  let posts = 0, hung = 0
  const once = new Set(), first = (k) => !once.has(k) && !!once.add(k)
  function news(e) {
    if (ride && (e.type === 'lap' || e.type === 'low' || e.type === 'blown')) return
    if (ride && e.type === 'turn') { if (mood === 'his' && ++posts === 1) (race.lesson = 1), (race.lessonAt = race.t); else if (mood !== 'his') return }
    const q = race.teams.find((t) => t.colour === e.colour), a = q && act[q.colour]
    if (e.type === 'crack' || e.type === 'crash') { a.jolt = 1; const [x, z] = place(q.s, q.d - 1.6); for (let i = 0; i < 26; i++) sc.puff(x, 0.4 + 0.5 * Math.random(), z, (Math.random() - 0.5) * 9, 1 + Math.random() * 4, (Math.random() - 0.5) * 9, 0.8, 0.8, 0.5, i % 2) }
    if (e.type === 'crash') { const [, , yaw] = place(q.s, q.d); a.fall = { t: 0, x: a.axle[0], z: a.axle[1], yaw: a.yaw, u: sin(yaw) * q.v * 0.55, w: cos(yaw) * q.v * 0.55, side: race.roll() < 0.5 ? 1 : -1 } }
    if (e.type === 'wind') return void (race.you.place === 1 && race.you.state === 'drive' && race.you.s - q.s < 45 && ((M, q) => tell(M.title.replace('{name}', driverOf(e.colour).name), false, clearInside(q) ? (q.breath > 0.35 ? M.both : M.inside) : q.breath > 0.35 ? M.breath : '', 1.8))(text.moments.wind, race.you))
    if (e.type === 'trouble') return tell(text.moments.trouble.title.replace('{name}', driverOf(e.colour).name), false, text.moments.trouble.sub, 1.8)
    if (e.type === 'shove' && e.yours) { once.add('shover'); act[mine].jolt = 0.6; a.jolt = 1; crowd.beat = max(crowd.beat, 0.8); ears.knock(80, 0.35, 0.9, 0.7); if (e.ahead > -1.5 && !a.away) tell(text.moments.shoveHim.replace('{name}', driverOf(e.colour).name), true, '', 1.2); const [x, z] = place(q.s, q.d); for (let i = 0; i < 16; i++) sc.puff(x, 0.5, z, (Math.random() - 0.5) * 6, 1 + Math.random() * 2, (Math.random() - 0.5) * 6, 1.1, 0.9, 0.6) }
    if (!e.you) return void (e.type === 'crash' && ((crowd.beat = 1), tell(text.race.down.replace('{name}', driverOf(e.colour).name), false, '“' + driverOf(e.colour).crash + '”', 1.8)))
    if (e.type === 'shaving') { a.shave = 1; crowd.beat = max(crowd.beat, 0.8) }
    if (e.type === 'turn') {
      if (q.good) learnt = 1
      if (e.grade === 'shaved') act.best = min(act.best ?? 9, max(0, e.spare)), (crowd.beat = 1), shaved++, tell(one('shave'), true, max(1, Math.round(max(0, e.spare) * 100)) && text.moments.shaved.sub.replace('{cm}', max(1, Math.round(max(0, e.spare) * 100))), 1.8), (a.kick = 1), glow(), ears.roar(1), ears.knock(520, 0.5, 0.22, 0.1), ears.knock(780, 0.6, 0.16, 0)
      else if (e.grade === 'close') act.best = min(act.best ?? 9, max(0, e.spare)), (crowd.beat = 0.7), tell(text.moments.close, false, '', 1)
      else if (e.grade === 'wide' && (race.knows || q.good)) tell(!e.held ? text.moments.unheld : e.late ? text.moments.wide[2] : text.moments.loose, false, '', 1.3)
    }
    if (e.type === 'leaning') { a.lean1 = e.side; act[e.by].menace = -e.side; tell(text.moments.leaning.title.replace('{name}', driverOf(e.by).name), false, text.moments.leaning.sub, 1.5, true); ears.snort(0.9, clamp(-e.side * 0.6, -1, 1)) }
    if (e.type === 'dodged') tell(text.moments.dodged, true, '', 1)
    if (e.type === 'dry') first('dry') && both('dry', 1.4)
    if (e.type === 'crack') tell(text.moments.cracked.title, false, text.moments.cracked.sub, 2.2, true), ears.knock(110, 0.4, 0.9, 0.9), ears.knock(420, 0.2, 0.6, 1)
    if (e.type === 'crash') tell(text.moments.crashTitle, false, one(q.goal != null ? 'spare' : 'noSpare'), 1.9, true), (a.old = null), (crowd.beat = 1), ears.knock(70, 0.7, 1, 0.9), ears.knock(260, 0.35, 0.8, 1)
    if (e.type === 'fling') { // flung out of the turn: the closer, the harder
      a.kick = e.how; crowd.beat = max(crowd.beat, 0.35 + 0.65 * e.how); ears.whoosh(e.how)
      const [x, z] = place(q.s - 3, q.d); for (let i = 0; i < 30 * e.how; i++) sc.puff(x + Math.random() - 0.5, 0.3, z + Math.random() - 0.5, (Math.random() - 0.5) * 7, 1 + Math.random() * 3, (Math.random() - 0.5) * 7, 1.1, 0.9, 0.7, i % 3 === 0)
    }
    if (e.type === 'shelter') first('shelter') && learns() && both('dust', 1.8)
    if (e.type === 'soft') (a.jolt = max(a.jolt, 0.3)), first('soft') && both('soft', 1.4)
    if (e.type === 'clip') (a.jolt = 1), ears.knock(130, 0.3, 0.8, 0.8), ears.knock(500, 0.25, 0.5, 0.4), both('clip', 1.4)
    if (e.type === 'missed') e.more ? both('missed', 1.5) : tell(text.moments.missed.title, false, text.moments.missed.none, 1.8)
    if (e.type === 'shove') { tell(text.moments.shovedBy.replace('{name}', driverOf(e.by).name), false, e.by === 'red' && first('regards') ? text.moments.shoved[0] : '', 1.3); ears.knock(80, 0.35, 0.9, 0.7); a.jolt = 1; act[e.by].jolt = 0.9; const [x, z] = place(q.s, (q.d + race.teams.find((o) => o.colour === e.by).d) / 2); for (let i = 0; i < 18; i++) sc.puff(x, 0.6, z, (Math.random() - 0.5) * 7, 1 + Math.random() * 3, (Math.random() - 0.5) * 7, 1, 0.8, 0.6, i % 3 === 0) }
    if (e.type === 'lost' || e.type === 'took') {
      const up = e.type === 'took', him = driverOf(e.by), M1 = text.moments; act.steady = 0
      if (up) ears.knock(392, 0.25, 0.3, 0), setTimeout(() => ears.knock(587, 0.4, 0.3, 0), 110), (crowd.beat = max(crowd.beat, 0.75)); else ears.knock(196, 0.4, 0.3, 0.1)
      const el = $('.place'); el.classList.remove('up', 'down'); void el.offsetWidth; el.classList.add(up ? 'up' : 'down')
      // A place lost by a fault says so; otherwise whoever it was has something to say about it.
      if (!up && M1.lost[e.why]) tell(M1.lostTo.replace('{name}', him.name), false, M1.lost[e.why], 1.7)
      else if (e.near) tell(him.name, up, '“' + (up ? him.passed : (q.s > (race.laps - 1) * LAP && him.passLast) || him.pass) + '”', 1.7)
    }
    if (e.type === 'scrape') (a.jolt = max(a.jolt, 0.45)), ears.knock(120, 0.2, 0.5, 0.9)
    if (e.type === 'low') ears.blow() // (what to do about it is on the pill)
    if (e.type === 'blown') ears.blow(), race.t > (act.toldTired || 0) && ((act.toldTired = race.t + 13), tell(text.race.tired.split('. ')[0], false, text.race.tiredDo[how], 2, true))
    if (e.type === 'cut') tell(one('cut'), false, e.home ? one('alone') : '', 2.4)
    if (e.type === 'slipped') tell(one('slipped'), false, e.home ? one('alone') : '', 2.4), (crowd.beat = 0.6)
    if (e.type === 'knock') {
      (a.jolt = 0.8), ears.knock(e.kind === 'lamp' ? 640 : 150, 0.18, 0.6, 0.7), (crowd.beat = max(crowd.beat, 0.5))
      tell(text.moments.bump[e.kind === 'lamp' ? 0 : e.kind === 'rake' ? 1 : 2], false, '', 1.1)
      const [x, z] = place(q.s - 4.6, q.d + q.roll); for (let i = 0; i < 14; i++) sc.puff(x, 0.4, z, (Math.random() - 0.5) * 6, 1 + Math.random() * 3, (Math.random() - 0.5) * 6, 0.9, 0.8, 0.6)
    }
    if (e.type === 'spare') tell(text.shouts.spare[0], false, '', 1.4), (crowd.beat = 0.8), (a.old = a.fall), (a.fall = null)
    if (e.type === 'remount') tell(one('remount'), true, '', 1.7), (crowd.beat = 1), (a.man = null), ears.knock(140, 0.3, 0.6, 0.8), ears.knock(210, 0.3, 0.4, 0.3)
    if (e.type === 'lap' && e.laps === race.laps - 1) tell(text.race.lastLap, false, '', 1.6), (crowd.beat = 1), ears.horn()
    if (e.type === 'lap') ears.knock(880, 0.5, 0.12, 0), (act.passed = 0)
    if (e.type === 'home') (crowd.beat = 1), ears.roar(e.place === 1 ? 1 : 0.6), ears.horn(), homeward(q, e.place)
  }

  // Over the line. The winner: slow time, the lens comes round to his face, the stands on their feet, petals, Celsa. The others: dust, and a word from who won.
  function homeward(q, place) {
    const won = place === 1, him = race.teams.find((o) => o !== q && o.place === 1 && o.done !== null)
    tell(won ? text.moments.won : NTH[place], won, !won && him && driverOf(him.colour).win ? driverOf(him.colour).name + ': “' + (him.wheel === 1 && driverOf(him.colour).winWheel || one('win-' + him.colour, driverOf(him.colour).win)) + '”' : '', won ? 2.4 : 3.2, 2)
    if (!won) return void (act.dusty = clockT + 2.6)
    if (q.state !== 'drive') return
    honour = clockT; act.side = q.d > 13.5 ? -1 : 1; if (!calm()) slow = 1.3
  }
  const PETALS = [[1.5, 0.25, 0.22], [1.6, 0.75, 0.7], [1.6, 1.45, 1.2], [1.5, 1.05, 0.25]]
  function cheers(dt) {
    if (!honour) return
    const q = race.you, since = clockT - honour, [x, z, yaw] = place(q.s, q.d)
    if (mode === 'run' || since < 14) crowd.beat = 1
    if (since > 2.6 && !act.praised && mode === 'run') (act.praised = 1), tell(castOf.celsa.name, true, '“' + one('honour') + '”', 3.4, 3), ears.roar(1)
    if (since < 12) for (act.fall = (act.fall || 0) + dt * (calm() ? 12 : 55); act.fall > 1; act.fall--) { const u = (Math.random() - 0.5) * 15, v = Math.random() * 13 - 6; sc.puff(x + cos(yaw) * u + sin(yaw) * v, 4.5 + 3 * Math.random(), z - sin(yaw) * u + cos(yaw) * v, sin(yaw) * 5 + Math.random() * 3 - 1.5, 0, cos(yaw) * 5 + Math.random() * 3 - 1.5, 0.42, 4, 1, false, PETALS[floor(Math.random() * 4)]) }
    // Celsa and her grooms on the barrier, jumping.
    for (let i = 0; i < 5; i++) { const [gx, gz, gy] = place(race.end + 12 + i * 9, 3.7); pose(M, gx, BASE - 0.05 + 0.5 * abs(sin(clockT * 6 + i * 1.7)), gz, gy - PI / 2, 0, 0.1 * sin(clockT * 6 + i)); put1('groom', 0xffffff); put1('groomDyed', i === 1 ? 0x8f9a5c : CLOTH[q.colour]) }
  }
  const driverOf = (c) => Object.values(text.rivals).find((q) => q.colour === c)
  // ---- One picture
  // A chariot with its wheels. broken: the fall it lies in; one wheel has gone its own way.
  function wagon(cloth, x, z, yaw, tip, lift, pitch, spin, broken) {
    pose(M, x, FLOOR + lift, z, yaw, pitch, tip); put1('chariot', 0xffffff); put1('chariotDyed', cloth); A.copy(M)
    for (const e of [-1, 1]) {
      if (broken && e === broken.side) { const k = min(1.4, broken.t); pose(M, x + e * cos(yaw) * (1 + 2.4 * k), FLOOR + 0.1 + abs(sin(k * 5)) * 0.5 * (1.4 - k), z - e * sin(yaw) * (1 + 2.4 * k), yaw + k, 0, PI / 2) }
      else { pose(M, e * 0.6, 0.43, 0, 0, broken ? 0 : spin, 0); M.premultiply(A) }
      put1('wheel', 0xffffff)
    }
    shade1(x, z, yaw, 1.7, 1.7)
  }
  let shades = 0
  const shade1 = (x, z, yaw, w, l) => { if (shades > 63 || veil > 0.5) return; M.compose(V.set(x, FLOOR + 0.03, z), Q.setFromEuler(E.set(0, yaw, 0)), W.set(w, 1, l)); sc.shade.setMatrixAt(shades++, M) }
  const spareAt = (q) => place(q.goal - 4.5, q.goalAt + 2.4)
  let marks = 0
  const flat = (s, d, w, l, hue) => { if (marks > 239) return; const [x, z, yaw] = place(s, d); M.compose(V.set(x, FLOOR + 0.02, z), Q.setFromEuler(E.set(0, yaw, 0)), W.set(w, 1, l)); sc.mark.setMatrixAt(marks, M); sc.mark.setColorAt(marks++, HUE.set(hue)) }
  const odd = (k) => { const v = sin(k * 127.1 + 3.7) * 43758.5453; return v - floor(v) }
  // The sand itself: grit in fixed places, so that speed is seen; where to hold them in; what lies in the way.
  function ground(dt) {
    marks = 0
    const q = race.you, here = floor(q.s / 1.6)
    for (let k = here - 4; k < here + 62; k++) flat(k * 1.6, 7 + odd(k) * 14, 0.05 + 0.09 * odd(k + 0.3), 0.7 + 1.5 * odd(k + 0.6), odd(k + 0.8) < 0.7 ? 0xa8713c : 0xfff0cc)
    for (let n = floor(max(0, q.s) / (LAP / 2)), i = n; i < n + 2; i++) { const s = (i * LAP) / 2 + STRAIGHT - holdAt; if (i * LAP / 2 + LAP / 2 < race.end) { flat(s, 13.4, 16, 2.2, 0xb3261f); flat(s - 1.7, 13.4, 16, 0.6, 0xfff6e4); flat(s + 1.7, 13.4, 16, 0.6, 0xfff6e4) } }
    for (const w of race.strips) if (w.s + w.long > q.s - 14 && w.s < q.s + 120) { flat(w.s + w.long / 2, w.d, w.wide * 2, w.long, 0xffeec4); for (const k of [-1, 1]) flat(w.s + w.long / 2, w.d + k * w.wide, 0.16, w.long, 0xc99a5a) }
    for (const w of race.things) if (w.s + w.long > q.s - 14 && w.s < q.s + 120) {
      if (w.kind === 'soft') {
        flat(w.s + w.long / 2, w.d, w.wide * 2 + 0.5, w.long + 0.8, 0xfff0cc); flat(w.s + w.long / 2, w.d, w.wide * 2, w.long, 0x9a6433); flat(w.s + w.long / 2, w.d, w.wide * 2, w.long, 0x9a6433)
        for (let k = -4; k <= 4; k++) flat(w.s + w.long / 2, w.d + (k * w.wide) / 4.6, 0.16, w.long - 0.6 * odd(k), 0x7d4f28)
      } else { // a loose wheel, still rolling about
        const [x, z, yaw] = place(w.s, w.d + 0.3 * sin(clockT * 1.3)), hit = w.hit ? race.t - w.hit : 0
        if (!w.hit) flat(w.s, w.d, 3.9, 3.9, 0xfff6e4), flat(w.s, w.d, 3.1, 3.1, 0xb3261f), flat(w.s, w.d, 3.1, 3.1, 0xb3261f)
        pose(M, x + (w.hit ? sin(yaw) * 16 * min(1, hit) : 0), FLOOR + 0.72 + (w.hit ? 2 * abs(sin(hit * 5)) * exp(-1.5 * hit) : 0), z + (w.hit ? cos(yaw) * 16 * min(1, hit) : 0), yaw + 1.1 + 0.35 * sin(clockT * 2.1), clockT * 3, 0.16 * sin(clockT * 3.3), 1.65); put1('wheel', 0xffffff); shade1(x, z, yaw, 1.8, 1.8)
      }
    }
    for (const far of [0, 1]) { const [x, z, yaw] = place((far * LAP) / 2 + STRAIGHT - 1.4, 0.01); pose(M, x, BASE, z, yaw); put1('banner', 0xffffff) }
    sc.mark.count = marks; sc.mark.instanceMatrix.needsUpdate = true; if (sc.mark.instanceColor) sc.mark.instanceColor.needsUpdate = true
  }
  // What he meets on his stomach, and the men who wait for him at the start.
  const leaps = []
  let dt1 = 0
  function sands() {
    const q = race.you
    if (q.trail) for (const o of q.trail) if (o.s > q.s - 16 && o.s < q.s + 75 && (q.state === 'drag' || q.state === 'mount' || q.cut) && (q.goal == null || o.s < q.goal - 6)) {
      const [x, z, yaw] = place(o.s, o.d), knocked = o.hit > 0
      if (o.kind === 'rake') { const out = o.d > FEEL.line ? 1 : -1; pose(M, x, FLOOR + (knocked ? 0.1 : 0), z, yaw - out * 1.2 + 0.15 * sin(clockT * 5 + o.s), knocked ? 1.4 : 0.1 * sin(clockT * 5 + o.s)); put1('rake', 0xffffff); put1('rakeDyed', 0x8a6a48) }
      else { pose(M, x, FLOOR + (o.kind === 'heap' && knocked ? -0.25 : 0), z, yaw + o.s, 0, 0, o.kind === 'heap' ? 1.05 : 1); put1(o.kind, 0xffffff) }
      shade1(x, z, 0, 1.5, 1.5)
    }
    if (q.goal != null && q.state === 'drag') {
      const [x, z, yaw] = spareAt(q); wagon(CLOTH[q.colour], x, z, yaw, 0, 0, 0, 0)
      for (const s of [-1, 1]) { const [gx, gz] = place(q.goal - 4 + s * 1.8, q.goalAt + 2.4 + (s > 0 ? 0 : 3)); pose(M, gx, FLOOR + 0.16 * abs(sin(clockT * 7 + s)), gz, yaw + PI + 0.3 * s); put1('groom', 0xffffff); put1('groomDyed', s > 0 ? CLOTH[q.colour] : 0x8a6a48); shade1(gx, gz, 0, 1, 1) }
    }
    // Men with rakes along the wall: they jump clear.
    for (const [i, [hx, hz, yaw]] of RAKERS.entries()) {
      const [px, pz] = place(q.s + 3, q.d), near = race.teams.some((o) => { const [x, z] = place(o.s, o.d); return hypot(x - hx, z - hz) < 9 }) || hypot(px - hx, pz - hz) < 13
      leaps[i] = clamp((leaps[i] || 0) + (near ? dt1 * 2.6 : -dt1 * 0.7)); const k = leaps[i], e = k * k * (3 - 2 * k), out = Math.sign(hz)
      pose(M, hx, FLOOR + 1.5 * sin(PI * k) + 0.75 * e, hz + out * 1.7 * e, yaw + out * 1.2 * e, k > 0 && k < 1 ? -0.5 * sin(PI * k) : 0.1 * sin(clockT * 2.4 + i)); put1('rake', 0xffffff); put1('rakeDyed', 0x8a6a48); shade1(hx, hz + out * 1.7 * e, 0, 1, 1)
    }
    // The judge's man with the cloth, on the barrier at the line.
    if (race.end - q.s < 260) { const [x, z, yaw] = place(race.end, 2.4); pose(M, x, BASE - 0.9, z, yaw + PI / 2); put1('starter', 0xffffff); A.copy(M); pose(M, 0.72, 5.45 + 0.2 * sin(clockT * 5), 0.2, 0.5 * sin(clockT * 6), 0.5 * sin(clockT * 7), 0.4 * sin(clockT * 5), 1.7); M.premultiply(A); put1('cloth', 0xffffff) }
    // The laps: an egg comes down and a dolphin turns over for each one done.
    const done = clamp(q.turn >> 1, 0, race.laps)
    counted += (done - counted) * 0.06
    for (let i = 0; i < 7; i++) {
      const left = 7 - race.laps, k = clamp(counted - (i - left)), up = i < left ? 1 : k, y = BASE + 4.6 + 0.45
      const ex = -44 + ((i - 3) * 5.4) / 7, low = BASE + 4.6 * 0.42 + 0.14
      pose(M, ex, y + (low - y) * up * up, 0.45 * sin(PI * up), 0, 0, 0); put1('egg', 0xffffff)
      pose(M, 92 + ((i - 3) * 5.5) / 7, y + 0.4, 0, 0, up * 0.75 + sin(PI * up) * 0.9); put1('dolphin', 0xffffff)
    }
  }
  const BASE = 0.95
  let counted = 0, drop = 0
  // The start: he stands on his box beside the way in, arm up; then the cloth falls.
  function started(dt) {
    if (ride) return
    if (race.t > 9 && race.going) return
    const [x, z] = place(START + 46, -5.5), yaw = -PI / 2
    pose(M, x, 0, z, yaw)
    if (kind === 'white' && !race.going && talk && talk.n >= 0 && sc.kinds.speaker) { put1('stand', 0xffffff); A.copy(M); pose(M, 0, 2.8, 0.1, 0.35, 0, 0, 1.12); M.premultiply(A); return put1('speaker', 0xffffff) }
    put1('starter', 0xffffff)
    if (race.going) drop += dt
    const f = race.going ? drop : 0, fall = min(5.2, 2.6 * f * f)
    A.copy(M); pose(M, 0.72 + 0.6 * f * sin(f * 6), 5.45 - fall, 0.2 + f, f * 1.5 + 0.15 * sin(clockT * 3), f ? 0.7 * sin(f * 7) : 0.08 * sin(clockT * 4), 0, 1.25); M.premultiply(A); if (f < 5) put1('cloth', 0xffffff)
  }
  let veil = 0 // (how far the one being drawn has dissolved: whoever comes between the lens and him)
  const put1 = (id, hue) => { const m = sc.kinds[id]; m.setMatrixAt(m.count, M); m.geometry.attributes.veil.array[m.count] = veil; m.setColorAt(m.count, HUE.set(hue)); m.count++ }
  function draw(dt) {
    for (const m of Object.values(sc.kinds)) m.count = 0
    const bands = sc.reins.attributes.position.array; bands.fill(0)
    let band = 0
    const shadow = shade1
    if (gives) held2 += (0.3 - held2) * ease(clockT - act.letter > 0.6 ? 2.2 : 0, dt)
    shades = 0; dt1 = dt; sc.team.visible = !race.going; if (!race.going) (sc.team.material.opacity = 0.01), sc.team.position.set(seen?.x || 0, FLOOR + 0.035, seen?.z || 0) // (drawn once before the start, unseen, so that nothing has to be made ready in the race)
    sands(); ground(dt); started(dt); cheers(dt); left(dt)
    for (const q of race.teams) {
      // Whoever would stand between the lens and him isn't drawn at all (the bottom of the screen shows where he is).
      const back = race.you.s - q.s, a = act[q.colour]
      const [ax, az] = place(q.s - 1.5, q.d), lx = seen ? seen.x - sin(seen.yaw) * seen.back : 1e4, lz = seen ? seen.z - cos(seen.yaw) * seen.back : 1e4
      a.away = !q.you && race.going && (
        // Close behind on the straight and well to one side, he is seen beside the wheel (camera() makes room); anywhere else behind he would hide everything.
        back > (a.away ? 2.4 : 3) && back < 18 ? !(back < (a.away ? 7 : 8) && abs(q.d - race.you.d) > (a.away ? 3.7 : 3.3) && !part(race.you.s).arc && race.you.state === 'drive') : hypot(ax - lx, az - lz) < (a.away ? 8 : 7)) || (honour && !q.you && hypot(ax - lx, az - lz) < 17)
      a.veil = clamp((a.veil || 0) + (a.away ? 5 : -5) * dt)
      if (a.away && !honour && back < 9 && q.colour === chaser(9)?.colour) { // not drawn, but close: the shadow of his four horses runs up beside him, one soft shape
        const k = clamp((9 - back) / 4), long = 5.4 + 0.25 * sin(a.stride * 2 * PI), [sx, sz, sy] = place(q.s + 1.2 + long / 2, q.d)
        sc.team.visible = true; sc.team.material.opacity = 0.62 * k; sc.team.position.set(sx, FLOOR + 0.035, sz); sc.team.rotation.set(0, sy, 0); sc.team.scale.set(4.6, 1, long)
        a.stride += (q.v / 5.7) * dt
      }
      veil = a.veil
      if (a.away && a.veil > 0.98) { const [, , y0] = place(q.s, q.d); a.axle = null; a.yaw = y0; continue }
      const cloth = CLOTH[q.colour], [x, z, yaw0] = place(q.s, q.d), mineToo = q.you
      if (q.state === 'out' && !a.gone) a.gone = 1
      // The horses lead, the chariot swings after them: it is pulled by its pole's end.
      const yaw = yaw0 - clamp(q.w / max(6, q.v), -0.5, 0.5) * 0.8
      const hx = x + sin(yaw) * 0.6, hz = z + cos(yaw) * 0.6
      if (!a.axle) a.axle = [hx - sin(yaw) * HITCH, hz - cos(yaw) * HITCH]
      const px = hx - a.axle[0], pz = hz - a.axle[1], l = hypot(px, pz) || 1
      a.axle = [hx - (px / l) * HITCH, hz - (pz / l) * HITCH]
      a.yaw = atan2(px, pz)
      if (q.state === 'drag') a.man ||= [a.axle[0], a.axle[1], a.yaw]
      const mount = q.state === 'mount'
      const pace = q.v / 5.7
      a.stride += pace * dt; a.jolt *= exp(-4 * dt)
      const lean = mineToo ? hand.lean : q.lean
      a.look = (a.look || 0) + (lean - (a.look || 0)) * ease(14, dt) // (his body leans at once, the horses a moment later)
      const menace = race.threat?.by === q.colour ? race.threat.side : 0 // (the man leans over and his horses' heads turn, before he comes)
      a.over = (a.over || 0) + (menace - (a.over || 0)) * ease(9, dt); if (a.over) a.look += (-a.over * 1.6 - a.look) * abs(a.over) * 0.5
      const gather = clamp(-q.rein), stretch = clamp(q.rein)
      // Horses
      ACROSS.forEach((u, i) => {
        const f = a.stride + a.legs[i], up = q.v < 0.6 ? 0 : 1, turn = yaw - q.lean * 0.1 + (a.over || 0) * 0.3 + sin(f * 0.7 + i) * 0.015, z1 = (i % 2) * 0.12 + stretch * 0.12 * sin(f * 0.4 + i * 2)
        const X = x + cos(yaw) * u + sin(yaw) * z1, Z = z - sin(yaw) * u + cos(yaw) * z1
        const rise = up * 0.09 * max(0, sin(f * 2 * PI + 0.6)), tired = q.state === 'drive' ? (q.blown ? 1 : clamp((0.25 - q.breath) * 3)) : 0, pitch = up * ((0.075 - 0.03 * tired) * sin(f * 2 * PI) - gather * 0.09) + (q.v < 0.6 ? 0.035 * sin(clockT * 1.7 + i * 1.9 + a.legs[i] * 9) : 0) + up * ( stretch * 0.05 + tired * (0.1 + 0.05 * sin(clockT * 9 + i)))
        pose(M, X, FLOOR + rise, Z, turn, pitch, q.lean * 0.05)
        const drawn = guest && mineToo && i === 3 && guest.horse({ x: X, y: FLOOR + rise, z: Z, yaw: turn, v: q.v, q }, dt)
        if (!drawn) put1('horse', COATS[q.colour][i]), put1('horseDyed', cloth)
        const stamp = q.v < 0.6 && sin(clockT * 1.3 + i * 2.1 + a.legs[i] * 40) > 0.72, k = q.v < 0.6 ? (stamp ? (floor(clockT * 7) % 2 ? 1 : 7) : 7) : ((floor(f * POSES) % POSES) + POSES) % POSES
        if (!drawn) put1('legs' + k, COATS[q.colour][i])
        shadow(X, Z, yaw, 0.95, 2.9)
        if (tired > 0.2 && q.you && Math.random() < dt * 5 * tired) sc.puff(X + sin(turn) * 1.7, 1.5, Z + cos(turn) * 1.7, sin(yaw) * q.v * 0.7, 0.4, cos(yaw) * q.v * 0.7, 0.5, 0.5, 0.75)
        // The bit, for the reins
        if (q.state !== 'loose' && q.state !== 'out' && !mount) {
          const bx = X + sin(turn) * 1.2, bz = Z + cos(turn) * 1.2, by = FLOOR + rise + 1.72, far = q.state === 'drag'
          const at = far ? a.man : null, side = off ? 0 : ride ? held2 : 0, hX = far ? at[0] : a.axle[0] + sin(a.yaw) * 0.45 + cos(a.yaw) * side, hZ = far ? at[1] : a.axle[1] + cos(a.yaw) * 0.45 - sin(a.yaw) * side, hY = far ? 0.55 : FLOOR + 1.62, t = 0.022, n = band++ * 12
          if (hX !== undefined && veil < 0.4) bands.set([hX - cos(yaw) * t, hY, hZ + sin(yaw) * t, hX + cos(yaw) * t, hY, hZ - sin(yaw) * t, bx - cos(yaw) * t, by, bz + sin(yaw) * t, bx + cos(yaw) * t, by, bz - sin(yaw) * t], n)
        }
      })
      // The chariot, or what is left of it
      a.spin += (q.v / 0.44) * dt
      let cx = a.axle[0], cz = a.axle[1], cyaw = a.yaw, tip = 0, lift = 0, pitch = 0
      if (a.fall) {
        const f = a.fall; f.t += dt; const slow = exp(-2.2 * dt); f.u *= slow; f.w *= slow; f.x += f.u * dt; f.z += f.w * dt
        cx = f.x; cz = f.z; const k = clamp(f.t / 0.9); tip = f.side * (PI * 0.56) * (1 - (1 - k) ** 2); lift = 0.3 * k + 1.3 * sin(PI * clamp(f.t / 0.7)); cyaw = f.yaw + 2.6 * f.side * (1 - exp(-2 * f.t))
      } else {
        const wob = q.wheel ? 0.05 * sin(a.spin) : 0, swing = clamp((q.out || 0) * 0.012, 0, 0.14)
        a.roll += (-(lean * 0.05) - swing - a.roll) * ease(8, dt)
        tip = a.roll + wob + a.jolt * 0.22 * sin(clockT * 40); lift = a.jolt * 0.12 * abs(sin(clockT * 31)) + 0.012 * sin(a.stride * 9); pitch = -0.02 * q.v / 20
      }
      if (q.state === 'mount') { // the grooms run the spare in behind the horses
        const k = clamp(1 - q.mounts / FEEL.mounts), e = k * k * (3 - 2 * k), [sx, sz] = spareAt(q), A1 = a.axle
        wagon(cloth, sx + (A1[0] - sx) * e, sz + (A1[1] - sz) * e, a.yaw, 0.1 * sin(k * 9), 0.02, 0, k * 6)
        const [mx, mz] = a.man; pose(M, mx + (A1[0] - mx) * e, FLOOR + 0.55 * e, mz + (A1[1] - mz) * e, a.yaw, 0.5 * (1 - e)); put1('stands', 0xffffff); put1('standsDyed', cloth)
        for (const s of [-1, 1]) { pose(M, sx + (A1[0] - sx) * e + cos(a.yaw) * s * 1.2 - sin(a.yaw) * 0.7, FLOOR, sz + (A1[1] - sz) * e - sin(a.yaw) * s * 1.2 - cos(a.yaw) * 0.7, a.yaw); put1('groom', 0xffffff); put1('groomDyed', 0x8a6a48) }
      }
      if (a.old) { const f = a.old; if (!race.wrecks.some((w) => w.colour === q.colour && w.gone)) wagon(cloth, f.x, f.z, f.yaw + 2.6 * f.side, f.side * PI * 0.56, 0.3, 0, 0, f) }
      const gone = race.wrecks.find((w) => w.colour === q.colour)?.gone && a.fall
      if (!gone && q.state !== 'mount') wagon(cloth, cx, cz, cyaw, tip, lift, pitch, a.spin, a.fall)
      // The driver
      if (q.state === 'drive') {
        pose(M, -(a.look) * 0.13, 0.52, -0.05 - gather * 0.13 + stretch * 0.08, (a.turned = (a.turned || 0) + ((a.back || 0) * 1.05 - (a.turned || 0)) * ease(11, dt)), gather * -0.2 + stretch * 0.14 + 0.03 * sin(a.stride * 2 * PI), -a.look * 0.3); M.premultiply(A)
        if (ride) {
          A.copy(M)
          if (!off) { M.copy(A).multiply(SIDE.makeTranslation(-0.3, 0, 0)); put1('elder', 0xffffff); put1('tunic', cloth); put1('hair', 0xb9b4ac); bit(A, -0.5, 1.13, 0.42, 0.15, 0.13, 0.17, 0xfffaf0) }
          M.copy(A).multiply(SIDE.makeTranslation(off ? 0 : 0.3, 0, -0.08)); put1('stands', 0xffffff); put1('tunic', 0x2f7f7b); put1('hair', 0x452a22)
          // The letter: in his hand, held out, taken; and the seal on it.
          if (!off) { const k = act.letter ? clamp((clockT - act.letter - 0.5) / 1.4) : 0, e = k * k * (3 - 2 * k), X = 0.42 - 0.62 * e, Y = 1.3 + 0.22 * sin(PI * e), n = act.opened ? 1 : 0; bit(A, X, Y, 0.62, 0.3, 0.02 + 0.2 * n, 0.2 - 0.15 * n, 0xfff1ce); if (!n) bit(A, X, Y + 0.02, 0.62, 0.07, 0.03, 0.07, 0xb3261f) }
        } else if (guest && mineToo) { // (Sura stands at the wall side of him)
          A.copy(M); M.copy(A).multiply(SIDE.makeTranslation(-0.3, 0, 0)); put1('elder', 0xffffff); put1('tunic', cloth); put1('hair', 0xb9b4ac)
          M.copy(A).multiply(SIDE.makeTranslation(0.3, 0, -0.08)); put1('stands', 0xffffff); put1('tunic', cloth); put1('hair', 0x452a22)
        } else put1('stands', 0xffffff), put1('standsDyed', cloth)
      } else if (q.state === 'drag') {
        const back = 4.9, k = clamp((race.t - q.fell.t) / 0.5)
        const dx = hx - a.man[0], dz = hz - a.man[1], L = hypot(dx, dz) || 1
        const [rx, rz, ry] = place(q.s - 4.3, q.d + q.roll), e = ease(16, dt); void L
        a.man = [a.man[0] + (rx - a.man[0]) * max(e, k * 0.4), a.man[1] + (rz - a.man[1]) * max(e, k * 0.4), atan2(dx, dz)]; void ry; void back
        pose(M, a.man[0], FLOOR + 0.05 + (1 - k) * 0.9 + 0.13 * abs(sin(a.stride * 5)), a.man[1], a.man[2] + 0.12 * sin(a.stride * 2.3), -0.05 * sin(a.stride * 5), 0.18 * sin(a.stride * 1.7) - q.rollW * 0.32)
        put1('dragged', 0xffffff); put1('draggedDyed', cloth); shadow(a.man[0], a.man[1], a.man[2], 0.9, 2.3)
      } else if (q.cut) {
        a.sit ||= [...(a.man || [x, z, yaw])]
        pose(M, a.sit[0], FLOOR, a.sit[1], a.sit[2] + 0.06 * sin(clockT * 3)); put1('sits', 0xffffff); put1('sitsDyed', cloth); shadow(a.sit[0], a.sit[1], 0, 1.2, 1.4)
      }
      if (q.you && hung && q.state === 'drive' && !a.fall) for (let i = 0; i < hung; i++) { pose(M, [0, -0.55, 0.55][i], 0.98, -0.62, 0.25 * sin(clockT * 7 + i), -0.5 - 0.35 * clamp(q.v / 20) + 0.15 * sin(clockT * 11 + i * 2), 0.1 * sin(clockT * 9 + i), 0.62); M.premultiply(A); put1('cloth', { white: 0xffc93c, red: 0xff7a5c, blue: 0x7fc4ff, green: 0x8fe08a }[q.colour]) }
      dustOf(q, a, dt, cx, cz, yaw)
    }
    veil = 0; sc.shade.count = shades; sc.shade.instanceMatrix.needsUpdate = true; sc.reins.attributes.position.needsUpdate = true
    for (const m of Object.values(sc.kinds)) if (m.count) (m.instanceMatrix.needsUpdate = true), (m.geometry.attributes.veil.needsUpdate = true), (m.instanceColor.needsUpdate = true)
    sc.drift(dt)
  }
  const bit = (at, x, y, z, w, h, l, hue) => { M.compose(V.set(x, y, z), Q.identity(), W.set(w, h, l)); M.premultiply(at); put1('cube', hue) }
  // Sura, left behind: on one foot, then the other, both arms up.
  function left(dt) {
    if (!off) return
    off.t += dt; const jump = clamp(off.t / 0.45), hop = abs(sin(off.t * 6.2)) * 0.32
    pose(M, off.x, FLOOR + (jump < 1 ? 0.55 * (1 - jump) + 0.5 * sin(PI * jump) : hop), off.z, off.yaw + 0.35 + 2.3 * jump, 0, jump < 1 ? 0 : 0.13 * sin(off.t * 6.2)); put1('hopper', 0xffffff); put1('groomDyed', CLOTH.white)
    A.copy(M); bit(A, 0.62, 1.66, 0.1, 0.17, 0.15, 0.17, 0xfffaf0); shade1(off.x, off.z, 0, 1.1, 1.1)
  }
  function dustOf(q, a, dt, cx, cz, yaw) {
    if (q.v < 4) return
    const slide = part(q.s).arc ? clamp((q.out || 0) / 5) : 0
    a.dust = (a.dust || 0) + dt * (q.you ? 12 : race.you.s > q.s && race.you.s - q.s < 14 ? 26 * 0.25 : 26) * (0.5 + 1.2 * slide) * (q.v / 18)
    while (a.dust > 1) {
      a.dust--
      const e = Math.random() < 0.5 ? -1 : 1, r = () => Math.random() - 0.5, out = slide * 3
      const wx = cx + cos(yaw) * e * 0.8 - sin(yaw) * 0.7, wz = cz - sin(yaw) * e * 0.8 - cos(yaw) * 0.7
      sc.puff(wx + r() * 0.4, 0.3, wz + r() * 0.4, sin(yaw) * q.v * 0.16 + cos(yaw) * (e * 0.5 + out) + r(), 0.5 + Math.random() * 0.9, cos(yaw) * q.v * 0.16 - sin(yaw) * (e * 0.5 + out) + r(), q.you ? 0.9 : 1.7, 0.9 + Math.random() * 1.1, q.you ? 0.45 : 0.8)
    }
    if (q.rubs) { const side = q.d < 12 ? -1 : 1; a.jolt = max(a.jolt, 0.3); for (let i = 0; i < 2; i++) sc.puff(cx - cos(yaw) * side * 1.05, 0.5, cz + sin(yaw) * side * 1.05, sin(yaw) * q.v * 0.6 + Math.random() + cos(yaw) * side * 0.6, 1 + Math.random() * 3, cos(yaw) * q.v * 0.6 + Math.random() - sin(yaw) * side * 0.6, 0.16, 0.5, 1, true); if (clockT > (a.rubSaid || 0) && !(ride && mood !== 'his')) (a.rubSaid = clockT + 5), both(side < 0 ? 'scrape' : 'wall', 1.3); if (clockT > (a.rubHeard || 0)) (a.rubHeard = clockT + 0.12), ears.knock(620 + 300 * Math.random(), 0.16, 0.22, 0.8, side * 0.5) }
    // Close to the stone: grit and gold off the hub.
    if (q.state === 'drive' && q.near < 1 && part(q.s).arc && Math.random() < dt * 60 * (1 - max(0, q.near)) ) { const ix = cx + cos(yaw) * 0.75, iz = cz - sin(yaw) * 0.75; sc.puff(ix, 0.5, iz, -sin(yaw) * 2 + Math.random() * 2, 1.4 + Math.random() * 2, -cos(yaw) * 2 + Math.random() * 2, 0.13, 0.45, 1, true) }
  }
  let lone = 0, mate = null
  // Last, and nobody near: he need not drive the rest alone.
  function alone(dt) {
    const q = race.you, left = race.end - q.s, off = !ride && q.state === 'drive' && q.done === null && q.place === race.teams.length && left > 90 && race.teams.every((o) => o === q || o.state !== 'drive' || o.s - q.s > 60)
    lone = off ? lone + dt : 0; $('.far').hidden = !(mode === 'run' && lone > 3)
  }
  $('.far').onclick = () => {
    if (mode !== 'run' || $('.far').hidden) return
    const drives = good(Math.random); race.skipped = 1
    for (let i = 0; i < 9000 && !race.over; i++) step(race, drives(race, race.you))
    race.over = true; race.events.length = 0
  }
  const WALK = place(START, 0)[0]
  function camera(dt) {
    const q = race.you, a = act[q.colour], still = calm(), wide = innerWidth > innerHeight
    let S = q.s, D = q.d
    if (q.cut && race.t - q.cut.t < 1.6) S = q.cut.s + 1
    seen && (seen.man = (seen.man || 0) + ((q.state === 'drag' ? 1 : 0) - (seen.man || 0)) * ease(4, dt)); if (seen?.man > 0.01 && !q.cut) (S -= 4 * seen.man), (D += (q.roll || 0) * 0.7 * seen.man) // (dragged: the lens goes with the man, not with his horses)
    const now = place(S, D), on = place(S + (still ? 6 : clamp(q.v * 0.42, 0, 7) * (1 - 0.6 * (seen?.man || 0))), D), first = !seen
    seen ||= { x: now[0], z: now[1], yaw: now[2], roll: 0, fov: 62, back: 8.4, high: 3.5, D }
    seen.x = now[0]; seen.z = now[1]
    seen.yaw += (on[2] - seen.yaw) * (first ? 1 : ease(still ? 5 : 10, dt))
    const far = q.state === 'drive' ? 0 : 3, back = (wide ? 9.4 : 9.4) + (still ? 3 : 0) + far + clamp((q.v - 17) / 6, -0.6, 1) * (still ? 0 : 0.8), high = (wide ? 3.3 : 4.1) + (still ? 1.8 : -clamp((q.v - 18) / 5) * 1.0) + far * 0.6
    a.kick = (a.kick || 0) * exp(-1.6 * dt)
    { const g = q.state === 'drive' && !honour ? race.teams.find((o) => !o.you && o.state === 'drive' && !act[o.colour].away && q.s - o.s > 1.5 && q.s - o.s < 8) : null, m = g ? Math.sign(g.d - q.d) : 0; seen.mate = (seen.mate || 0) + (m - (seen.mate || 0)) * ease(2, dt) } // (somebody at his shoulder: a little back, and towards him, so that both are in the picture)
    seen.back += (back + (wide ? 0.6 : 1.8) * abs(seen.mate) - seen.back) * ease(3, dt); seen.high += (high - seen.high) * ease(3, dt)
    const roll = still ? 0 : -q.lean * 0.035 + clamp((q.out || 0) * 0.008, 0, 0.07)
    seen.roll += (roll - seen.roll) * ease(6, dt)
    const waits = mode === 'run' && hold > 0 && hold < 1.7
    const fov = waits && !still ? (wide ? 36 : 46) : (wide ? 50 : 64) + (still ? 0 : clamp((q.v - 17) / 5, -0.6, 1.8) * 8 + 9 * a.kick)
    seen.fov += (fov - seen.fov) * ease(3.5, dt)
    const shake = still ? 0 : a.jolt * 0.16 + (q.near < 1 && part(q.s).arc ? 0.015 : 0), jx = shake * sin(clockT * 57) - (wide ? 0.5 : 1.2) * seen.mate, jy = shake * sin(clockT * 71)
    CLEAR.value = 1.2
    const sn = sin(seen.yaw), cs = cos(seen.yaw), bx = seen.x - sn * seen.back + cs * jx, bz = seen.z - cs * seen.back - sn * jx, by = FLOOR + seen.high + jy
    const world = (x, z) => without(o, ...inside(x, z)), parade = (mode === 'run' || mode === 'pause') && hold > 1.7, k = parade ? hold / 4.6 : 0
    // The teams walk out of the gates towards the lens; then it stands behind his own.
    const h0 = honour && !still ? clamp((clockT - honour) / 3) : 0, h = h0 * h0 * (3 - 2 * h0), round = seen.yaw + act.side * h * PI * 0.82, near = seen.back * (1 - 0.18 * h), on5 = 5 * (1 - h)
    seen.low = (seen.low || 0) + ((q.state === 'drag' ? (innerHeight < 460 ? 3.8 : 2.4) : 0) - (seen.low || 0)) * ease(3, dt) // (dragged, he is seen above the knife)
    const e = parade ? world(WALK + 15 - 3 * k, 7 - 5 * k) : h ? world(seen.x - sin(round) * near, seen.z - cos(round) * near) : world(bx, bz), t = parade ? world(WALK - 10, 4.9 + 0.7 * (clamp(q.d, -2, 12) - 4.9)) : without(o, seen.x + sn * on5 - cs * 1.0 * (wide ? 0.5 : 1.2) * seen.mate, seen.z + cs * on5 + sn * (wide ? 0.5 : 1.2) * seen.mate)
    lens.up.set(0, 1, 0); lens.position.set(e.x, o.base + (parade ? 2.6 : by - 1.1 * h), e.z); lens.lookAt(t.x, o.base + (parade ? 1.9 : (wide ? 1.7 : 1.35) + 0.6 * h - seen.low), t.z); if (!parade) lens.rotateZ(seen.roll)
    if (parade) CLEAR.value = 1
    // Before the quest's race: the man with the cloth on his box while he speaks, our own team while Lucius does.
    if (parade && talk && talk.n >= 0) {
      const his = talk.lines[talk.n][0] !== 'lucius', [ax, az] = his ? place(START + 38.5, -2.4) : place(START + 8.2, q.d + 1.5), [bx1, bz1] = his ? place(START + 46, -5.5) : place(START - 1, q.d), A1 = without(o, ax, az), B1 = without(o, bx1, bz1)
      lens.position.set(A1.x, o.base + (his ? 3.4 : 2.7), A1.z); lens.lookAt(B1.x, o.base + (his ? (wide ? 4 : 3.5) : wide ? 1.7 : 1.2), B1.z)
    }
    // The ride: close beside the two of them while letter and reins change hands; and at the end with the one who is left behind.
    seen.close = ride && mood === 'walk' && gives ? 1 : 0 // (a cut there, and a cut back)
    if (seen.close > 0.004 && a.axle) {
      const k = seen.close, [ax, az] = a.axle, sy = sin(a.yaw), cy = cos(a.yaw), out = wide ? 1.1 : 0.7, C1 = without(o, ax - cy * out + sy * (wide ? 3.3 : 3.9), az + sy * out + cy * (wide ? 3.3 : 3.9)), C2 = without(o, ax + sy * 0.3, az + cy * 0.3) // (over the horses' backs, both faces to the lens)
      const from = lens.position.clone(), q0 = lens.quaternion.clone(); lens.position.set(C1.x, o.base + 2.95, C1.z); lens.lookAt(C2.x, o.base + (wide ? 1.65 : 1.45), C2.z); lens.position.lerpVectors(from, lens.position.clone(), k); lens.quaternion.slerpQuaternions(q0, lens.quaternion.clone(), k)
    }
    if (off) { const [lx, lz] = place(off.s - 6.2, off.d + 3.1), [tx, tz] = place(off.s + 3, off.d + 1.4), w1 = without(o, lx, lz), w2 = without(o, tx, tz); lens.position.set(w1.x, o.base + 1.75, w1.z); lens.lookAt(w2.x, o.base + (wide ? 1.35 : 0.9), w2.z) }
    if (lens.fov !== seen.fov || lens.aspect !== innerWidth / innerHeight) (lens.fov = seen.fov), (lens.aspect = innerWidth / innerHeight), lens.updateProjectionMatrix()
    lens.updateMatrixWorld()
    sc.tall.value = R.renderer.domElement.height
  }
  // What a good driver would do now (chariot.js hint), in the first races; later only what lies in the way.
  let shownHint = '', hintAt = -9
  const thumbSays = text.thumb[how]
  const SAY = { hold: 'down', lean: 'left', deep: 'left', in: 'left', back: 'left', free: 'up', now: 'up', rest: 'off', ease: 'mid', pass: 'side', round: 'side', spare: 'side', hang: 'roll' }
  const learns = () => kind !== 'free' || (fresh && taught < 2)
  function teach() {
    const q = race.you, el = $('.hint')
    const h = mode === 'run' && (ride ? drives() : !talk) ? tutor(race, q) : null
    const key = h?.say ? h.say + h.side + (h.say === 'round' ? h.what : '') : ''
    if (key === shownHint) return
    shownHint = key; hintAt = clockT
    if (!key) return
    const way0 = SAY[h.say], way = way0 === 'side' ? (h.side < 0 ? 'left' : h.side > 0 ? 'right' : '') : way0
    el.className = 'hint ' + (way === 'mid' ? 'off' : way === 'roll' ? 'roll' : way) + (h.say === 'lean' || h.say === 'deep' ? ' fill' : ''); el.dataset.say = h.say; el.querySelector('span').textContent = h.say === 'spare' && !h.side ? text.hint.spareAhead : h.say === 'round' ? text.hint.around[h.what] || text.hint.round : h.say === 'lean' && q.turn > 1 ? text.hint.deep : text.hint[h.say]; el.querySelector('small').textContent = thumbSays[way] || ''
  }
  // Somebody comes up behind him while he leads: his hooves are heard on that side, and once a straight he is named.
  const clearInside = (q) => ![...race.things, ...race.wrecks.filter((w) => !w.gone)].some((w) => w.s + (w.long || 2) > q.s - 2 && w.s - q.s < 125 && w.d - (w.wide || 2) < 12)
  let hoofed = -1, snorts = 1, glance = 0
  const chaser = (far) => race.teams.filter((o) => !o.you && o.state === 'drive' && race.you.s - o.s > 1 && race.you.s - o.s < far).sort((a, b) => b.s - a.s)[0]
  function chased(dt) {
    const q = race.you, him = chaser(15); act[mine].back = 0
    if (!him || q.state !== 'drive' || q.s < 30) return
    const near = clamp(1 - (q.s - him.s - 2) / 13), pan = clamp((him.d - q.d) / 5, -0.8, 0.8), beat = floor(act[him.colour].stride * 4)
    if (beat !== hoofed) { hoofed = beat; if (beat % 4 !== 3) ears.hooves(beat % 4, near, pan) }
    if (near > 0.4 && (snorts -= dt) <= 0) (snorts = 2.2 + 1.6 * Math.random()), ears.snort(near, pan)
    // He looks over that shoulder: a glance every few seconds, oftener the nearer the other is; never in a turn, where his eyes are on the post.
    glance += dt; const every = 3.4 - 1.6 * near, on = glance % every
    if (near > 0.15 && !part(q.s).arc && part(q.s).to > 22 && on < 0.85) act[mine].back = him.d < q.d - 0.6 ? 1 : him.d > q.d + 0.6 ? -1 : floor(glance / every) % 2 ? 1 : -1
    const p = part(q.s)
    if (q.place === 1 && !p.arc && p.to > 70 && p.to < 150 && act.named !== q.turn && learns() && clearInside(q)) (act.named = q.turn), tell(text.moments.inside.title.replace('{name}', driverOf(him.colour).name), false, text.moments.inside.sub, 1.6)
    else if (learns() && !p.arc && p.to > 90 && race.t > 9 && first('behind')) both('behind', 2)
  }
  let shown = ''
  const a0 = () => act[race.you.colour]
  function board() {
    const q = race.you, n = min(race.laps, floor(max(0, q.s) / LAP) + 1), at = q.done !== null ? q.place : race.t - race.t0 < 5 ? 0 : q.stood || q.place, key = at + '/' + n // (no place until they have sorted themselves out)
    { // Speed, dust and who is behind him
      const on = mode === 'run' && race.going && q.state === 'drive' && !off, quick = on && !calm() ? clamp((q.v - 19.5) / 6) * 0.8 + 0.5 * (a0().kick || 0) : 0
      $('.rush').style.opacity = quick.toFixed(2); if (quick > 0.02) $('.rush').style.transform = `rotate(${(floor(clockT * 14) * 47) % 360}deg)`
      $('.haze').style.opacity = on && q.tucked > 0 && !part(q.s).arc && part(q.s).to > 55 ? 0.3 : act.dusty > clockT && mode === 'run' ? 0.55 : 0; $('.wheel').hidden = !(q.wheel === 1 && q.state === 'drive' && q.done === null)
      const fills = on && (q.gait !== 1 || q.sheltered > 0) && !q.blown && q.breath < 0.97; $('.breath').classList.toggle('fills', fills); if (fills && q.breath < 0.7 && learns() && !part(q.s).arc && q.sheltered > 0 && once.has('shelter') && wait <= 0 && first('green')) tell(text.moments.green.title, false, touchy ? text.moments.green.sub : '', 2)
      const tails = race.teams.filter((o) => o !== q); for (let i = 0; i < 3; i++) { const o = tails[i], el = $('.tail').children[i], far = o ? q.s - o.s : 99; el.hidden = !(on && o && o.state === 'drive' && far > 2.4 && far < 46); if (!el.hidden) (el.style.background = '#' + CLOTH[o.colour].toString(16).padStart(6, '0')), (el.style.left = clamp(50 + (o.d - q.d) * 6.5, 6, 94) + '%'), (el.style.opacity = clamp(1.2 - far / 40, 0.35, 1)), (el.style.scale = clamp(1.15 - far / 60, 0.5, 1)) }
    }
    if (key !== shown) { shown = key; const t = NTH[at]; $('.place').innerHTML = at ? t[0] + '<sup>' + t.slice(1) + '</sup>' : ''; $('.lap').textContent = text.race.laps.replace('{n}', n).replace('{of}', race.laps) }
    const drags = q.state === 'drag', name = drags ? text.race.grip : eased ? text.hint.ease : text.race.breath
    if ($('.breath span').textContent !== name) $('.breath span').textContent = name
    $('.breath b').style.transform = `scaleX(${max(0, drags ? q.grip : q.breath).toFixed(3)})`
    $('.breath').classList.toggle('blown', drags ? q.grip < 0.35 : q.blown)
    $('.breath').classList.toggle('low', !drags && !q.blown && q.breath < 0.25)
    $('.top').hidden = ride || !race.going || mode === 'done' || !!honour; $('.tail').hidden = !!honour
    $('.breath').hidden = !race.going || (ride && !drives()) || !(drags || q.state === 'drive') || mode !== 'run' || q.done !== null
    const knife = $('.knife'), was = knife.hidden
    knife.hidden = !(drags && race.t - q.fell.t > 1.5) || mode !== 'run' || q.done !== null || race.end - q.s < 12
    if (was && !knife.hidden) knife.classList.toggle('right', !!thumb && thumb.x < innerWidth / 2) // (the corner his thumb is not in)
  }
  $('.knife').onclick = () => (hand.cut = true)
  $('.stop').onclick = () => pause(true)
  let since = null
  const active = () => mode !== 'off' && mode !== 'fetch'

  function frame(t) {
    if (mode === 'off') return false
    // First the city brings him there in its own way; then the Circus is fetched whole, and held.
    if (mode === 'fetch' || mode === 'load') { since ??= t; if (t - since > 45000) throw Error('the Circus did not come') }
    if (globalThis.__race.broken) throw Error('a test')
    if (mode === 'fetch') {
      document.body.classList.add('racing'); ui.className = 'wait'
      if (!frames) put('<h2>Circus Maximus</h2><p>' + text.card1.loading + '</p>')
      const at = without(o, -20, 14)
      if (frames++ === 0 || hypot(p.x - at.x, p.z - at.z) > 1) Object.assign(p, { x: at.x, z: at.z })
      if (frames < 40) return false
      sc = stage(); if (kind === 'white') sc.speaker(); sc.root.position.set(o.x, o.base, o.z); sc.root.rotation.y = o.yaw; R.scene.add(sc.root); guest?.begin(sc.root)
      R.begin(o, (k) => k.startsWith('under'))
        line(); mode = 'load'; ui.className = ''
    }
    const dt = last ? min(0.1, (t - last) / 1000) : 1 / 60
    if (last && mode === 'run') { stats.times.push(t - last); if (t - last > 25) stats.slow.push([Math.round(t - last), +race.t.toFixed(2), +hold.toFixed(2)]) }
    last = t; clockT += dt
    if (mode === 'load') {
      const k = R.load(10)
      if (k === 1) {
        const eggs = (x, y, z) => abs(x + 44) < 3.3 && abs(z) < 0.7 && y > 3.04 && y < 4.05, tops = (x, y, z) => (abs(x + 44) < 3.4 || abs(x - 92) < 3.4) && abs(z) < 1.2 && y > 6.02 && y < 8.2
        back = [R.flatten('barrier-west', eggs, 2.95), R.flatten('barrier-west', tops, 5.9), R.flatten('barrier-east', tops, 5.9), R.clearMen(RAKERS), R.flatten('sand', (x, y, z) => y > 0.2 && RAKERS.some(([hx, hz]) => hypot(x - hx, z - hz) < 1.7), 0.05)]; mode = 'card'
        if (ride || guest || kind === 'white' || (kind === 'free' && !fresh)) begin(); else rules()
      }
    }
    if (mode === 'run') {
      talks(dt)
      if (mode !== 'run') return true
      if (hold > 0) { if ((hold -= talk ? 0 : dt) <= 0) start(); else { // they walk up to the line, stand, and wait
        const k = max(0, hold - 1.4); for (const q of race.teams) (q.s = START - (talk ? 0 : k) * 2.3), (q.v = k > 0 && !talk ? 2.3 : 0) }
      }
      else {
        if (ride && mood !== 'his') Object.assign(hand, sura(race, race.you), { rest: undefined }); else if (auto) Object.assign(hand, auto(race, race.you)); else hands(dt)
        const cut = race.you.cut
        owed = min(owed + (slow > 0 ? dt * 0.3 : dt), 0.1); slow = max(0, slow - dt)
        if (cut && race.t - cut.t > 1.9) { for (let i = 0; i < 9000 && !race.over; i++) step(race, {}); race.over = true; race.events.length = 0 } // (his race is over: how the horses fared is told on the card)
        while (owed >= DT) { step(race, hand); owed -= DT; if (ride) (race.you.wheel = 0), mood === 'walk' && (race.you.v = min(race.you.v, max(gives ? 5.6 : 8, race.you.v - 0.12))); if (race.you.state !== 'drag' || race.you.cut) hand.cut = false }
        for (const e of race.events.splice(0)) news(e)
        guest?.drive(race, hand, dt, tell)
        teach(); alone(dt); chased(dt)
        // After his first post: they run, they tire, he eases them, the bar goes green. Then the letter.
        if (race.lesson === 1) {
          const q = race.you, m = race.tutor
          if (m?.was.ease !== undefined || m?.say === 'ease') race.eased ||= race.t
          if (race.eased && q.gait !== 1 && first('green')) tell(text.moments.green.title, false, '', 2.4, true)
          if (act.said && ((race.eased && q.gait !== 1 && q.breath > 0.5) || race.t - race.lessonAt > 16)) (race.lesson = 2), speech(text.steps.letter.slice(0, 4), () => { // he steps down, and is left on the sand; the horses go on with the other one
            const [x, z, yaw] = place(q.s - 1.5, q.d + 2.3); off = { t: 0, x, z, yaw, s: q.s, d: q.d }; mood = 'off'; $('.rush').style.opacity = 0; ui.classList.remove('his'); shownHint = ''; ears.knock(110, 0.3, 0.7, 0.9); ears.knock(190, 0.2, 0.4, 0.6); crowd.beat = 0.8
            speech(text.steps.letter.slice(4), () => leave('won')) }, { 3: straight(105) })
        }
        if (!ride) { const q = race.you, left = race.end - q.s; if (!slowed && q.done === null && left < 9 && left > 0 && !calm() && race.teams.some((o) => o !== q && abs(o.s - q.s) < 7)) (slowed = true), (slow = 0.5) }
        if (race.over) ended()
      }
      arrange(dt)
    } else if (mode === 'done') { owed = min(owed + dt, 0.1); while (owed >= DT) step(race, {}), (owed -= DT); for (const e of race.events.splice(0)) if (!e.you) news(e); word.className = 'word' }
    if (mode !== 'pause') draw(dt)
    camera(mode === 'pause' ? 0 : dt)
    // The crowd: louder near the posts and on the last lap, and at once when somebody dares something.
    const q = race.you, near = part(q.s).arc && q.state === 'drive' ? clamp(1.25 - q.near) : 0
    crowd.beat = max(0, (crowd.beat || 0) - dt * 0.45)
    const cheer = clamp((ride ? 0.02 : 0.12) + 0.25 * (!ride && q.s > LAP * (race.laps - 1)) + 0.75 * crowd.beat + 0.2 * near)
    crowd.cheer += (cheer - crowd.cheer) * ease(5, dt)
    // Heads turn after the first of them, and the noise goes round the track with him; they are up at a fall, and when it is over.
    const lead = race.teams.reduce((a, o) => (o.done === null && o.s > (a?.done === null ? a.s : -1) ? o : a), null) || q, [lx, lz] = place(ride ? q.s : lead.s, 12), up = crowd.beat > 0.97 && !(crowd.was > 0.9)
    crowd.was = crowd.beat
    const seat3 = () => { const [u, v] = within(o, lens.position.x, lens.position.z); return [u, lens.position.y - o.base, v] } // (the nearest on the seats are drawn in full)
    R.crowd(crowd.full, crowd.cheer, calm() ? null : clockT, { at: [lx, lz], hot: ride ? 0.1 : race.going ? 0.85 : 0.3, reach: 46, jump: up && !ride ? 1 : 0, eye: seat3() })
    ears.frame({ v: q.v, stride: act[q.colour].stride, near, full: crowd.cheer, state: q.state, quiet: mode === 'pause' || mode === 'card' || mode === 'load' })
    if (!ride) tune?.({ go: hold > 0 ? (talk ? Infinity : hold) : race.going ? -1 : Infinity, lap: floor(max(0, q.s) / LAP) + 1, of: race.laps, down: q.state === 'drag' || mode === 'pause', done: q.done !== null || mode === 'done', won: q.done !== null && q.place < 4, hit: act[q.colour].jolt || 0 }) // the score
    board()
    R.frame(lens, dt)
    return true
  }
  return { frame, active, quit: () => mode !== 'off' && leave('later') }
}
