// Round 13: optional virtual joystick for touch screens. A subtle fixed ring
// in the lower-left thumb zone, above the quest card; drag the knob for an
// analog, camera-relative walk, push to the rim to run. Settings → Joystick.
const touchScreen = navigator.maxTouchPoints > 0 || matchMedia('(pointer: coarse)').matches
const stickWanted = () => !desk && (s.stick ?? touchScreen)
const pad = { el: document.createElement('div'), id: null, reading: null, cx: 0, cy: 0, radius: 44 }
pad.el.id = 'stick'
pad.el.hidden = true
pad.el.setAttribute('aria-label', 'Walking joystick')
pad.el.innerHTML = '<i></i>'
document.body.append(pad.el)
function stickMove(e) {
  const dx = e.clientX - pad.cx,
    dy = e.clientY - pad.cy,
    r = Math.hypot(dx, dy),
    k = r > pad.radius ? pad.radius / r : 1
  pad.reading = stickReading(dx, dy, pad.radius)
  pad.el.firstChild.style.translate = dx * k + 'px ' + dy * k + 'px'
  pad.el.classList.toggle('run', !!pad.reading?.running)
}
function stickEnd(e) {
  if (e && e.pointerId !== pad.id) return
  pad.id = pad.reading = null
  pad.el.classList.remove('live', 'run')
  pad.el.firstChild.style.translate = ''
}
pad.el.addEventListener('pointerdown', (e) => {
  e.preventDefault()
  e.stopPropagation()
  if (pad.id !== null) return
  try {
    pad.el.setPointerCapture(e.pointerId)
  } catch {}
  const r = pad.el.getBoundingClientRect()
  pad.cx = r.left + r.width / 2
  pad.cy = r.top + r.height / 2
  pad.id = e.pointerId
  pad.el.classList.add('live')
  if (page && veil.classList.contains('context')) close()
  stickMove(e)
})
pad.el.addEventListener('pointermove', (e) => {
  if (e.pointerId === pad.id) {
    e.preventDefault()
    stickMove(e)
  }
})
for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) pad.el.addEventListener(type, stickEnd)
pad.el.addEventListener('contextmenu', (e) => e.preventDefault())
let stickFrame = 0
function stickSync() {
  const show =
    playing && stickWanted() && !blocking() && !duel.active() && !document.body.classList.contains('flying')
  if (pad.el.hidden === show) {
    pad.el.hidden = !show
    if (!show) stickEnd({ pointerId: pad.id })
  }
  // Sit just above the quest's line (or the tab bar), clear of the HUD. The open card stands beside it: it never moves the ring.
  // (A film or a scene has put the bars away: they say nothing now, and the ring waits for the first picture that has them.)
  if (show && document.body.dataset.story && !$('nav').getBoundingClientRect().height) stickFrame = 0
  else if (show && stickFrame++ % 20 === 0) {
    const line = $('#trail')
    // (In a fight the line is away for a while only: the ring keeps its place under his thumb.)
    if (!line.hidden && line.dataset.state !== 'open') pad.line = line.offsetHeight
    // (In a room the line isn't drawn: the ring stays where it was.)
    const under = line.getBoundingClientRect()
    if (!pad.fight && (line.hidden || under.height)) pad.top = line.hidden ? Infinity : under.bottom - (pad.line || 0)
    const tops = ['nav', '#fieldEat', '#cacus']
      .map((q) => $(q))
      .filter((el) => el && !el.hidden)
      .map((el) => el.getBoundingClientRect())
      .filter((r) => r.height && r.left < 134 && r.top > innerHeight / 2) // (134: the ring's right edge and a gap)
      .map((r) => r.top)
    const top = Math.min(innerHeight - 20, innerWidth < 636 ? pad.top ?? Infinity : Infinity, ...tops)
    const bottom = innerHeight - top + 14 + 'px'
    if (pad.el.style.bottom !== bottom) pad.el.style.bottom = bottom
  }
}
let framing = '',
  noticeAt = 0
function frame() {
  const open = docked() && !dock.classList.contains('folded') && playing && !document.body.classList.contains('flying')
  const px = open ? Math.round((innerWidth - dockLeft()) / 2) : 0
  const key = px + ' ' + innerWidth + ' ' + innerHeight
  if (key !== framing) {
    framing = key
    hideTip() // (the panel folded, or a film began)
    view.shift(px)
  }
}
function look(dt) {
  const { turn, tilt } = lookAxes(held)
  if ((turn || tilt) && !blocking()) view.orbit(turn * dt * 330, tilt * dt * 170)
}
const callout = document.createElement('div')
callout.id = 'callout'
document.body.append(callout)
let speaker = null,
  nextCall = 2700
function vendors(t) {
  if (t >= nextCall) {
    nextCall = t + 10000
    const choices = view.calls.filter((q) => {
      const [x, y, z] = view.screen(q, 3.18)
      return (
        distance(p, q) < 22 &&
        z > 0 &&
        z < 1 &&
        x > 36 &&
        x < innerWidth - 36 &&
        y > 177 &&
        y < innerHeight * 0.46
      )
    })
    speaker = choices[Math.floor(t / 10000) % choices.length]
    if (speaker) callout.textContent = '“' + speaker.text + '”'
  }
  const visible =
    $('#encounter').hidden &&
    speaker &&
    t < nextCall - 7300 &&
    !page &&
    !s.bath.inside &&
    !duel.active() &&
    !patrol.target &&
    !nearby
  callout.hidden = !visible
  if (!visible) return
  const [x, y, z] = view.screen(speaker, 3.18)
  if (z <= 0 || z >= 1 || x < 0 || x > innerWidth || y < 150 || y > innerHeight * 0.49) callout.hidden = true
  callout.style.left = Math.min(innerWidth - 84, Math.max(84, x)) + 'px'
  callout.style.top = y + 'px'
}
