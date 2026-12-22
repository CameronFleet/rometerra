// M2 (W7): short in-engine camera cutscenes for story beats (Cameron's playtest direction:
// "more cutscenes"). A quest step of type 'cutscene' plays here: the street camera is swapped
// for a slow camera move round the beat's place (the flyover renderer, view.sweep), with the
// step's lines as captions under letterbox bars. Phone first: a tap moves to the next line,
// Skip ends it at once, and it never waits on timing. docs/QUESTS.md "Cutscenes".
//
// Step: { id, type: 'cutscene', at?, title?, lines: [[speaker, text] | text], shots?: [shot],
//         seconds?: per line (LINE_SECONDS), light?: 'dusk' | 'night',
//         stage?: { at?: { x, z } (the shots' centre, e.g. out on the Appian Way), set?: 'appia' | 'tombs'
//                   | 'receipt', yaw?, cast?: [[model, dx, dz, paint?]] } (cutscene-set.js builds it) }
// shot: { x?, z? (default: the step's place), r: 16, h: 7, from: angle (rad), turn: 0.6,
//         pov? (through Lucius's eyes: he is not drawn),
//         r2?, h2? (dolly and crane to), aimY: 1.6, aim?: { x, z } }
// Several shots share the length equally (a cut between them).
//
// Pure part (Node-tested): cutLength, shotAt, captionAt, poseOf, resolveShots, blankFrame. The player (playCutscene, cutSample,
// stopCutscene) touches the DOM only when called.
export const LINE_SECONDS = 3.6
export const DEFAULT_SHOT = { r: 16, h: 7, from: 0.6, turn: 0.55, aimY: 1.6 }
const ease = (u) => u * u * (3 - 2 * u)
const lerp = (a, b, u) => a + (b - a) * u
export const lineCount = (step) => Math.max(1, (step?.lines || []).length)
export const cutLength = (step) => lineCount(step) * (step?.seconds || LINE_SECONDS)
export const captionAt = (step, t) => Math.min(lineCount(step) - 1, Math.max(0, Math.floor(t / (step?.seconds || LINE_SECONDS))))
// One shot's camera at u (0..1 through the shot): { eye, aim }.
export function poseOf(shot, { centre = { x: 0, z: 0 }, ground = () => 0 } = {}, u = 0) {
  const sh = { ...DEFAULT_SHOT, ...shot }
  const e = ease(Math.min(1, Math.max(0, u)))
  const x = sh.x ?? centre.x,
    z = sh.z ?? centre.z
  const a = sh.from + sh.turn * e
  const r = lerp(sh.r, sh.r2 ?? sh.r, e),
    h = lerp(sh.h, sh.h2 ?? sh.h, e)
  const ex = x + Math.sin(a) * r,
    ez = z + Math.cos(a) * r
  const ax = sh.aim?.x ?? x,
    az = sh.aim?.z ?? z
  const eyeY = Math.max(ground(ex, ez) + 1.2, ground(x, z) + h)
  return { eye: [ex, eyeY, ez], aim: [ax, ground(ax, az) + sh.aimY, az] }
}
// The camera at time t (seconds): { eye: [x, y, z], aim: [x, y, z], shot, still }. centre: the step's
// place (or its stage); ground(x, z): terrain height (geography.js elevation in the game, 0 in tests).
export function shotAt(step, t, opts = {}) {
  const shots = step?.shots?.length ? step.shots : [{}]
  const len = cutLength(step)
  const k = Math.min(shots.length - 1, Math.floor((Math.max(0, t) / len) * shots.length))
  const span = len / shots.length
  return { ...poseOf(shots[k], opts, (t - k * span) / span), shot: k, still: !!shots[k].still, pov: !!shots[k].pov }
}

// ---- Camera clearance (M2-W10, the blind review: a brown wall under Lepidus's river, a pink screen
// at the auction). An authored shot can put the eye inside a wall or behind a hill, so before a
// cutscene plays each shot is tried as written, then turned round its place and pulled closer, and
// the first whose eye→aim line is clear at the start, middle and end of the move is kept. The ground
// is tested here; blocked(eye, aim) is the world's test (buildings: view.lineBlocked), and probe(pose)
// renders a tiny frame (view.probe) so a shot that is still one flat colour is refused too. With no
// clear variant the shot becomes a crane shot looking down on the place, and if even that is blank, a
// still card with the caption (shot.still). No blank screens.
export const TURNS = [0, 0.6, -0.6, 1.2, -1.2, 1.9, -1.9, Math.PI]
export const PULLS = [1, 0.7, 0.5]
export function groundClear(eye, aim, ground = () => 0) {
  for (let i = 1; i <= 12; i++) {
    const f = i / 12
    const x = aim[0] + (eye[0] - aim[0]) * f,
      y = aim[1] + (eye[1] - aim[1]) * f,
      z = aim[2] + (eye[2] - aim[2]) * f
    if (ground(x, z) > y - 0.2) return false
  }
  return true
}
// A frame (RGBA bytes) that is mostly one colour: the luma's spread is tiny, or 85% of the pixels sit
// within 12 of the median. Used by the probe and by the playtests' screenshot pass.
export function blankFrame(px, stride = 4) {
  const n = Math.floor(px.length / stride)
  if (!n) return true
  const luma = new Float32Array(n)
  let sum = 0
  for (let i = 0; i < n; i++) {
    const j = i * stride
    luma[i] = 0.299 * px[j] + 0.587 * px[j + 1] + 0.114 * px[j + 2]
    sum += luma[i]
  }
  const mean = sum / n
  let v = 0
  for (const l of luma) v += (l - mean) ** 2
  const sd = Math.sqrt(v / n)
  const mid = [...luma].sort((a, b) => a - b)[n >> 1]
  let near = 0
  for (const l of luma) if (Math.abs(l - mid) <= 12) near++
  return sd < 9 || near / n > 0.85
}
export function crane(sh) {
  return { ...sh, r: 7, h: 30, r2: 6, h2: 26, turn: 0.3, aimY: 0.6, crane: true }
}
export function resolveShot(shot, { centre, ground = () => 0, blocked = null, probe = null, budget = { probes: 8 } } = {}) {
  const sh = { ...DEFAULT_SHOT, ...shot }
  if (sh.still) return sh
  const opts = { centre, ground }
  const open = (v) => [0, 0.5, 1].every((u) => {
    const { eye, aim } = poseOf(v, opts, u)
    return groundClear(eye, aim, ground) && !blocked?.(eye, aim)
  })
  // The probe renders the start and end of a move (at most 3 variants a shot, 8 a cutscene).
  let tries = 3
  const seen = (v) => {
    if (!probe || budget.probes <= 0) return true
    budget.probes--
    return [0, 1].every((u) => !blankFrame(probe(poseOf(v, opts, u))))
  }
  search: for (const k of PULLS)
    for (const d of TURNS) {
      const v = { ...sh, from: sh.from + d, r: sh.r * k, r2: (sh.r2 ?? sh.r) * k }
      if (!open(v)) continue
      if (seen(v)) return v
      if (--tries <= 0) break search
    }
  const c = crane(sh)
  if (open(c) && (!probe || !blankFrame(probe(poseOf(c, opts, 0))))) return c
  return { ...c, still: true }
}
export const resolveShots = (step, opts) => {
  const budget = { probes: 8 }
  return (step?.shots?.length ? step.shots : [{}]).map((sh) => resolveShot(sh, { budget, ...opts }))
}

// ---- The player (DOM) ----------------------------------------------------------------
let live = null
// main.js's loop asks for a camera every frame (M2 hook); null when no cutscene plays.
export function cutSample() {
  if (!live) return null
  const t = (performance.now() - live.t0) / 1000
  if (t >= live.len) {
    finish(true)
    return null
  }
  const i = captionAt(live.step, t)
  if (i !== live.i) paint(i)
  const shot = shotAt(live.step, t, live.opts)
  live.el.classList.toggle('still', shot.still)
  return shot
}
export const cutsceneActive = () => !!live
function paint(i) {
  live.i = i
  const l = live.lines[i]
  const [who, line] = Array.isArray(l) ? l : ['', l]
  live.el.querySelector('b').textContent = who || live.title || ''
  live.el.querySelector('p').textContent = line || ''
  live.el.querySelector('small').textContent = i + 1 + ' / ' + live.lines.length
}
function finish(natural) {
  if (!live) return
  const { el, onEnd, unstage } = live
  live = null
  el.remove()
  try {
    unstage?.()
  } catch {}
  document.body.classList.remove('flying', 'cutscene')
  if (natural) onEnd?.()
}
// Stop without reporting (the step was passed some other way, e.g. its Skip button's m1 next).
export const stopCutscene = () => finish(false)
// lines: [[speaker name, text] | text]. skipAct: the data-act of the Skip button (the quest
// runner passes 'm1 next <quest id>', so Skip moves the story on through the normal path).
// blocked, probe: the world's camera tests (resolveShots). stage(): builds the beat's set and cast
// (cutscene-set.js) and returns its remover.
export function playCutscene(step, { lines, title = '', centre, ground, onEnd, skipAct = '', blocked = null, probe = null, stage = null }) {
  finish(false)
  const unstage = stage?.() || null
  const el = document.createElement('div')
  el.id = 'cutscene'
  el.setAttribute('role', 'dialog')
  el.setAttribute('aria-label', title || 'Cutscene')
  el.innerHTML = '<button class="skip"' + (skipAct ? ' data-act="' + skipAct + '"' : '') + '>Skip ›</button><div class="card"><h2></h2></div><footer><b></b><p></p><small></small></footer>'
  el.querySelector('.card h2').textContent = title || ''
  document.body.append(el)
  document.body.classList.add('flying', 'cutscene')
  document.body.classList.remove('unseen') // (a film does not wait for the title's picture: style.css)
  const at = step.stage?.at ? { x: step.stage.at.x, z: step.stage.at.z } : centre
  live = { el, step, lines: lines?.length ? lines : step.lines || [''], title, onEnd, unstage, opts: { centre: at, ground }, t0: performance.now(), len: cutLength({ ...step, lines: lines || step.lines }), i: -1 }
  live.step = { ...step, lines: live.lines, shots: resolveShots(step, { centre: at, ground, blocked, probe }) }
  live.t0 = performance.now() // the probes may take a few ms
  paint(0)
  const skip = el.querySelector('.skip')
  skip.addEventListener('click', () => {
    if (!skipAct) return finish(true)
    finish(false) // the button's data-act (main.js) moves the story on
  })
  // A tap anywhere else moves to the next caption (the camera jumps with it).
  el.addEventListener('pointerup', (e) => {
    if (!live || e.target.closest('.skip')) return
    const span = live.step.seconds || LINE_SECONDS
    const next = (live.i + 1) * span
    if (next >= live.len) return finish(true)
    live.t0 = performance.now() - next * 1000
    paint(live.i + 1)
  })
  return stopCutscene
}
