function lesson(bit, text) {
  if (!playing || s.tips & bit || s.watch.board || s.bath.inside) return
  s.tips |= bit
  save()
  notify(text, 4400)
}
hud()
document.body.classList.add('opening')
welcome.innerHTML =
  '<div class="mast"><img src="seal.png" alt=""><h1>Rometerra</h1><small>ROME OF LEGEND &nbsp; · &nbsp; 49 BC</small></div><div class="arrival">' +
  (returning
    ? '<small>LUCIUS &nbsp; · &nbsp; LEVEL ' +
      rank(s) +
      ' &nbsp; · &nbsp; ' +
      Math.floor(s.played / 60) +
      'm ' +
      (s.played % 60) +
      's</small><h2>' +
      (first.title?.[0] ?? (lessonFor(s) ? 'First Day in Rome' : doing()[0])) +
      '</h2><p>' +
      (first.title?.[1] ?? ((lessonFor(s) && clicks(lessonFor(s)[1])) || (s.bath.inside && bathStep(s) != null && !questResume(s) ? 'Continue in the baths' : doing()[1]))) +
      '</p>' +
      ink.news() // M1 hook: a veteran's "New story · Ink and Wax"
    : '<h2>' + sliceText.prologue.title + '</h2><p>' + sliceText.wiring.prologue.welcome + '</p>') + // M1 hook
  '<button class="primary" id="begin">' +
  (returning ? 'Continue' : 'Begin') +
  '</button>' +
  (returning
    ? '<div class="more"><button data-act="backup">Backup to file</button><button data-act="new">New game</button></div>'
    : '<button id="seasoned">Skip tutorial</button>') +
  '</div>'
mp.welcome(welcome)
if (!returning)
  $('#seasoned').onclick = () => {
    if (first.due()) return (begins = 'skip'), $('#begin').click()
    delete s.intro
    returning = true
    ink.skipped() // M1 hook: the prologue waits for Go
    hud()
    $('#begin').click()
    announce(true)
  }
// The opening story takes the place of the old card and lessons. If it can't begin, the old ones do.
function beginOpening() {
  const skip = begins === 'skip', token = () => s.receipts?.stories?.slots?.post?.token
  const ok = stories?.start('post', true) && (!skip || stories.skipStory('post', token()))
  begins = ''
  if (ok) return
  if (skip) {
    delete s.intro
    ink.skipped()
    announce(true)
  } else if (!first.live() && !ink.opening()) film.play(0)
}
$('#begin').onclick = () => {
  // It was played in another tab while the title stood here: load that first, then begin.
  if (tab.pending !== null && !tab.changed(JSON.stringify(saveFile(s)))) return askFirst()
  if (tab.moved()) return goes(visit) < 3 ? goOnHere() : stepAside()
  setTimeout(() => arrived(visit), 3500) // (once nothing can come in late any more)
  playing = true
  begun(visit)
  tab.claim()
  welcome.remove()
  document.body.classList.remove('opening')
  syncDock(true)
  navigator.storage?.persist?.().catch(() => {})
  save()
  if (first.due()) begins ||= 'play'
  else if (!returning && !ink.opening()) film.play(0) // M1 hook: a new journey opens on the First Day's card
  reportUnavailable(notify)
  if (storySpecs.length) import('./stories/runtime.js').then(async ({ load }) => {
    stories = await load({
      s, p, view, hud, save, stop, sound, notify, travel, display, close, btn, actions, mapExtras, inFight,
      crossing: () => crossing,
      picked,
      // A story played in the street: the city's own speech panel and its own way of doing a job of work.
      speech(rows, { name, roles = {}, title, buttons, done }) {
        display('quest', name, '')
        view.frameTalk('story', p, name, [...new Set(rows.map((r) => r[0]))])
        speak(panel, rows.map((r) => r[1]), name, title, buttons.map(([label, key], i) => btn(label, key === 'close' ? 'storyChoice close' : 'storyChoice ' + key, i === 0)).join(''), '', -1, rows.map((r) => (roles[r[0]] ? r[0] + ' · ' + roles[r[0]] : r[0])))
        stories.asks(done)
      },
      work({ x, z, label, seconds, done, talk }) {
        close()
        stop()
        if (talk) view.holdTalk(seconds + 0.5) // (they go on talking when he has done)
        work = { x, z, time: 0, duration: seconds, done }
        const el = $('#progress')
        el.innerHTML = label + bar(0, 1)
        el.style.display = 'block'
        $('#notice').style.opacity = 0
        sound([330, 247])
      },
      // A cut between two scenes: a card, then he stands a few steps short of the next one.
      async cut(dest, name, line) {
        const steps = journey(p, dest, view.yaw)
        if (!steps?.length || crossing || about.riding) return false
        // (A straight leg can be long: the spot lies on it, at most seven steps from its end.)
        const b = steps.at(-1), a = steps.at(-2) || p, d = Math.hypot(a.x - b.x, a.z - b.z), k = Math.min(1, 7 / (d || 1))
        return cross(regionOf(p)?.id || 'rome', { x: b.x + (a.x - b.x) * k, z: b.z + (a.z - b.z) * k }, { name, line, hold: 700, quiet: true, furnished: true })
      },
      // The thing out of his bag that he is about to use.
      inHand(q) {
        inHand.hidden = !q
        if (q) inHand.innerHTML = icon(q.icon) + '<span><b>' + q.name + '</b>Tap what you want to use it on</span><i>×</i>'
      },
      // The page of the finished quest, as every quest of the city has it. All of it is paid by now.
      finale(spec, paid, words = '') {
        // (A piece of kit without a picture of its own shows the kind it is: a shield, a cloak.)
        const rows = rewardRows(paid, s, { item: (k) => items[k]?.[0], kit: (k) => equipment[k]?.name, paper: (k) => paperBook[k]?.name || ' ', vow: (k) => vowBook[k]?.name || ' ' }).map((r) => equipment[r.icon] && icon(r.icon).includes('undefined') ? { ...r, icon: equipment[r.icon].slot } : r)
        close()
        stop()
        sound.tell?.('quest', 'answer') || sound([392, 523, 659])
        showDone($('#questCard'), { id: 'st-' + spec.id, name: spec.name, rows, words, button: 'Continue' }, () => hud())
      },
      exitOpening: () => announce(true),
      source() {
        if (!storage || tab.stopped || leaving || tab.other(asSaved)) return null
        const raw = tab.stored()
        return raw && { get store() { return localStorage }, key: saveKey, raw }
      },
    }, storySwitches, first.specs())
    if (begins) beginOpening()
    else if (parked()) stories.start('post', true) // (he left it before he closed the game: Continue goes on with it)
    hud()
  }).catch((error) => {
    console.warn(error)
    storiesFailed = !stories
    hud()
    if (begins) beginOpening()
  })
  mp.start()
  if (trial.fell) notify(`The highest quality was too much for this ${sight.small && Math.min(innerWidth, innerHeight) < 600 ? 'phone' : 'device'}, so it’s back to Standard.`, 7000)
  if (stranded) outOfReach()
}
setInterval(() => {
  if (playing && !document.hidden && !erasing) {
    trial.second()
    lean.second()
    s.played++
    expire(s)
    if (dockPage === 'Journal') syncDock()
    if (s.played % 15 === 0) save()
  }
}, 1000)
log(s.step ? 'Welcome back, Lucius.' : 'Welcome to Rome, Lucius.')
log('Click to move or interact. Drag to orbit.')
// M3: a save made in Ostia opens in Ostia (or at the city quay if its art cannot be fetched).
if (regionOf(p)) cross(regionOf(p).id, { x: p.x, z: p.z })
if (stats) stats.panel({ view, p })
// Set the camera and hit regions before accepting the first pointer event.
loop(performance.now())
canvas.style.visibility = ''
if (goes(visit)) $('#begin').click() // (he chose to go on here, one-tab.js)
