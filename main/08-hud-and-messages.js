function hud() {
  if (s.focus === 'bath' && s.bath.step >= 4) delete s.focus
  if (!mini.mapView) sizeMap()
  duel.sync()
  offering()
  const extra = trackedExtra(s)
  const active = (extra?.[1] || destination(s)).id
  meleeAction()
  $('#info').innerHTML =
    '<span>Lucius <small>Lv. ' +
    rank(s) +
    '</small></span>' +
    xpbar(total(s) / 3) +
    (({ text, title }) => '<label title="' + title + '">' + text + '</label>')(purse(money(s))) // M1 hook: short purse for the phone header
  celebrate()
  $('#quest').innerHTML = (([name, step]) => '<strong>' + name + '</strong><span>' + step + '</span>')(doing())
  $('#quest').insertAdjacentHTML('beforeend', '<small id="range"></small>')
  m1.hud($('#quest')) // M1 hook: the followed quest's step and the Fasti strip
  headed = pickedWay()
  if (headed) $('#quest').innerHTML = walkHtml(headed)
  guide(active)
  const lesson = !headed && isTracked(s) && !parked() && lessonFor(s)
  if (lesson) {
    const hint =
      s.intro === 5 && !s.kit.owned.includes('parma')
        ? 'Equipment · equip any item'
        : s.intro === 4 && (!spare(s, 'bread') || s.meal >= healing.bread)
          ? 'Inventory · Eat a practice ration'
          : lesson[1]
    $('#quest').innerHTML =
      '<strong><em>First Day in Rome · </em>' + lessonNumber(s) + '/' + lessonCount + '</strong><span>' + clicks(hint) + '</span>'
    $('#advance').textContent = onSpot()
  }
  if (!headed && isTracked(s) && parked()) {
    const el = $('#quest'), [name, step] = first.title
    el.innerHTML = '<strong></strong><span></span>'
    el.firstChild.textContent = name
    el.lastChild.textContent = step
    $('#advance').textContent = onSpot()
  }
  if (!$('#range') && stories?.goal) $('#quest').insertAdjacentHTML('beforeend', '<small id="range"></small>') // (the opening story: how far, as in every other)
  $('#advance').hidden = !$('#advance').textContent
  $('#trail').classList.toggle('lesson', !!lesson)
  pillSync()
  // Nothing tracked, and the First Day not over: a dot on Quests, where it can be tracked again.
  const waiting = !isTracked(s) && !!lessonFor(s)
  for (const b of document.querySelectorAll('nav [data-open="Journal"], #dock [data-dock="Journal"]')) {
    b.classList.toggle('waiting', waiting)
    b.setAttribute('aria-label', waiting ? 'Quests, the First Day is not finished' : 'Quests')
  }
  streetOffer?.()
  document.body.toggleAttribute('data-story-here', !!stories?.atGoal && !stories.street)
  document.body.toggleAttribute('data-street', !!stories?.street)
  document.body.toggleAttribute('data-story-wait', !!stories?.holdNotices)
  // The baths hide the street strip, including Go on the way back out.
  const room = stories?.goal && !stories.street && !stories.presentation && (s.bath.inside || stories.atGoal && view.place)
  const mode = stories?.presentation || (room ? 'hands' : '')
  $('#storyCaption button:last-child').style.display = room ? 'block' : ''
  if (document.body.dataset.story !== mode) document.body.dataset.story = mode
  document.body.toggleAttribute('data-story-room', !!room) // (a page or a choice may open there)
  document.body.toggleAttribute('data-story-way', !!room && !stories.atGoal) // (he walks on by himself: the stick and the arrow stay)
  if (mode && mode !== 'street') {
    const [who, text, ask] = stories.line, verb = ask === 'Go' && !globalThis.__go ? ' ' : ask // (' ': the words, and no button)
    const hands = mode === 'hands' && !stories.filming && !room
    $('#storyCaption').hidden = !verb
    $('#storyCaption span').textContent = hands ? text : [who, text].filter(Boolean).join(' · ')
    const label = hands ? 'Leave' : verb, before = $('#storyCaption button').textContent
    // A film can end by itself just as Skip is pressed. That press must not leave the story.
    if (label === 'Leave' && before === 'Skip') skipUntil = performance.now() + 700
    $('#storyCaption button').textContent = label
    $('#storyCaption button').hidden = label === ' '
    $('#storyCaption button').dataset.act = hands ? 'storyLeave' : 'advance'
    $('#storyCaption b').textContent = stories.health || ''
  }
  $('#storySkip').hidden = true // (Cameron, 26 Dec 2026: a story is played, not skipped)
  document.body.toggleAttribute('data-story-line', !!stories?.goal)
  if (stories?.goal) {
    if (!headed) stories.strip($('#quest'), $('#advance'))
    const step = (stories.street && stories.line?.slice(0, 2).join('/')) || toldStep
    if (toldStep !== step) (toldStep = step), pill.step() // (a new step shows itself, as guide() has it for the other quests)
    $('#advance').hidden = !($('#advance').textContent = onSpot())
    $('#questNow').textContent = 'Map'
    $('#questNow').setAttribute('aria-label', 'Show it on the map')
  }
  $('#trail').classList.toggle('street', !!stories?.goal && !!stories.street && !headed)
  $('#trail').classList.toggle('here', !!stories?.goal && !!stories.street && stories.atGoal && !headed)
  const ids = stories?.goal || offer || !isTracked(s) ? [] : !s.focus && !s.errand && s.step === 6 && s.track === 'main' ? ['flavia', 'rufus'] : [active]
  $('#labels').innerHTML = ids
    .map(
      (id) => '<button data-go="' + id + '">' + (id === 'board' ? 'Notices' : sites[id].name) + '</button>',
    )
    .join('')
  syncDock()
}
function log(msg) {
  const el = $('#log')
  const row = document.createElement('div')
  row.textContent = msg
  el.append(row)
  while (el.children.length > 2) el.firstChild.remove()
}
let handsFull = () => false, waiting = [] // a new quest is told when his hands are free (lend.js)
function notify(msg, duration = 2900) {
  if (stories?.holdNotices) {
    const el = $('#notice')
    notices.defer(() => { showNotice(el, msg, duration); log(msg) }, () => { el.style.opacity = 0 }, duration / 1000)
    return
  }
  if (/^New quest/.test(msg) && handsFull()) return void waiting.push([msg, duration])
  const el = $('#notice')
  // The long one (a quest's rewards) takes its turn at the top; a small one waits for it to finish.
  // The long one stays for as long as its words take to read; after 5.2 seconds it goes when he walks on.
  const { x, z } = p
  if (duration === 5200 || notices.current === 'account')
    notices.push({ id: duration === 5200 ? 'account' : 'after', secs: duration === 5200 ? readSecs(msg) : 0.01, away: () => Math.hypot(p.x - x, p.z - z) > 3, show: () => showNotice(el, msg, duration), hide: () => duration === 5200 && (el.style.opacity = 0) })
  else showNotice(el, msg, duration)
  log(msg)
}
function showNotice(el, msg, duration) {
  clearTimeout(noticeTimer)
  el.classList.toggle('account', duration === 5200)
  el.textContent = clicks(String(msg))
  el.style.opacity = 1
  if (duration !== 5200) noticeTimer = setTimeout(() => (el.style.opacity = 0), duration)
}
// errand: the name of an errand that is over once this has been paid for (done-view.js).
function change(fn, errand) {
  const before = rank(s),
    gold = s.gold,
    xp = { ...s.xp }
  const result = fn()
  if (!result) return false
  const up = Object.keys(xp).find((k) => level(xp[k]) < level(s.xp[k]))
  // The stamp already announces skill levels. Keep the item or payment visible too.
  if (errand && s.gold > gold) errandDone(notices, errand, { gold, xp }, s)
  else notify(!up && rank(s) > before ? result + ' · Lucius reached level ' + rank(s) : result)
  if (!up) sound([523, 659], 0.29)
  save()
  hud()
  return true
}
const btn = (text, action, primary = false, enabled = true) =>
  '<button class="action ' +
  (primary ? 'primary' : '') +
  '" data-act="' +
  action +
  '" ' +
  (enabled ? '' : 'disabled') +
  '>' +
  text +
  '</button>'
// The laptop has a mouse: "Tap" reads "Click" there.
const clicks = (text) => (desk ? text.replace(/\bTap\b/g, 'Click').replace(/\btap\b/g, 'click') : text)
// item: what the row is about, for the panel beside it (item-tip.js).
const row = (image, title, desc, action = '', item = '') =>
  '<div class="row"' + (item && ' data-item="' + item + '"') + '>' +
  (image ? icon(image) : '') +
  '<div><b>' +
  title +
  '</b><small>' +
  desc +
  '</small></div>' +
  action +
  '</div>'
const actions = (html) => '<div class="actions">' + html + '</div>'
const go = (id) => btn(sites[id].name, 'go ' + id)
const goItem = source
const needs = (cost) =>
  Object.entries(cost)
    .map(
      ([k, n]) =>
        '<button class="action" data-go="' +
        goItem(k) +
        '">' +
        items[k][0] +
        ' ' +
        (s.bag[k] || 0) +
        '/' +
        n +
        ' ↗</button>',
    )
    .join('')
