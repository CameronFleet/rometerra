// M2 (W7): short in-engine camera cutscenes for story beats (Cameron's playtest direction:
// "more cutscenes"). A quest step of type 'cutscene' plays here: the street camera is swapped
// for a slow camera move round the beat's place (the flyover renderer, view.sweep), with the
// step's lines as captions under letterbox bars. Phone first: a tap moves to the next line,
// Skip ends it at once, and it never waits on timing. docs/QUESTS.md "Cutscenes".
//
// Step: { id, type: 'cutscene', at?, title?, lines: [[speaker, text] | text], shots?: [shot],
//         seconds?: per line (LINE_SECONDS) }
// shot: { x?, z? (default: the step's place), r: 16, h: 7, from: angle (rad), turn: 0.6,
//         r2?, h2? (dolly and crane to), aimY: 1.6, aim?: { x, z } }
// Several shots share the length equally (a cut between them).
//
// Pure part (Node-tested): cutLength, shotAt, captionAt. The player (playCutscene, cutSample,
// stopCutscene) touches the DOM only when called.
export const LINE_SECONDS = 3.6
export const DEFAULT_SHOT = { r: 16, h: 7, from: 0.6, turn: 0.55, aimY: 1.6 }
const ease = (u) => u * u * (3 - 2 * u)
const lerp = (a, b, u) => a + (b - a) * u
export const lineCount = (step) => Math.max(1, (step?.lines || []).length)
export const cutLength = (step) => lineCount(step) * (step?.seconds || LINE_SECONDS)
export const captionAt = (step, t) => Math.min(lineCount(step) - 1, Math.max(0, Math.floor(t / (step?.seconds || LINE_SECONDS))))
// The camera at time t (seconds): { eye: [x, y, z], aim: [x, y, z] }. centre: the step's place;
// ground(x, z): terrain height (geography.js elevation in the game, 0 in tests).
export function shotAt(step, t, { centre = { x: 0, z: 0 }, ground = () => 0 } = {}) {
  const shots = step?.shots?.length ? step.shots : [{}]
  const len = cutLength(step)
  const k = Math.min(shots.length - 1, Math.floor((Math.max(0, t) / len) * shots.length))
  const sh = { ...DEFAULT_SHOT, ...shots[k] }
  const span = len / shots.length
  const u = ease(Math.min(1, Math.max(0, (t - k * span) / span)))
  const x = sh.x ?? centre.x,
    z = sh.z ?? centre.z
  const a = sh.from + sh.turn * u
  const r = lerp(sh.r, sh.r2 ?? sh.r, u),
    h = lerp(sh.h, sh.h2 ?? sh.h, u)
  const ex = x + Math.sin(a) * r,
    ez = z + Math.cos(a) * r
  const ax = sh.aim?.x ?? x,
    az = sh.aim?.z ?? z
  const eyeY = Math.max(ground(ex, ez) + 1.2, ground(x, z) + h)
  return { eye: [ex, eyeY, ez], aim: [ax, ground(ax, az) + sh.aimY, az], shot: k }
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
  return shotAt(live.step, t, live.opts)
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
  const { el, onEnd } = live
  live = null
  el.remove()
  document.body.classList.remove('flying', 'cutscene')
  if (natural) onEnd?.()
}
// Stop without reporting (the step was passed some other way, e.g. its Skip button's m1 next).
export const stopCutscene = () => finish(false)
// lines: [[speaker name, text] | text]. skipAct: the data-act of the Skip button (the quest
// runner passes 'm1 next <quest id>', so Skip moves the story on through the normal path).
export function playCutscene(step, { lines, title = '', centre, ground, onEnd, skipAct = '' }) {
  finish(false)
  const el = document.createElement('div')
  el.id = 'cutscene'
  el.setAttribute('role', 'dialog')
  el.setAttribute('aria-label', title || 'Cutscene')
  el.innerHTML = '<button class="skip"' + (skipAct ? ' data-act="' + skipAct + '"' : '') + '>Skip ›</button><footer><b></b><p></p><small></small></footer>'
  document.body.append(el)
  document.body.classList.add('flying', 'cutscene')
  live = { el, step, lines: lines?.length ? lines : step.lines || [''], title, onEnd, opts: { centre, ground }, t0: performance.now(), len: cutLength({ ...step, lines: lines || step.lines }), i: -1 }
  live.step = { ...step, lines: live.lines }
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
