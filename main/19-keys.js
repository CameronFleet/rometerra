// Keyboard: WASD walks, arrows turn and tilt the camera, letters open panels.
let steering = false,
  steerSpeed = 0
const steerAim = []
const blocking = () => !!page && (!veil.classList.contains('context') || panel.classList.contains('speech'))
function keysHelp() {
  display(
    'keys',
    'Keys',
    '<div class="keyhelp">' +
      keyRows.map(([what, key]) => '<div><span>' + what + '</span><kbd>' + key + '</kbd></div>').join('') +
      '</div><small>Click to walk and drag to orbit as before. Right-drag also orbits.</small>',
    'keys',
  )
}
function interact() {
  // (Whoever the story wants comes first, from as far off as E finds anybody; else the nearest, traders too: at a keyboard it is the way to them.)
  if (!page && (stories?.street ? stories.atGoal || (!inFight() && wantsE(p, stories.goal)) : !stories?.presentation && wantsE(p, stories?.goal))) return stories.advance()
  if (s.bath.inside && bathStep(s) != null) return notify('Click a niche beside you to search it')
  if (nearby?.open) return act('spot ' + nearby.id) // M3
  const near = (list, r) =>
    list.filter((q) => distance(p, q) < r).sort((a, b) => distance(p, a) - distance(p, b))[0]
  // People first, then dropped goods, then stalls and workplaces.
  const person = near(
    nodes.filter((q) => q.id && sites[q.id] && ['talk', 'voice', 'trade'].includes(q.type) && onDuty(s, q.id)), // M1 hook (W7 fix): E/Space skip off-duty mood extras (the hidden 'knot' by Flavia)
    9,
  )
  if (person) return travel(sites[person.id])
  const pile = near(s.ground || [], 4)
  if (pile) return act('pickup ' + pile.id)
  const place = near(
    nodes.filter((q) => q.id && sites[q.id]),
    6,
  )
  if (place) return travel(sites[place.id])
  // Shop counters cost money, so they stay a deliberate click.
  notify(counter.hidden ? 'Nobody close enough · walk nearer and press E' : 'Click ' + counter.textContent)
}
function targetRival() {
  const list = turf
    .map((e, i) => [e, i])
    .filter(([e]) => distance(p, e) < 45 && !s.kit.fallen[e.key])
    .sort((a, b) => distance(p, a[0]) - distance(p, b[0]))
  if (!list.length) return notify('No rivals nearby · Map → Rivals')
  const now = list.findIndex(([e]) => e === patrol.target)
  act('target ' + list[(now + 1) % list.length][1])
}
addEventListener('keyup', (e) => held.delete(e.key.toLowerCase()))
addEventListener('blur', () => held.clear())
document.addEventListener('contextmenu', (e) => {
  if (desk && !typing(e.target) && !e.target.closest('a')) e.preventDefault()
})
// Enter's button: the opening page's Begin, a story card's, or the last line's Continue. Only when
// there is one obvious answer, and never instead of a button the player has tabbed to.
function enterButton() {
  const focus = document.activeElement
  if (focus?.closest?.('button, a, input, select, summary') && !focus.matches('.close')) return null
  if (!playing) return veil.hidden ? $('#begin') : null
  const card = $('#questCard')
  const root = card?.hidden === false ? card : page && panel.classList.contains('speech') ? panel : null
  const main = root ? [...root.querySelectorAll('button.primary:not(:disabled)')] : []
  return main.length === 1 ? main[0] : null
}
addEventListener('keydown', (e) => {
  if (stories?.filming) return
  if (stories?.presentation === 'hands') {
    const key = e.key.toLowerCase()
    if (key === 'escape') return stories.pause()
    if (!(key in moveKeys || key in lookKeys || key === 'shift')) return
  } else if (stories?.presentation || view?.storyStage || document.querySelector('#aerarium.counting')) return
  if (e.key === 'Enter' && !e.repeat && !typing(e.target) && !e.metaKey && !e.ctrlKey && !e.altKey && !document.body.classList.contains('flying') && !legion.active()) {
    const b = enterButton()
    if (b) {
      e.preventDefault()
      return b.click()
    }
  }
  if (!playing || crossing || typing(e.target) || race.active()) return
  if (balnea.holds()) return void (balnea.key(e.key.toLowerCase()) && e.preventDefault())
  if (legion.active()) return // Round 13 legion hook: the drill has its own keys
  if (e.metaKey || e.ctrlKey || e.altKey) return
  // Flyovers handle their own Escape (skip).
  if (document.body.classList.contains('flying')) return
  const k = e.key.toLowerCase()
  if (k === 'shift') held.add(k)
  if (duel.active() && k !== 'escape') return
  if (k === 'escape') {
    if (page === 'Map' && rungsOpen(false)) return
    if (page) close()
    else if (duel.active()) act('withdraw')
    else if (path.length || work || patrol.target || steering) stop()
    else menu('Settings')
    return
  }
  if (k === 'h' || k === '?') return page === 'keys' ? close() : keysHelp()
  const next = page && panel.querySelector('#nextLine')
  if ((k === 'enter' || k === ' ') && next) {
    e.preventDefault()
    return next.click()
  }
  // City map: arrows pan, + and - zoom, 0 frames Rome, / or F searches.
  if (page === 'Map' && cityMap) {
    const pan = { arrowleft: [-90, 0], arrowright: [90, 0], arrowup: [0, -90], arrowdown: [0, 90] }[k]
    if (pan) {
      e.preventDefault()
      return cityMap.pan(...pan)
    }
    if (k === '+' || k === '=') return cityMap.zoom(1.6)
    if (k === '-' || k === '_') return cityMap.zoom(1 / 1.6)
    if (k === '0') return cityMap.zoom(0)
    if (k === '/' || k === 'f') {
      e.preventDefault()
      mapDrawer(true)
      return $('#mapSearch')?.focus()
    }
  }
  // Enter (or /) opens the chat bar when other players are connected.
  if (race.key(k)) return e.preventDefault() // races
  if (balnea.key(k)) return e.preventDefault() // the great baths
  if (lend.key(k)) return e.preventDefault()
  if ((k === 'enter' || k === '/') && !blocking() && mp.openChat()) {
    e.preventDefault()
    held.clear()
    return
  }
  if (/^[1-9]$/.test(k) && !page && sand.key(k)) return e.preventDefault() // games: the board of types
  if (/^[1-4]$/.test(k)) {
    const answers = page ? panel.querySelectorAll('.answers button') : []
    if (answers.length) return answers[k - 1]?.click()
    if (!page && k === '1' && patrol.fighting) act('snack')
    return
  }
  if (panelKeys[k]) {
    if (e.repeat) return
    const name = panelKeys[k]
    if (docked() && dockTabs.includes(name)) {
      if (page) close()
      return dockTab(name, true)
    }
    if (page === name) return close()
    if (!walksOn(name)) stop()
    menu(name)
    return void (name === 'Map' && storyOnMap())
  }
  // With a modal panel open, leave Space, Enter and Tab to its buttons.
  if (blocking()) return
  if (sand.key(k)) return e.preventDefault() // games
  if (k in moveKeys || k in lookKeys) {
    if (k in lookKeys) e.preventDefault()
    if (page) close()
    held.add(k)
    return
  }
  if (k === ' ') {
    e.preventDefault()
    return repeat && !page ? act('again') : interact()
  }
  if (k === 'e') return interact()
  if (k === 'tab') {
    e.preventDefault()
    return targetRival()
  }
  if (k === 'r') view.reset()
})
// Walk on with WASD (or the touch joystick): camera-relative, eased in,
// sliding along walls, and stopping dead on release. The renderer gets a
// short aim so Lucius faces the way he walks and plays his stride.
let steerRun = false,
  walkedBySteer = 0
function steer(dt) {
  const free = !blocking() && !duel.active() && !sand.leads() && !balnea.holds() // games: nor on his way in, or at the finger
  const yaw = view.bearing ?? view.yaw
  const keys = free ? heading(held, yaw) : null
  const reading = free && !keys ? pad.reading : null
  const dir = keys || stickHeading(reading, yaw)
  if (!dir) {
    round(p, null)
    if (steering) {
      steering = false
      steerSpeed = 0
      steerAim.length = 0
      save()
    }
    return
  }
  if (!steering) {
    // Keyboard movement overrides any route, job, repeat or fight in progress.
    stop()
    if (page) close()
    steering = true
  }
  const open = s.bath.inside ? (x, z) => walkable(x, z) && Math.abs(x - bathOrigin.x) <= 3 && z >= bathOrigin.z - 23 && z <= bathOrigin.z + 9 : walkable
  // The stick walks slower for a light push and runs when pushed to the rim.
  steerRun = keys ? held.has('shift') : reading.running
  const pace = keys || reading.running ? 1 : Math.max(0.45, Math.min(1, reading.magnitude / 0.86))
  const cruise = (s.gear.includes('sandals') ? 12.6 : 9.5) * (steerRun ? stride() : 0.5 * pace) * sand.pace() * balnea.pace() // M2 hook: stamina; games: the kit he carries
  steerSpeed = Math.min(cruise, steerSpeed + dt * 48)
  // (Pushing where the arrow points, he is helped round the corner he would rub along: way.js.)
  const helped = mayHelp({
    fight: inFight() || patrol.target || patrol.fighting || duel.active(), race: courseGate() || race.active(), bath: s.bath.inside, away: crossing || about.riding,
    game: [legion, sand, balnea, questArena].some((q) => q.active()), hands: lend.active() || work || page || stories?.presentation,
  })
  const goal = helped && !(PLAN && homeGate.straightIn(p)) ? pickedWay() || currentGoal() : null, to = goal && wayAt(goal)
  let q = round(p, dir, steerSpeed * dt, to, to && finder.join(p)) || (PLAN ? homeGate.throughGate(p, open, (free) => step(p, dir, steerSpeed * dt, free)) : step(p, dir, steerSpeed * dt, open))
  if (q && barred(p, q)) q = null // a great building's doors, shut until its room is there
  if (q) {
    // Walking is walking: the first lesson counts the keyboard and the joystick too.
    if (s.intro === 0 && (walkedBySteer += distance(p, q)) > 5) teach('walk')
    Object.assign(p, q)
  } else steerSpeed = 0
  steerAim[0] = { x: p.x + dir.x * 3, z: p.z + dir.z * 3 }
}
