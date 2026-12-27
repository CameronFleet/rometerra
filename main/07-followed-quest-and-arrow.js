const bar = (n, max) => '<div class="bar"><i style="width:' + (100 * n) / max + '%"></i></div>'
function xpbar(xp) {
  return bar(progress(xp).ratio, 1) // M1 hook: the new XP curve (xp.js)
}
function direction(t = task(s)) {
  const req = nextSupply(s, t[5] || {})
  if (s.track === 'watch' && mission(s)) return feud.nextLabel(s, mission(s))
  if (!req) return t[2]
  const [site, k, training] = req
  return (
    (training || (sites[site].type === 'craft' ? 'Make' : 'Gather')) +
    ' ' +
    items[k][0] +
    (t[5].bread
      ? ' · Wheat ' + Math.min(2, s.bag.grain || 0) + '/2 · Water ' + Math.min(1, s.bag.water || 0) + '/1'
      : '')
  )
}
let tracked,
  stageKey,
  pulseBearing = true
function guide(id) {
  tracked = sites[id]
  const key = offer ? 'next/' + offer.id : s.focus
    ? s.focus.startsWith('q:') // M1 hook: a quest's step place (a story card keeps the last key)
      ? questGoal(s) ? s.focus + '/' + questGoal(s).name : stageKey || s.focus
      : s.focus + id
    : s.errand
      ? s.errand + '/' + id
      : [
          s.track,
          task(s)[1],
          id,
          s.track === 'watch' ? s.watch.index : s.track === 'main' ? s.step : s.side[s.track],
        ].join('/')
  if (!lessonFor(s) && playing && !s.bath.inside && stageKey !== key)
    announce(!stageKey || key.split('/')[0] !== stageKey.split('/')[0])
  if (stageKey !== key) {
    pulseBearing = true
    pill.step()
  }
  stageKey = key
}
function announce(start) {
  const el = $('#dispatch')
  if (!isTracked(s) || offer || early()) return
  if ($('#questCard')?.hidden === false) return // M1 hook: no toast under a story card
  if (stories?.street && stories.goal) return // nor over a story in the street: what else there is to do waits on the line below
  const quest = followedQuest(s) // M1 hook: a followed quest names itself and its step's place
  if (quest) {
    const goal = questGoal(s)
    if (!goal) return
    return dispatch(el, '<small>' + (start ? 'New storyline' : 'Next step') + '</small><b>' + quest.name + '</b>' + goal.name, () => followedQuest(s) === quest && questGoal(s)?.name === goal.name)
  }
  dispatch(
    el,
    '<small>' +
    (s.focus?.startsWith('job') || (!s.focus && s.errand)
      ? 'Odd job'
      : start
        ? 'New storyline'
        : 'Next step') +
    '</small><b>' +
    (trackedExtra(s)?.[0] || (s.errand ? jobs[s.errand][0] : task(s)[1])) +
    '</b>' +
    tracked.name,
  )
}
// Never over a fight: it waits, and is dropped if the story has moved on by then.
const inFight = () => document.body.matches('.fighting, .questFight, .duel, .inPit, .legion')
function dispatch(el, html, valid) {
  notices.push({ id: 'dispatch', secs: 3.2, valid, wait: inFight, show: () => ((el.innerHTML = html), (el.hidden = false)), hide: () => (el.hidden = true) })
}
// M2-W10 hook: a running course's next gate (skills-view.js), or null (also before the stage exists).
function courseGate() {
  try {
    return sk.courseGate()
  } catch {
    return null
  }
}
// M2-W10 hook (the blind review: scrap bronze was sold as "Sling shot"): what a non-food provision is for.
const provisionUse = { glandes: 'Sling shot', beans: 'For the Lemuria rite', rattle: 'For the Lemuria rite', scrap: 'For Metalwork at the forge' }
// M3: a goal in the other world is reached from this one's quay, so the arrow, the range and the maps point there.
function currentGoal() {
  const goal = realGoal()
  return goal && (leg(p, goal) || goal)
}
// (null: nothing is tracked.)
function realGoal() {
  if (stories?.goal) return stories.goal
  const clue = s.bath.inside && clues[bathStep(s)]
  if (!isTracked(s)) return courseGate() || clue || null
  if (lessonFor(s)?.[3]) return sites[lessonFor(s)[3]]
  if (offer || early()) return courseGate() || clue || null // (only a line: no arrow and no way until he takes it)
  return courseGate() || clue || questGoal(s) || tracked // M1 hook: the followed quest's step; M2-W10 hook: a course's next gate first
}
// The right edge of the street that's not under the docked panel.
function dockLeft() {
  if (!docked()) return innerWidth
  const r = dock.getBoundingClientRect()
  return r.width ? Math.min(innerWidth, r.left) : innerWidth
}
// The place picked on the map, while he walks there. The First Day's card keeps its lesson, a course its next gate.
const pickedWay = () => (courseGate() ? null : mapWalk.now(p))
let headed = null // what the card shows now
// The quest's line over the bottom bar (quest-pill.js).
const pill = pillClock()
// A story in the street has the same line as every other quest. On a computer, where there is room, and for a story with pages
// of its own, whose words stand on the card, the card stays open.
const cardStays = () => !!stories?.goal && (desk || !stories.street)
let toldStep = ''
document.addEventListener('pointerdown', (e) => e.target.closest?.('#trail') || pill.away(), true)
function pillSync() {
  const el = $('#trail')
  const busy = !playing || !!page || inFight() || $('#questCard')?.hidden === false
  const fight = patrol.over || duel.active() // the bar over his head and this line take turns, on the one condition
  if (!desk) pill.walks(p)
  const state = pillState({ tracked: !!stories?.goal || isTracked(s), walk: !!headed, open: cardStays() || pill.open(performance.now(), busy, fight), fight })
  pad.fight = fight
  if (el.dataset.state !== state) {
    el.dataset.state = state
    el.hidden = !state
    $('#quest').setAttribute('aria-expanded', String(state === 'open'))
  }
  const tracked = !!stories?.goal || isTracked(s) || !!headed
  const word = headed ? 'Clear' : 'Untrack'
  if ($('#untrack').textContent !== word) $('#untrack').textContent = word // (written anew each frame, Safari lost the click that was on it)
  if ($('#untrack').hidden === tracked) $('#untrack').hidden = !tracked
}
// The arrow shows the way he has to walk (way.js): round the wall, over the bridge, out by the door; then the place itself.
const finder = wayfinder((a, b) => journey(a, b, view.yaw), walkable), round = helper((a, b) => journey(a, b, view.yaw), walkable, (x, z) => beside(river, x, z, 17) && !onBridge(x, z))
const wayAt = (goal) => {
  if (courseGate() || about.riding || crossing) return null
  if (PLAN && homeGate.inGate(goal)) return homeGate.straightIn(p) ? null : finder.aim(p, homeGate.before(goal), performance.now()) // (to the ground before the gate on the way home, and straight in)
  return finder.aim(p, goal, performance.now())
}
let ahead = null, aheadAt = 0
const over = overHead()
function wayOut(goal) {
  const at = wayAt(goal), now = performance.now(), ease = 1 - Math.exp((aheadAt - now) / 90)
  aheadAt = now
  if (!at) return (ahead = null)
  // (It glides to where the way goes on, and doesn't jump.)
  if (!ahead || distance(ahead, at) > 30) return (ahead = { ...at })
  ahead.x += (at.x - ahead.x) * ease
  ahead.z += (at.z - ahead.z) * ease
  return ahead
}
function guidance() {
  const to = pickedWay()
  if (to !== headed || (playing && onSpot() !== shownSpot)) (shownSpot = onSpot()), hud()
  pillSync()
  const foe = questArena.stray() // in a fight: a man still up who isn't on the picture
  document.body.classList.toggle('strayFoe', !!foe)
  if (lend.active() || (!foe && !to && (!currentGoal() || (!stories?.goal && isTracked(s) && !lessonFor(s) && questIdle(s))))) return ($('#bearing').hidden = true), $('#range') && ($('#range').textContent = '') // M1 hook: a page step has no place; and no arrow over his hands while he lends one
  const goal = foe || to || currentGoal(),
    clue = $('#clueRange')
  if (clue && !foe) {
    const text = goal.name + ' · ' + Math.round(distance(goal, p)) + ' m'
    if (clue.textContent !== text) clue.textContent = text
  }
  const range = $('#range'),
    d = distance(goal, p),
    marker = $('#bearing')
  if (range && !foe) {
    const text = to ? walkRange(d) : Math.round(d) + ' m · ' + goal.name, more = to ? '' : ' · ' + (goal.via ? 'for ' + (goal.via.name || 'your goal') : district(goal.x, goal.z))
    if (range.textContent !== text + more) (range.textContent = text), more && (range.appendChild(document.createElement('i')).textContent = more) // (the slim line has no room for the district)
  }
  const told = !foe && !to && stories?.street && stories.goal, close2 = told && d < CLOSE // a story in the street: over the head of whoever it is, or over the thing
  marker.hidden = foe ? !!page : !!(told && inFight() || (!to && !stories?.goal && isTracked(s) && lessonFor(s) && !lessonFor(s)[3]) || patrol.target || duel.active() || page || (d < 1.6 && !close2) || lend.active())
  if (marker.hidden) return
  const out = foe ? null : wayOut(goal), [x, y, z] = view.screen(told?.over || goal, goal.inspect ? 1.2 : told ? told.tall + .35 : 3.6)
  const cx = innerWidth / 2,
    cy = innerHeight / 2
  const behind = z > 1 || z < 0
  const right = dockLeft()
  const named = $('#placeCard').getBoundingClientRect() // the name of the place he walks into: not under it either
  // Near him, and once he can walk straight there (way.js), it hangs over the head itself, wherever that is on the picture, except under the map and the bars.
  const free = told && over(told, d, () => !!out && !finder.last(p), performance.now()) && !behind && x > 24 && x < right - 24 && y > 40 && y < innerHeight - 90 && !['#radar', '#health', '#placeCard', '#trail'].some((sel) => {
    const r = $(sel)?.getBoundingClientRect()
    return r?.width && x > r.left - 16 && x < r.right + 16 && y > r.top - 16 && y < r.bottom + 16
  })
  const edge = !!foe || !free && (!!out || behind || x < 24 || x > right - 24 || y < Math.max(147, named.bottom && named.bottom + 14) || y > innerHeight - 172)
  marker.classList.toggle('edge', edge)
  marker.classList.toggle('beam', !edge && d > 25)
  if (edge) {
    // At the edge it says which way to push the stick (way.js: also on steps and beside a terrace, where the picture alone would lie).
    const [dx, dy] = pushed(p, out || goal, view.bearing ?? view.yaw)
    const top =
      Math.max(
        ...['#radar', '#mp', '#health', '#stamp', '#dispatch', '#viaCard', '#placeCard'].map(
          (sel) => $(sel).getBoundingClientRect().bottom,
        ),
      ) + 37
    let bottom = innerHeight - 40
    for (const sel of ['#trail', '#counter', '#repeat', '#progress', '#notice', '#bathActions', ...(foe ? ['#fieldEat'] : [])]) {
      const el = $(sel)
      if (!el || (sel === '#notice' && Number(getComputedStyle(el).opacity) === 0)) continue
      const rect = el.getBoundingClientRect()
      if (rect.height) bottom = Math.min(bottom, rect.top - 38)
    }
    // A phone on its side has no room between what stands under the map and the quest card: the arrow keeps to
    // the strip above the card, left of the people online.
    const tight = top > bottom && innerHeight < 480
    const online = $('#mp').getBoundingClientRect()
    const side = Math.max(35, (online.width ? online.left - 70 : right - 105) - cx)
    const mx = cx,
      my = tight ? bottom : Math.max(top, Math.min(cy, bottom))
    const scale = Math.min(
      (dx > 0 ? Math.min(cx, right - cx) - 35 : cx - 35) / Math.max(0.01, Math.abs(dx)),
      (dy < 0 ? my - top : bottom - my) / Math.max(0.01, Math.abs(dy)),
    )
    const u = tight ? cx + Math.max(-side, Math.min(side, dx)) : mx + dx * scale
    marker.style.left = u + 'px'
    marker.style.top = (tight ? my : my + dy * scale) + 'px'
    marker.style.setProperty('--heading', Math.atan2(dy, dx) + 'rad')
    $('#trail').style.setProperty('--heading', Math.atan2(dy, dx) + 'rad')
    marker.classList.toggle('west', u < cx)
    const text = Math.round(d) + ' m'
    if (marker.firstChild.textContent !== text) marker.firstChild.textContent = text
  } else {
    if (marker.firstChild.textContent) marker.firstChild.textContent = ''
    marker.style.left = x + 'px'
    marker.style.top = y + 'px'
  }
  if (pulseBearing) {
    if (!document.body.classList.contains('still'))
      marker.animate([{ scale: 0.75 }, { scale: 1.15 }, { scale: 1 }], { duration: 550, easing: 'ease-out' })
    pulseBearing = false
  }
  marker.style.scale = edge ? 1 : Math.max(0.76, 1 - d / 220)
}
function groundLabels() {
  const layer = $('#piles')
  if (!s.ground.length && !layer.firstChild) return
  for (const el of [...layer.children]) if (!view.finds.has(el.pile)) el.remove()
  const placed = []
  for (const [q, g] of view.finds) {
    let el = layer.querySelector('[data-act="pickup ' + q.id + '"]')
    if (!el) {
      el = document.createElement('button')
      el.pile = q
      el.dataset.act = 'pickup ' + q.id
      layer.append(el)
    }
    let [x, y, z] = view.screen(g.position, 0.35)
    el.hidden = !!(
      patrol.target ||
      duel.active() ||
      distance(p, q) > 18 ||
      z > 1 ||
      z < 0 ||
      y < 138 ||
      y > innerHeight - 128 ||
      x < 0 ||
      x > innerWidth
    )
    if (el.hidden) continue
    const originX = x,
      originY = y
    const label =
      q.k === 'coin'
        ? coins(q.n)
        : (q.k === 'gladius' ? 'Gladius' : q.k === 'water' ? 'Water' : title(q.k)) +
          (q.n > 1 ? ' ×' + q.n : '')
    if (el.textContent !== label) el.textContent = label
    if (Math.abs(x - innerWidth / 2) > 25) x += Math.sign(x - innerWidth / 2) * 22
    const half = el.offsetWidth / 2
    x = Math.max(half + 5, Math.min(innerWidth - half - 5, x))
    y -= q.k === 'water' ? 47 : 26
    while (placed.some(([u, v, w]) => Math.abs(x - u) < w + half + 4 && Math.abs(y - v) < 34)) y -= 34
    if (y < 150 || y > innerHeight - 175) {
      el.hidden = true
      continue
    }
    placed.push([x, y, half])
    el.style.setProperty('--shine-x', originX - x + 13 + 'px')
    el.style.setProperty('--shine-y', originY - y - 6 + 'px')
    el.style.left = x + 'px'
    el.style.top = y + 'px'
  }
}

// What he is at, [name, next step]: the line over the bottom bar, the title page and the top of the Quests page all say this.
function doing() {
  const told = early()
  if (told) return told
  const quest = questResume(s), extra = quest ? null : trackedExtra(s)
  if (quest) return quest // M1 hook: the followed story quest
  if (extra) return [extra[0], 'Find ' + extra[1].name]
  if (s.errand) return [jobs[s.errand][0], (({ type, name }) => (type === 'gather' ? 'Gather at ' : 'Deliver to ') + name)(sites[destination(s).id])]
  if (offer) return ['Next story', offer.name]
  if (!isTracked(s) && atBoard(s) && !chosen(s)) return ['No quest tracked', 'Choose one under Quests']
  return [task(s)[1], direction()]
}
