let skipUntil = 0
$('#storyCaption').addEventListener('click', (e) => {
  // (Only while it says Leave: the next film's Skip works at once.)
  if (performance.now() < skipUntil && e.target.closest('#storyCaption button')?.dataset.act === 'storyLeave') e.stopPropagation()
})
let tapBegan = null
document.addEventListener('pointerdown', (e) => (tapBegan = e.target), true)
document.addEventListener('click', (e) => {
  if (!leftover(e, tapBegan, canvas, veil)) return
  e.stopPropagation()
  e.preventDefault()
}, true)
document.addEventListener('click', (e) => {
  const b = e.target.closest('button')
  if (b) sound('tap')
  if (b && navigator.vibrate) navigator.vibrate(6)
  if (e.target === veil) {
    const next = panel.querySelector('#nextLine')
    if (next) return next.click()
    close()
  }

  if (!b || crossing) return
  if (b.closest('#trail') && b.id !== 'quest') pill.shut()
  if (b.id === 'advance' && (path.length || work)) {
    stop()
    save()
    return
  }
  if (b.dataset.dock) return dockTab(b.dataset.dock)
  if (b.dataset.open && docked() && dockTabs.includes(b.dataset.open)) {
    if (page) close()
    dockTab(b.dataset.open, true)
    return sound([392], 0.16)
  }
  if (b.dataset.open) {
    if (!(docked() && dockTabs.includes(b.dataset.open)) && !walksOn(b.dataset.open)) stop()
    menu(b.dataset.open)
    if (b.dataset.open === 'Map') storyOnMap()
    sound([392], 0.16)
  }
  if (b.dataset.act) {
    // What is marked from the map's card or its list keeps the map's own name.
    const n = page !== 'Map' ? null : b.closest('#destination') ? mapShown : b.dataset.act.startsWith('abroad ') ? { ...QUAYS.rome, name: ostiaText.quay.rome.to } : cityMap?.list.find((e) => e.key === b.closest('.mrow')?.dataset.key)
    const to = pickedPlace(n, currentGoal()), was = mapWalk.now(p)
    pressed = !/^(target|ride|take)\b/.test(b.dataset.act) && b.id !== 'advance'
    try {
      act(b.dataset.act)
    } finally {
      pressed = false
    }
    if (to && mapWalk.now(p) && mapWalk.now(p) !== was) mapWalk.pick(to), hud()
  }
  if (b.dataset.go) travel(sites[b.dataset.go]) // (somebody's name over his head, in the street)
})
let hold
function examine(x, y) {
  if (patrol.pick(x, y, true)) {
    moved = true
    feedback(x, y)
    return
  }
  const n = view.pick(x, y)
  if (!n) return
  moved = true
  feedback(x, y)
  stop()
  const job = n.type === 'gather' ? items[n.job][2] : n.job
  display(
    'inspect',
    n.name || district(n.x, n.z),
    '<p>' +
      (job || 'Walk here or drag across the street to turn the camera.') +
      '</p>' +
      actions(
        n.type === 'mark'
          ? btn('Approach', 'waypoint', true)
          : n.id
            ? btn(n.type === 'gather' ? 'Gather' : 'Approach', 'go ' + n.id, true)
            : btn('Walk here', 'waypoint', true),
      ),
  )
  waypoint = n
}
let waypoint
const pointers = new Map()
let storyPress, sandPress, pressedAt
let moved = false,
  lastGap = 0
canvas.onpointerdown = (e) => {
  clearTimeout(hold)
  if (page && veil.classList.contains('context')) close()
  canvas.setPointerCapture(e.pointerId)
  storyPress = !pointers.size && e.button === 0 && !duel.active() && stories?.press(e.clientX, e.clientY)
  sandPress = !pointers.size && e.button === 0 ? sand.press?.(e.clientX, e.clientY) : null
  pressedAt = e.timeStamp
  if (!stories?.presentation && !storyPress && !sandPress && !pointers.size && !duel.active()) hold = setTimeout(() => examine(e.clientX, e.clientY), 470)
  pointers.set(e.pointerId, [e.clientX, e.clientY])
  moved = pointers.size > 1 || e.button !== 0
  // In a fight the press itself counts: a hand in a hurry drags the mouse a little or holds it down, and that was no click at all.
  if (questArena.active() && !moved && !storyPress && !sandPress) {
    clearTimeout(hold)
    if (e.pointerType !== 'touch' && questArena.pick(e.clientX, e.clientY)) {
      feedback(e.clientX, e.clientY)
      moved = true
    }
  }
  lastGap = 0
}
canvas.oncontextmenu = (e) => e.preventDefault()
canvas.onpointermove = (e) => {
  const x = e.clientX,
    y = e.clientY,
    prev = pointers.get(e.pointerId)
  const tip = $('#tip')
  selected = null
  tip.style.display = 'none'
  if (prev) {
    storyPress?.move?.(x, y)
    const dx = x - prev[0],
      dy = y - prev[1]
    if (pointers.size > 1) {
      if (!lastGap) {
        const [a, b] = [...pointers.values()]
        lastGap = Math.hypot(a[0] - b[0], a[1] - b[1])
      }
      pointers.set(e.pointerId, [x, y])
      const [a, b] = [...pointers.values()],
        gap = Math.hypot(a[0] - b[0], a[1] - b[1])
      if (lastGap > 8 && gap > 8) view.pinch(lastGap / gap)
      lastGap = gap
    } else if (moved || Math.hypot(dx, dy) > (questArena.active() ? 26 : e.pointerType === 'touch' ? 11 : 5)) {
      clearTimeout(hold)
      moved = true
      if (!storyPress) view.orbit(dx, dy)
      pointers.set(e.pointerId, [x, y])
    }
  } else if (e.pointerType !== 'touch' && !duel.active()) {
    const n = view.pick(x, y)
    canvas.style.cursor = n?.id ? 'pointer' : 'default'
    if (n?.id) {
      selected = n
      tip.textContent =
        ({
          gather: 'Gather',
          talk: 'Talk to',
          voice: 'Listen to',
          trade: 'Trade with',
          craft: 'Use',
          orders: 'Read',
          land: 'Visit',
        }[n.type] ?? 'Visit') + // M1 hook (W0): monuments with no node type read "undefined · Forum Romanum"
        ' · ' +
        (n.type === 'gather' ? items[n.job][0] : n.name)
      Object.assign(tip.style, {
        display: 'block',
        left: Math.max(115, Math.min(innerWidth - 115, x)) + 'px',
        top: Math.max(62, y - 9) + 'px',
      })
    }
  }
}
canvas.onpointerup = (e) => {
  // A long press can close a film before the finger lifts.
  if (!pointers.has(e.pointerId)) return
  clearTimeout(hold)
  pointers.delete(e.pointerId)
  const gesture = storyPress, stopBout = sandPress
  storyPress = sandPress = null
  if (gesture && gesture(e.clientX, e.clientY, moved, (e.timeStamp - pressedAt) / 1000)) return
  if (stories?.filming || stories?.presentation === 'retry') return
  if (stories?.ring) return stories.tap(e.clientX, e.clientY)
  if (stories?.presentation === 'hands') {
    if (moved || gesture) return
    const to = view.paving(e.clientX, e.clientY, undefined, view.drawnCamera)
    if (to && distance(to, stories.goal) > stories.goal.radius + 1.5) travel(to)
    return
  }
  if (!moved) {
    feedback(e.clientX, e.clientY)
    if (duel.active()) return duel.tap(e.clientX, e.clientY)
    if (sand.pick(e.clientX, e.clientY, stopBout, e.timeStamp - pressedAt)) return // games
    if (!patrol.target)
      for (const [q, g] of view.finds) {
        const [x, y, z] = view.screen(g.position, 0.26)
        if (z > 0 && z < 1 && distance(p, q) < 18 && Math.hypot(e.clientX - x, e.clientY - y) < 22)
          return act('pickup ' + q.id)
      }
    if (view.otto.tap(e.clientX, e.clientY)) return sound('bark') // M1 hook: pet Otto
    if (questArena.pick(e.clientX, e.clientY)) return // quest arena hook: tap a foe to choose him
    if (!gesture && stories?.tap(e.clientX, e.clientY)) return
    if (race.pick(e.clientX, e.clientY)) return // races
    const folk = about.pick(e.clientX, e.clientY) // M3
    if (folk) return travel(folk)
    if (boss.pick(e.clientX, e.clientY)) return
    if (patrol.pick(e.clientX, e.clientY)) return
    // (While he follows a story: taps.js.)
    const goal = stories?.goal, wall = goal && ((shop, u, v) => shopAt(goal) !== shop && groundBy(shop, u, v, toWorld, (q) => shopAt(nearest(q)) === shop))
    let target = view.pick(e.clientX, e.clientY, wall)
    if (e.pointerType === 'touch' && !target?.id && !target?.type) {
      let best = 25
      const own = shopAt(p) // (in a shop only what is in there with him, not somebody in the garden behind its wall)
      for (const n of nodes) {
        if (own && shopAt(n) !== own) continue
        if (passedBy(n, goal, stories?.serves(n) || stories?.meets(n.id))) continue
        const [x, y, z] = view.screen(n, 1)
        const d = Math.hypot(e.clientX - x, e.clientY - y)
        if (d < best && z > 0 && z < 1) {
          best = d
          target = n
        }
      }
    }
    if (s.bath.inside) {
      target = view.paving(e.clientX, e.clientY)
      const clue = clues[bathStep(s)]
      if (target && clue && Math.abs(target.x - bathOrigin.x) > 3 && Math.abs(target.z - clue.z) < 3)
        return bath.search()
      // Above the horizon or beyond a wall, choose the nearest part of the
      // projected aisle. A tap on a vault mustn't route outside the building.
      if (!target || target.z < bathOrigin.z - 23 || target.z > bathOrigin.z + 9 || Math.abs(target.x - bathOrigin.x) > 2) {
        let best = Infinity
        for (let z = bathOrigin.z - 23; z <= bathOrigin.z + 8; z++) {
          const q = { x: bathOrigin.x, z },
            [u, v] = view.screen(q, 0.14)
          const delta = Math.hypot(u - e.clientX, v - e.clientY)
          if (delta < best) {
            best = delta
            target = q
          }
        }
      }
    }
    travel(target)
    // (Not in the opening story, whose lessons are off: it took the place of what he walked there for, and no tap opened Titus.)
    if (path.length && s.intro === 0 && !first.live()) {
      pending = { arrival: () => teach('walk') }
      planned = null
    }
  }
}
canvas.onpointercancel = (e) => {
  storyPress = sandPress = null
  clearTimeout(hold)
  moved = true
  pointers.delete(e.pointerId)
}
canvas.onpointerleave = () => {
  selected = null
  $('#tip').style.display = 'none'
}
// The first time he goes into Lucius's eyes, and never again: how to get out.
let eyesTold = false
function tellEyes() {
  if (eyesTold) return
  eyesTold = true
  try {
    if (localStorage.getItem('rometerra-eyes')) return
    localStorage.setItem('rometerra-eyes', '1')
  } catch {}
  notify('Through Lucius’s eyes · zoom out to go back')
}
canvas.onwheel = (e) => {
  e.preventDefault()
  view.zoom(e.deltaY * 0.018)
}
