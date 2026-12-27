let grip
const handle = $('#resize')
handle.onpointerdown = (e) => {
  handle.setPointerCapture(e.pointerId)
  grip = { x: e.clientX, y: e.clientY, w: $('#radar').offsetWidth / ui }
}
handle.onpointermove = (e) => {
  if (!grip || !resizeGesture(e.clientX, e.clientY, grip)) return
  const dx = (grip.x - e.clientX) / ui,
    dy = (e.clientY - grip.y) / 0.65 / ui
  s.radar = sizeMap(grip.w + (Math.abs(dx) > Math.abs(dy) ? dx : dy))
}
handle.onlostpointercapture = () => {
  grip = null
  save()
}
function relayout() {
  const was = docked()
  layout()
  sizeMap()
  if (docked() && (!was || !dockBody.innerHTML)) syncDock(true)
}
window.addEventListener('resize', relayout)
deskMedia.addEventListener?.('change', relayout)
// Minimap scale, separate from the corner resize: pinch and wheel set
// a remembered target, and the loop eases the drawn scale towards it.
let miniZoom = clampZoom(s.mapZoom ?? 1),
  zoomSaved
mini.zoom = miniZoom
function zoomMap(f) {
  const z = clampZoom((s.mapZoom ?? 1) * f)
  if (z === (s.mapZoom ?? 1)) return
  s.mapZoom = z
  clearTimeout(zoomSaved)
  zoomSaved = setTimeout(save, 400)
}
const radarTouches = new Map()
let radarGap = 0,
  radarPinched = 0,
  pinching = false
$('#radar').addEventListener('pointerdown', (e) => {
  radarTouches.set(e.pointerId, [e.clientX, e.clientY])
  if (radarTouches.size > 1) pinching = true
  radarGap = 0
})
$('#radar').addEventListener('pointermove', (e) => {
  if (!radarTouches.has(e.pointerId)) return
  radarTouches.set(e.pointerId, [e.clientX, e.clientY])
  if (radarTouches.size < 2) return
  const [a, b] = [...radarTouches.values()],
    gap = Math.hypot(a[0] - b[0], a[1] - b[1])
  if (radarGap > 8 && gap > 8) zoomMap(gap / radarGap)
  radarGap = gap
})
for (const type of ['pointerup', 'pointercancel', 'pointerleave'])
  $('#radar').addEventListener(type, (e) => {
    radarTouches.delete(e.pointerId)
    radarGap = 0
    // A pinch stays a pinch until the last finger lifts, however long it rests.
    if (pinching && !radarTouches.size) {
      pinching = false
      radarPinched = performance.now()
    }
  })
$('#radar').addEventListener(
  'wheel',
  (e) => {
    e.preventDefault()
    e.stopPropagation()
    const dy = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY
    zoomMap(Math.exp(-Math.max(-120, Math.min(120, dy)) * (e.ctrlKey ? 0.012 : 0.0028)))
  },
  { passive: false },
)
$('#radar').onclick = (e) => {
  if (!mini.mapView || grip) return
  // The lifting finger of a pinch shouldn't count as a tap to walk.
  if (pinching || performance.now() - radarPinched < 450) return
  const n = mapTarget(mini, e)
  const ripple = document.createElement('i')
  ripple.id = 'radarTouch'
  Object.assign(ripple.style, { left: e.clientX + 'px', top: e.clientY + 'px' })
  document.body.append(ripple)
  ripple.animate(
    [
      { opacity: 1, scale: document.body.classList.contains('still') ? 1 : 0.6 },
      { opacity: 1, offset: 0.45 },
      { opacity: 0, scale: 1 },
    ],
    1150,
  ).onfinish = () => ripple.remove()
  feedback(e.clientX, e.clientY)
  if (n.objective) return followObjective()
  if (n.tale != null) {
    act('walk story' + n.tale)
    return
  }
  if (n.type === 'shop') return travel(n)
  travel(n.id ? sites[n.id] || n : { x: n.x, z: n.z })
  if (path.length && s.intro === 1) {
    pending = { arrival: () => teach('map') }
    planned = null
  }
}
const bearingButton = $('#bearing')
bearingButton.setAttribute('role', 'button')
bearingButton.setAttribute('aria-label', 'Show it on the map')
bearingButton.onclick = () => stories?.street && stories.atGoal ? stories.advance() : showGoal()
// The place the arrow points to, on the big map.
function showGoal() {
  const at = pickedWay() || currentGoal()
  if (at) mapAct('questpin', at)
}
function followObjective() {
  if (!onSpot()) return showGoal()
  if (stories?.advance()) return
  if (lessonFor(s)) return guideLesson()
  const goal = realGoal()
  if (courseGate() || goal.inspect || s.focus || s.errand) return travel(goal) // M2-W10 hook: a course's gate
  act('advance')
}
const flag = document.createElement('div')
flag.id = 'walkFlag'
flag.hidden = true
document.body.append(flag)
function markWalk() {
  const end = path.at(-1)
  flag.hidden = !end || duel.active() || !!page
  if (flag.hidden) return
  const [x, y, z] = view.screen(end, 0.3)
  const behind = z < 0 || z > 1
  // (The arrow points to a place picked on the map: off the screen, the flag would only stand on top of it.)
  if (pickedWay() && (behind || x < 19 || x > innerWidth - 20 || y < 185 || y > innerHeight - 245)) return void (flag.hidden = true)
  flag.style.left = Math.max(19, Math.min(innerWidth - 20, behind ? innerWidth - x : x)) + 'px'
  flag.style.top = Math.max(185, Math.min(innerHeight - 245, behind ? innerHeight - 245 : y)) + 'px'
}
const pulse = document.createElement('div')
pulse.id = 'pulse'
document.body.append(pulse)
function feedback(x, y) {
  sound('tap')
  if (navigator.vibrate) navigator.vibrate(9)
  if (!document.body.classList.contains('still')) {
    pulse.style.left = x + 'px'
    pulse.style.top = y + 'px'
    pulse.animate(
      [
        { scale: 0.4, opacity: 0.95 },
        { scale: 1.35, opacity: 0 },
      ],
      { duration: 330, easing: 'ease-out' },
    )
  }
}
