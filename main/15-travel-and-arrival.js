function travel(dest, key = null) {
  if (crossing || about.riding) return // M3
  if (marks(dest)) return
  if (sand.holds(dest)) return // games: the gate is shut until the bout is over
  if (dest && balnea.holds()) return // (in a game at the baths)
  close()
  stop()
  // A click or E hands control to the route until the keys are pressed again.
  for (const k of 'wasd') held.delete(k)
  if (!dest) return
  const wanted = dest
  dest = about.over(dest, key) // M3: a goal in the other world: to the barge first, and on from there
  if (dest !== wanted) key = null
  planned = key
  // The gate on the way home (home-gate.js): while it stands open, a way whose goal it is leads right through. No other does.
  const gate = PLAN && Number.isFinite(dest.x) && homeGate.inGate(dest) && { x: dest.x, z: dest.z }
  if (gate) dest = gate
  const steps = gate ? homeGate.wayIn(p, gate, (a, b) => journey(a, b, view.yaw)) : sk.plan(dest) || journey(p, dest, view.yaw) // M2 hook: an open Athletics crossing when it saves the walk
  if (!steps) {
    stop()
    notify('No open path')
    return
  }
  path = steps
  pending = dest.id || dest.inspect || dest.arrival ? dest : null
  selected = null
  $('#tip').style.display = 'none'
  if (!path.length && !pending) return
  document.body.classList.add('moving')
  sound([295], 0.14)
}
// M3: the crossing between Rome and a region. A card covers the swap; the loop draws nothing until it is over.
let crossing = false
const crossCard = document.createElement('div')
crossCard.id = 'crossing'
crossCard.hidden = true
crossCard.setAttribute('role', 'status')
document.body.append(crossCard)
// (Or half a second, for a page that is drawn rarely or not at all just then: in the background, or a busy phone.)
const painted = () => new Promise((done) => (requestAnimationFrame(() => setTimeout(done)), setTimeout(done, 500)))
// to: a region id, or 'rome'. at: where he stands afterwards (default: the landing).
// card: { line, hold (ms it stays up at least), quiet (the caller says what went wrong) }.
async function cross(to, at, { name, line, hold = 0, quiet = false, furnished = false } = {}) {
  const def = to === 'rome' ? null : regions[to]
  const from = regionOf(p)
  if (crossing || def === undefined || (view.region === def && !at)) return false
  if (s.watch.board || duel.active()) act('retire') // a street fight does not follow him aboard
  events.clear(true) // nor does whatever was going on in the street
  callout.hidden = !(speaker = null)
  crossing = true
  stories?.depart()
  close()
  stop()
  crossCard.innerHTML = '<b>' + (name || def?.name || 'Rome') + '</b><span>' + (line || (def ? 'Down the Tiber' : 'Up the Tiber, on the tow rope')) + '</span>'
  crossCard.hidden = false
  let ok = true
  try {
    await painted()
    const shown = performance.now()
    await view.enter(def, def?.arrival.yaw)
    if (hold) await new Promise((done) => setTimeout(done, hold - (performance.now() - shown)))
    Object.assign(p, nearest(at || def?.arrival || from?.city || p))
    delete p.lift
    stranded = null
    while (!view.approach(p)) await new Promise((r) => setTimeout(r)) // (Rome again: under the card)
  } catch (e) {
    console.warn(e)
    ok = false
    // Still where he was, unless the save was already in the region that will not load: then the city quay.
    const there = regionOf(p)
    if (!view.region && there) {
      stranded = { id: there.id, ...nearest(p) }
      Object.assign(p, there.city)
    }
  }
  // Whatever was pressed or planned meanwhile belongs to the place he left.
  stop()
  held.clear()
  stickEnd()
  if (playing) save()
  last = performance.now()
  crossing = false
  stories?.arrive()
  await painted()
  // The great halls are fetched while the city runs: the card stays until the one he stands in is whole, six seconds at most.
  if (ok && furnished) for (const end = performance.now() + 6000, n = { frames: 0 }; performance.now() < end && (n.frames++ < 4 || !view.furnished(p)); ) await painted()
  crossCard.hidden = true
  if (stranded) playing && outOfReach()
  else if (!ok && !quiet) notify('No barge is running · Try again when you have a connection')
  return ok
}
function outOfReach() {
  const { name, stale } = regions[stranded.id]
  display(
    'ferry',
    name + ' is out of reach',
    '<p>' + name + ' did not load, so you are at the Salt quay in Rome. Your place there is kept until you walk on. ' +
      (stale ? 'The game has been updated since you opened it: close it and open it again.' : 'Check your connection, then try again.') +
      '</p>' +
      actions(btn('Try again', 'ferry', true) + btn('Stay in Rome', 'close')),
  )
}
function startWork(n, key) {
  close()
  stop()
  const making = n.type === 'craft'
  document.body.classList.add('moving')
  work = { ...n, key, time: 0, duration: making ? craftTime(recipes[jobFor(key)][key]) : gatherTime(key, level(s.xp.Harvest)) } // M2 hook: times table
  const el = $('#progress')
  el.innerHTML = (making ? 'Making ' : 'Gathering ') + named(key) + bar(0, 1) // M2 hook
  el.style.display = 'block'
  $('#notice').style.opacity = 0
  sound([330, 247])
}
function arrive() {
  if (pending?.id && pending.id === lessonFor(s)?.[3] && s.intro >= 7) {
    const key = lessonFor(s)[0]
    pending = null
    ink.deliver(key, () => teach(key)) // M1 hook: the courier round's stops are real deliveries
  }
  save()
  document.body.classList.remove('moving')
  if (!pending) return
  const n = pending
  pending = null
  if (n.landmark && n.type === 'mark') {
    view.face(n, p)
    return notify(n.landmark.name + ' · ' + n.job, 5200)
  }
  if (n.type === 'mark') return notify(n.name)
  if (n.inspect) return bath.show()
  if (n.arrival) return n.arrival()
  view.face(n, p)
  if (stories?.serves?.(n)) return stories.advance() // (the oven, the kiln: what the story wants done there comes first)
  if (s.focus?.startsWith('story') && trackedExtra(s)?.[1].id === n.id) return talk(n)
  if (s.focus === 'legion' && n.id === 'soldier') return talk(n) // Round 13 legion hook
  if (n.id === 'baths') return
  if (n.id === 'argent') return bank()
  const bathing = ['diocletian', 'caracalla', 'titus', 'trajan', 'constantine', 'bath'].includes(n.style)
  if (bathing && s.meal < 6) {
    s.meal = 6
    save()
    hud()
    sound([415, 523, 659])
  }
  if (n.ward && mission(s)?.site !== n.id) {
    const first = !s.survey.includes(n.id)
    const school = first && n.id === 'ludus'
    if (school) {
      if (!s.kit.owned.includes('sling')) s.kit.owned.push('sling')
      s.bag.glandes = (s.bag.glandes || 0) + 24
    }
    if (first) {
      s.survey.push(n.id)
      s.xp.Oratory += 8
      s.gold += s.survey.length % 4 === 0 ? 36 : 6
      save()
      hud()
    }
    return notify(
      n.name +
        ' · ' +
        (school ? 'Training kit · Balearic sling and 24 glandes' : n.job) +
        (bathing ? '  +6 HP next fight' : '') +
        (first ? '  +8 Oratory · +' + (s.survey.length % 4 === 0 ? 36 : 6) + ' d · ' + witnessesLeft(s, p) : ''),
      5200,
    )
  }
  if (n.type === 'land' && mission(s)?.site !== n.id) return notify(n.name)
  if (n.type === 'gather' && s.track === 'watch' && mission(s)?.site === n.id && has(s, mission(s).need))
    talk(n)
  else if (n.type === 'gather') startWork(n, n.job)
  else if (planned) startWork(n, planned)
  else talk(n)
}
let incoming = null
async function loadFile(file) {
  if (!file) return
  try {
    incoming = file.size <= 40000 ? restore(await file.text(), null) : null
    if (!incoming) throw Error()
    display(
      'import',
      'Replace your journey?',
      '<p>The selected journey has ' +
        incoming.watch.index +
        ' feud stops completed and ' +
        incoming.gold +
        ' denarii. Restoring it will replace your current progress.</p>' +
        actions(btn('Keep playing', 'close') + btn('Restore journey', 'confirmImport', true)),
    )
  } catch {
    display(
      'invalid',
      'Unreadable save',
      '<p>Choose a Rometerra backup (a via-sacra JSON file). Your current journey is unchanged.</p>' + btn('Close', 'close'),
    )
  }
}
function backup() {
  save()
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob([JSON.stringify(saveFile(s, stranded))], { type: 'application/json' }))
  link.download = 'via-sacra-' + s.watch.index + '.json'
  document.body.append(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(link.href), 60000)
}
function useItem(k) {
  if (sand.active() && healing[k]) return sand.snack() // games: nor from the menu
  if (!k) {
    k = s.pin || Object.keys(s.bag).find((item) => !healing[item] && spare(s, item)) || Object.keys(s.bag)[0]
    if (!k) return act('gatherNow')
  }
  if (!s.bag[k]) return travel(sites[source(k)])
  if (k === 'glandes') {
    if (!s.kit.owned.includes('sling')) return travel(sites[s.survey.includes('ludus') ? 'titus' : 'ludus'])
    if (!carried(s.kit).includes('sling')) return travel(sites.argent)
    if (s.kit.weapon !== 'sling') return act('equip sling')
    return notify('Sling ready · ' + s.bag.glandes + ' shots')
  }
  if (healing[k]) {
    if (page) close()
    if (!spare(s, k)) return notify('Reserved for the next dispatch')
    if (change(() => patrol.snack(k))) teach('eat')
    else notify(patrol.target ? 'Already at full health' : 'Already prepared · +' + s.meal + ' HP')
    return
  }
  const delivery = { band: 'Insula', vase: 'Domus', lamp: 'Temple' }
  if (delivery[k]) {
    const home = shops
      .filter((q) => q.name === delivery[k])
      .sort((a, b) => distance(a, p) - distance(b, p))[0]
    return travel(home)
  }
  for (const [job, rs] of Object.entries(recipes)) {
    for (const [out, [lv, cost]] of Object.entries(rs)) {
      if (!cost[k]) continue
      if (has(s, cost) && level(s.xp[job]) >= lv) return travel(sites[source(out)], out)
      const next = nextSupply(s, { [out]: (s.bag[out] || 0) + 1 })
      if (next) {
        notify('For ' + named(out) + ' · ' + items[next[1]][0]) // M2 hook
        return travel(sites[next[0]], next[1])
      }
    }
  }
  // Finished trade goods also supply contracts. Take them to the market.
  travel(sites.titus)
}
