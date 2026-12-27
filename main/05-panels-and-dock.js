const menus = ['Inventory', 'Skills', 'Journal', 'Map', 'Settings']
const keys = 'ISJMO'
const quick = (name, label, action, menu = false) =>
  '<button data-' +
  (menu ? 'open' : 'act') +
  '="' +
  action +
  '" aria-label="' +
  action +
  '" data-tip="' +
  label +
  (hints[action] ? ' (' + hints[action] + ')' : '') +
  '">' +
  die(name) +
  '<span>' +
  label +
  '</span></button>'
$('nav').innerHTML =
  quick('bag', 'Inventory', 'Inventory', true) +
  quick('equip', 'Equipment', 'Equipment', true) +
  quick('skills', 'Skills', 'Skills', true) +
  quick('quests', 'Quests', 'Journal', true) +
  quick('music', 'Music', 'Music', true) +
  quick('cog', 'Settings', 'Settings', true)
document.body.insertAdjacentHTML(
  'beforeend',
  '<div id="piles"></div><div id="bearing"><span></span></div><div id="dispatch" hidden></div>',
)
document.body.insertAdjacentHTML(
  'beforeend',
  '<button id="expand" aria-label="Open city map" data-open="Map"><span>⤢</span></button><button id="resize" aria-label="Resize minimap"></button>',
)
// Desktop side panel: Inventory, Equipment, Skills and Quests stay open beside
// the street (RuneScape style). The same pages render here instead of the veil.
const dock = document.createElement('aside')
dock.id = 'dock'
dock.innerHTML =
  '<div class="tabs" role="tablist">' +
  [
    ['bag', 'Inventory', 'Inventory'],
    ['equip', 'Equipment', 'Equipment'],
    ['skills', 'Skills', 'Skills'],
    ['quests', 'Quests', 'Journal'],
    ['music', 'Music', 'Music'],
  ]
    .map(
      ([glyph, label, name]) =>
        '<button role="tab" data-dock="' +
        name +
        '" aria-label="' +
        label +
        '" data-tip="' +
        label +
        ' (' +
        hints[name] +
        ')">' +
        die(glyph) +
        '</button>',
    )
    .join('') +
  // (Settings opens over the street, as from the bottom bar, which the panel stands in for.)
  '<button data-open="Settings" aria-label="Settings" data-tip="Settings (' + hints.Settings + ')">' + die('cog') + '</button>' +
  '<button class="fold" data-dock="fold" aria-label="Fold panel" data-tip="Fold panel"><span>▾</span></button></div><section class="body"></section>'
document.body.append(dock)
const dockBody = dock.querySelector('section')
let dockPage = s.dockTab || 'Inventory',
  dockSig = ''
// What each tab shows, so a refresh only happens when its own content changed
// (and the Equipment turntable keeps its spin otherwise).
const dockState = () =>
  JSON.stringify(
    {
      Inventory: () => [s.bag, s.kit, s.gear, s.gold, s.asses, s.meal, s.laurel, s.pin, s.intro, s.bank, !!undoDrop, (stories?.items || []).map((q) => q.key)],
      Equipment: () => [s.kit, s.gear, s.xp.Brawling, s.bag.glandes, s.meal, s.intro],
      Skills: () => [s.xp, s.intro],
      Journal: () => [
        s.step, s.track, s.errand, s.focus, s.untracked, s.contract, offer?.id, s.calendar, s.parked, s.orders, s.helped, s.posts, s.survey, s.heard,
        s.tales, s.watch, s.side, s.bath.step, s.intro, s.bag, s.choice, s.quests, s.papers,
      ],
      Music: () => [music.picked, music.playing, music.trouble, !!music.list, s.music, s.sound],
    }[dockPage](),
  )
let dockAuto = false
let hideTip = () => {} // (the panel beside an item: gone whenever what it belongs to is drawn anew or closed)
function dockShow(name, title, html, cls) {
  hideTip()
  const y = dockPage === name ? dockBody.scrollTop : 0
  dockPage = name
  if (name !== 'Music') s.dockTab = name // (a page from before the Music tab could not open it)
  dockBody.className = 'body ' + cls
  dockBody.dataset.page = name
  dockBody.innerHTML = '<h1>' + title + '</h1>' + html
  dockBody.scrollTop = y
  for (const tab of dock.querySelectorAll('[role=tab]'))
    tab.setAttribute('aria-selected', String(tab.dataset.dock === name))
  // Item and slot pop-ups opened from the panel close once it shows the result
  // (not when the panel merely refreshes in the background).
  if (!dockAuto && ['itemMenu', 'detail', 'slot', 'skill', ...dockTabs].includes(page)) {
    const undo = undoDrop
    close()
    undoDrop = undo
  }
  dockSig = name + dockState()
}
function syncDock(force = false) {
  if (!docked() || !playing || document.body.classList.contains('opening')) return
  // A folded panel repaints when it is opened again.
  if (dock.classList.contains('folded')) return (dockSig = '')
  if (!force && dockSig === dockPage + dockState()) return
  dockAuto = true
  try {
    menu(dockPage, true)
  } finally {
    dockAuto = false
  }
}
// What the music goes by (music-place.js). The place is asked for twice a second.
let musicAt = { t: -1e9, where: [] }
function musicNow(t) {
  const bout = sand.loud(), fight = !bout && !!patrol.fighting,
    racing = race.active(),
    phase = boss.phase()
  if (t - musicAt.t > 500 || bout !== musicAt.bout || fight !== musicAt.fight || racing !== musicAt.racing || !phase !== !musicAt.phase)
    musicAt = { t, bout, fight, racing, phase, where: placeWords({ ...storyWords(s), near: nearWord(p), spar: sand.spar(), drill: legion.active(), bout, fight, race: racing, cacus: phase > 0, bath: s.bath.inside, region: !!view.region, quarter: district(p.x, p.z), inside: view.place, small: !!shopAt(p), game: document.querySelector('#veil:not([hidden]) .mgStage')?.dataset.game, light: view.lightLook }) }
  return { where: musicAt.where, talk: panel.classList.contains('speech') && !!page, hush: document.body.classList.contains('flying'), heat: audio.heat || 0, phase }
}
function musicShown() {
  if (page === 'Music' && !panel.querySelector('#musicVolume:active')) menu('Music', true)
  else if (docked() && dockPage === 'Music') syncDock()
}
function dockTab(name, show = false) {
  hideTip()
  if (name === 'fold') {
    dock.classList.toggle('folded')
    return sound('tap')
  }
  if (!show && dockPage === name && !dock.classList.contains('folded') && dockBody.innerHTML) {
    // Clicking the open tab folds the panel to its tab strip.
    dock.classList.add('folded')
    return
  }
  dock.classList.remove('folded')
  menu(name)
  sound([392], 0.16)
}
for (const [sel, text] of [
  ['#expand', 'City map (M)'],
  ['#profile', 'Skills (K)'],
  ['#fieldEat', 'Eat (1)'],
])
  $(sel).dataset.tip = text
function sizeMap(n = s.radar) {
  const logical = radarWidth(n, innerWidth / ui, innerHeight / ui),
    width = Math.round(logical * ui)
  document.body.classList.toggle('bigMap', innerWidth - width < 200)
  document.body.style.setProperty('--mapW', width + 'px')
  document.body.style.setProperty('--mapH', Math.round(width * 0.65) + 'px')
  mini.width = Math.max(480, Math.round(width * 2))
  mini.height = Math.round(mini.width * 0.65)
  if (playing) draw(mini, p, PLAN ? view.faces : view.yaw, pickedWay() || currentGoal(), path, false, s, view.people)
  return logical
}
