const film = cinema(s, audio)
const music = jukebox({ audio, s, changed: () => musicShown() })
audio.playing = () => !!music.playing
sound.tell = music.tell // the short ones: sound.tell('quest') || sound([...])
let lastCoins = money(s),
  previousXP = { ...s.xp },
  previousTitle = s.flags?.title,
  coinFrame
const stamp = document.createElement('div')
stamp.id = 'stamp'
stamp.hidden = true
stamp.role = 'status'
document.body.append(stamp)
const newLevels = new Set()
function celebrate() {
  const cash = money(s),
    label = $('#info label')
  if (cash !== lastCoins) {
    const from = lastCoins,
      start = performance.now()
    lastCoins = cash
    sound('coin')
    cancelAnimationFrame(coinFrame)
    function count(t) {
      const u = Math.min(1, Math.max(0, (t - start) / 440))
      const n = Math.round(from + (cash - from) * u)
      label.textContent = purse(n).text
      if (u < 1) coinFrame = requestAnimationFrame(count)
    }
    count(start)
  }
  if (previousTitle !== s.flags?.title) {
    previousTitle = s.flags?.title
    if (stories && ink.title()) notify('New title · ' + ink.title())
  }
  const up = promotions(previousXP, s.xp)
  previousXP = { ...s.xp }
  if (!up.length) return
  for (const name of up) newLevels.add(name)
  const xp = { ...s.xp }
  if (notices.defer(() => {
    celebrateLevel()
    showStamp(up, xp)
  }, () => { stamp.hidden = true }, 2.8, () => showStamp(up, xp))) return
  celebrateLevel()
  notices.push({ id: 'level ' + up.join(' '), secs: 2.8, show: () => showStamp(up, xp), hide: () => (stamp.hidden = true), cover: () => (stamp.hidden = true) })
}
function celebrateLevel() {
  if (!document.body.classList.contains('still')) {
    const [x, y] = view.screen(p, 0.1)
    const ring = document.createElement('i')
    ring.className = 'levelRing'
    ring.style.left = x + 'px'
    ring.style.top = y + 'px'
    document.body.append(ring)
    ring.animate(
      [
        { scale: 0.2, opacity: 0 },
        { scale: 0.7, opacity: 1, offset: 0.26 },
        { scale: 1, opacity: 0.9, offset: 0.55 },
        { scale: 1.35, opacity: 0 },
      ],
      { duration: 1050, easing: 'ease-out' },
    ).onfinish = () => ring.remove()
    for (let i = 0; i < 18; i++) {
      const petal = document.createElement('i')
      petal.className = 'petal'
      petal.style.left = x + 'px'
      petal.style.top = y + 'px'
      document.body.append(petal)
      const angle = (i * Math.PI) / 9,
        r = 64 + 3 * i
      petal.animate(
        [
          { opacity: 0 },
          { opacity: 1, offset: 0.14 },
          { opacity: 1, offset: 0.74 },
          {
            opacity: 0,
            transform:
              'translate(' +
              Math.cos(angle) * r +
              'px,' +
              (Math.sin(angle) * r * 0.36 - 7) +
              'px) rotate(' +
              i * 57 +
              'deg)',
          },
        ],
        { duration: 1350, easing: 'ease-out' },
      ).onfinish = () => petal.remove()
    }
  }
  sound('level')
}
function showStamp(up, xp = s.xp) {
  const k = up[0],
    lv = level(xp[k])
  const unlocked = Object.entries(recipes[k] || {}).find(([, r]) => r[0] === lv)
  stamp.innerHTML =
    icon(k) +
    '<div><b>' +
    up.map((x) => x + ' level ' + level(xp[x]) + '!').join(' · ') +
    '</b><small>' +
    (unlocked ? named(unlocked[0]) + ' unlocked' : 'Civic level ' + rank(s)) +
    '</small></div>'
  stamp.hidden = false
  if (!document.body.classList.contains('still'))
    stamp.querySelector('svg').animate(
      [
        { scale: 0.25, rotate: '-25deg' },
        { scale: 1.32, rotate: '8deg', offset: 0.48 },
        { scale: 1, rotate: '0deg' },
      ],
      560,
    )
}
const health = document.createElement('div')
health.id = 'health' // a round orb: the red in it falls with his health, the ring round it is his stamina (skills-view.js)
health.setAttribute('role', 'img')
document.body.append(health)
let inMelee = false
// What the button on the line over the bottom bar does here and now; '' when there is nothing to do on this spot: then the pin and the arrow
// show the way, and he walks (no "Go": Cameron, 26 Dec 2026). (__go: the play tools still press it to walk.)
const SPOT = 9
const verbs = { talk: 'Talk', gather: 'Gather', craft: 'Make', trade: 'Trade' }
function onSpot() {
  const far = globalThis.__go ? 'Go' : ''
  if (stories?.goal) return pickedWay() ? '' : stories.line?.[2] === 'Go' ? far : stories.line?.[2] || ''
  if (pickedWay()) return ''
  const by = (at) => !!at && Number.isFinite(at.x) && !leg(p, at) && distance(p, at) < SPOT
  const lesson = isTracked(s) && lessonFor(s)
  if (first.live()) return 'Start'
  if (offer && !courseGate()) return 'Track'
  if (early()) return ''
  if (lesson) return lesson[0] === 'fight' ? 'Train' : !lesson[3] ? 'Help' : by(sites[lesson[3]]) ? 'Talk' : far
  if (!isTracked(s) || courseGate()) return courseGate() ? far : ''
  if (!s.focus && !s.errand && s.track === 'watch' && s.watch.board) return 'Play'
  const quest = followedQuest(s)
  if (quest) {
    const at = questGoal(s), step = m1.step()
    return !at || step?.type === 'card' ? 'Continue' : by(at) ? (step?.type === 'talk' ? 'Talk' : step?.type === 'reach' ? '' : 'Begin') : far
  }
  const at = realGoal()
  return by(at) ? (s.errand ? verbs[at.type] || 'Hand over' : verbs[at.type] || 'Talk') : far
}
let shownSpot = null
// On the way to the next step of what he follows he doesn't tire.
const onTheWay = () => !!(stories?.goal || (isTracked(s) && questGoal(s))) && !inFight() && !courseGate()
const stride = () => (onTheWay() ? Math.max(1, sk.pace()) : sk.pace())
function meleeAction() {
  const el = $('#advance')
  inMelee = !!patrol.fighting
  $('#fieldEat').hidden = !inMelee
  el.dataset.act = 'advance'
  el.textContent = onSpot()
  el.title = offer ? 'Follow ' + offer.name : questTip(s) || direction() // M1 hook: the Go tooltip names the followed quest's step
}
function vitals() {
  if (inMelee !== !!patrol.fighting) meleeAction()
  const b = duel.active() ? s.watch.board : patrol.fighting || patrol.wounds || patrol.after
  const max = b?.max || b?.you?.max || fighter(s).max,
    hp = b?.hp ?? max
  const text = hp + ' / ' + max + ' HP'
  if (health.title !== text) {
    health.title = text
    health.setAttribute('aria-label', 'Health ' + text)
    health.innerHTML = '<i style="height:' + (100 * hp) / max + '%"></i><span>' + hp + '</span>'
  }
}
