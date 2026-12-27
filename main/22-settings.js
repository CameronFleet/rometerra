document.addEventListener('visibilitychange', () => {
  if (document.hidden) putAway()
  else {
    last = performance.now()
    lookForOther()
  }
})
addEventListener('pagehide', putAway)
// The end of Rome inside another page's world: that page calls rome.end() before it takes the frame away, while the graphics chip still
// listens; pagehide does the same if it did not. Afterwards nothing of Rome can be used any more.
let ended = false
function end() {
  if (ended || !globalThis.verse) return
  putAway()
  ended = true
  for (const last of [music.still, audio.end, () => globalThis.__stream?.worker?.terminate(), () => putDown(view.scene), view.takeBack, () => (canvas.width = canvas.height = 1)])
    try { last() } catch (error) { console.warn(error) }
  globalThis.__stream = verse.inside = null
}
if (globalThis.rome) rome.end = end
addEventListener('pagehide', (e) => forGood(e) && end()) // (after the save)
let erasing = false
// How far and how finely the city is drawn (detail.js): this device's own, not the journey's.
const detail = (k, label) =>
  `<label class="steps"><span>${label} <output id="${k}Out">${stepNames[k][sight[k]]}</output></span><input id="${k}" type="range" min="0" max="${stepNames[k].length - 1}" step="1" value="${sight[k]}" aria-valuetext="${stepNames[k][sight[k]]}"></label>`
function settings() {
  return (
    '<div class="prefs"><label>Volume <input id="volume" type="range" min="0" max="100" value="' +
    s.volume +
    '"></label>' +
    musicPrefs(s) +
    '<label>Text size <select id="textSize">' +
    ['S', 'M', 'L']
      .map((x) => '<option ' + (x === s.size ? 'selected' : '') + '>' + x + '</option>')
      .join('') +
    '</select></label><label>Reduce motion <select id="motion">' +
    ['auto', 'on', 'off']
      .map((x) => '<option ' + (x === s.motion ? 'selected' : '') + '>' + x + '</option>')
      .join('') +
    '</select></label><label>Zoom <input type="range" id="zoom" min="3" max="144" value="' +
    view.distance +
    '"></label>' +
    detail('draw', 'Draw distance') +
    detail('quality', 'Quality') +
    (lean.small ? '<p class="leaner">Drawn a little simpler here, because the game closed while loading. Move a slider to choose for yourself.</p>' : '') +
    (desk
      ? ''
      : '<label>Joystick <select id="stickPref">' +
        ['on', 'off']
          .map((x) => '<option ' + (stickWanted() === (x === 'on') ? 'selected' : '') + '>' + x + '</option>')
          .join('') +
        '</select></label>') +
    (desk
      ? '<label>UI scale <input id="uiScale" type="range" min="90" max="150" step="5" value="' +
        (s.uiScale || 100) +
        '"><output id="uiScaleOut">' +
        ((s.uiScale || 100) === 100 ? 'Auto' : s.uiScale + '%') +
        '</output></label><label>Docked inventory <select id="dockPref">' +
        ['on', 'off']
          .map((x) => '<option ' + ((s.dock !== false) === (x === 'on') ? 'selected' : '') + '>' + x + '</option>')
          .join('') +
        '</select></label>'
      : '') +
    '</div>'
  )
}
// While a thumb is on one of these two, the page steps aside, so that he sees what it does.
document.addEventListener('pointerdown', (e) => {
  const row = e.target.closest?.('.steps')
  if (!row || e.target.type !== 'range') return
  row.classList.add('held')
  document.body.classList.add('peek')
  const back = () => {
    row.classList.remove('held')
    document.body.classList.remove('peek')
    for (const k of ['pointerup', 'pointercancel', 'touchend', 'touchcancel', 'blur']) removeEventListener(k, back)
  }
  for (const k of ['pointerup', 'pointercancel', 'touchend', 'touchcancel', 'blur']) addEventListener(k, back)
})
document.addEventListener('input', (e) => {
  const el = e.target
  if ((el.id === 'draw' || el.id === 'quality') && el.type === 'range') {
    if (lean.small) globalThis.verse?.chose?.() // (the page round it need not ask for the smaller start again)
    setSight({ [el.id]: Number(el.value) })
    $('.leaner')?.remove()
    const name = stepNames[el.id][sight[el.id]]
    $('#' + el.id + 'Out').textContent = name
    el.setAttribute('aria-valuetext', name)
    return
  }
  if (el.id === 'volume') {
    s.musicVolume ??= s.volume // (it follows the sound until he moves either)
    s.volume = Number(el.value)
    audio.mix()
  } else if (el.id === 'musicVolume') {
    s.musicVolume = Number(el.value)
    audio.mix()
  } else if (el.id === 'textSize') s.size = el.value
  else if (el.id === 'motion') s.motion = el.value
  else if (el.id === 'zoom') view.zoom(Number(el.value) - view.distance)
  else if (el.id === 'uiScale') {
    s.uiScale = Number(el.value)
    if (s.uiScale === 100) delete s.uiScale
    $('#uiScaleOut').textContent = s.uiScale ? s.uiScale + '%' : 'Auto'
    relayout()
  } else if (el.id === 'stickPref') {
    s.stick = el.value === 'on'
  } else if (el.id === 'dockPref') {
    s.dock = el.value === 'on'
    relayout()
    if (!docked()) dockBody.innerHTML = ''
  } else return
  accessibility()
  save()
})
