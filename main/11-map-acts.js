// A door to one kind of thing on the map: an old search must not hide it.
function noSearch() {
  if (mapQuery) $('#mapSearch').value = mapQuery = ''
}
// The errands' list, card and page (errands-view.js).
const chores = errandsView({
  s, p, btn, actions, needs, display, menu, needsOf: (k) => goItem(k),
  map: () => cityMap, abroad: () => !!view.region, showing: () => mapLadder.only,
  solo(kind) { noSearch(); mapLadder.just(kind); mapOn = new Set([kind]); cityMap?.refresh(); mapSync() },
  drawer: mapDrawer, card: mapCard, now: () => ({ told: !!(stories?.goal || early()), board: noOffer() }),
})
function layer(name) {
  if (page !== 'Map') menu('Map')
  if (!presets[name]) return
  noSearch()
  mapOn = new Set(presets[name])
  if (grand()) mapLadder.just({ Places: 'landmark', People: 'people', Voices: 'people', Trade: 'trade', Supplies: 'supplies', Rivals: 'rival', Gates: 'gate', Index: 'minor' }[name]), cityMap?.refresh()
  mapSync()
  if (name === 'Rivals' || name === 'Voices') mapDrawer(true)
}
// One thing open at a time: the ladder, the Find page or a place's card. Says whether the ladder was open.
function rungsOpen(yes) {
  const el = $('#mapLadder'), was = !!el?.classList.contains('open')
  if (!el || yes === undefined || yes === was) return was
  if (yes) cityMap?.clear(), mapCard(null), mapDrawer(false), document.body.classList.remove('mapUnder')
  el.classList.toggle('open', yes)
  $('#mapFoot').setAttribute('aria-expanded', String(yes))
  cityMap?.refresh() // (the names keep clear of it, and again when it stands still)
  setTimeout(() => cityMap?.refresh(), 400)
  return was
}
function mapDrawer(open = !document.body.classList.contains('mapDrawer')) {
  if (open) rungsOpen(false)
  document.body.classList.toggle('mapDrawer', open)
  $('#mapHandle')?.setAttribute('aria-expanded', String(open))
}
function mountMap() {
  unmountMap()
  mapOn ??= mapDefaults()
  document.body.classList.add('mapOpen')
  const el = $('#city')
  cityMap = cityChart(el, {
    data: () => ({ state: s, goal: pickedWay() || (!stories?.goal && isTracked(s) && lessonFor(s) && !lessonFor(s)[3] ? null : currentGoal()), p, angle: PLAN ? view.faces : view.yaw, path, story: storyLine(), picked: !!pickedWay(), board: noOffer(), others: mp.others(), only: mapShort() ? dayOnly : null, way: (dest) => sk.plan(dest) || journey(p, dest, view.yaw) }),
    filtersOn: () => (grand() ? mapLadder.showing() : mapOn),
    solo: () => mapLadder.solo,
    pick: (n) => {
      // A tap beside the open ladder closes it; a tap on a pin opens its card too.
      if (rungsOpen(false) && !n.key && !n.group && !n.errand) return cityMap?.clear()
      mapCard(n)
      if (n.key) {
        const row = $('#mapList [data-key="' + n.key + '"]')
        $('#mapList .sel')?.classList.remove('sel')
        row?.classList.add('sel')
        // (On the phone the list waits below the screen: showing a row of it there pushed the whole page up.)
        if (!grand()) row?.scrollIntoView({ block: 'nearest' })
        else if (row && (desk || document.body.classList.contains('mapDrawer'))) row.parentElement.scrollTop += row.getBoundingClientRect().top - row.parentElement.getBoundingClientRect().top - 60
      }
    },
  })
  if ($('#mapLadder')) paintRungs($('#mapLadder'), (c, mark, x, y, d) => (typeof mark === 'string' ? shopSign(c, x, y, 11 * d, mark) : marker(c, mark, x, y + (['quest', 'people', 'supplies', 'rival'].includes(mark.f) ? 11.5 * d : 0), d * 0.8)))
  const find = $('#mapSearch')
  find.value = mapQuery
  find.oninput = () => {
    clearTimeout(mapSearchTimer)
    mapSearchTimer = setTimeout(() => {
      mapQuery = find.value
      if (mapQuery.trim() && mapShort()) (mapAll = true), cityMap?.refresh(), mapSync()
      mapList()
    }, 90)
  }
  find.onkeydown = (e) => {
    if (e.key === 'Escape') {
      e.stopPropagation()
      if (find.value) {
        find.value = mapQuery = ''
        mapList()
      } else find.blur()
    }
    if (e.key === 'Enter') {
      const first = $('#mapList .mname')
      if (first) act(first.dataset.act)
      find.blur()
    }
  }
  mapSync()
}
function mapAct(a, k) {
  // Round 14: Quests → "On the map" opens the map on that quest's pin (Decimus, else the drill ground).
  if (a === 'questmap') {
    if (page !== 'Map') menu('Map')
    const list = cityMap?.list || []
    const e = list.find((q) => q.n?.id === 'soldier' && q.f === 'quest') || list.find((q) => q.key === 'drill')
    if (e) {
      mapOn.add(e.f), mapLadder.reveal(e.f), cityMap.refresh()
      cityMap.focus(e.key)
      mapCard(e)
      mapSync()
    }
    return true
  }
  // M1 hook: a quest log's "Show on map": open the map on the step's pin (its site, the
  // current objective or a quest-place pin), else a pin dropped at the place.
  if (a === 'questpin') {
    if (page !== 'Map') menu('Map')
    const list = cityMap?.list || []
    const at = k
    if (stories?.goal && distance(at, currentGoal()) < 3 && storyOnMap()) return true
    const near = (e) => Math.hypot(e.x - at.x, e.z - at.z) < 3
    let e = list.find((q) => q.key === 'goal' && near(q)) || list.find((q) => at.id && (q.n?.id === at.id || q.key === 'go:' + at.id) && near(q)) || list.find((q) => q.f === 'quest' && near(q))
    if (!e) {
      const pin = mapExtras.find((x) => x.id === 'm1:show') || (mapExtras.push({ id: 'm1:show', type: 'quest' }), mapExtras.at(-1))
      Object.assign(pin, { name: at.name, sub: at.sub || 'Quest step', x: at.x, z: at.z })
      cityMap?.refresh()
      e = cityMap?.list.find((q) => q.key === 'extra:m1:show')
    }
    if (e && cityMap) {
      mapOn.add(e.f), mapLadder.reveal(e.f), cityMap.refresh()
      mapSync()
      cityMap.focus(e.key)
      mapCard(e)
    }
    return true
  }
  if (!cityMap) return false
  if (a === 'mapkind') {
    mapLadder.just(k && k !== mapLadder.only ? k : null)
    if (grand()) chores.under()
    noSearch()
    cityMap.refresh()
    $('#mapList').scrollTop = 0
  } else if (a === 'mapladder') {
    rungsOpen(!rungsOpen())
    return true
  } else if (a === 'maprung' || a === 'mapevery') {
    a === 'maprung' ? mapLadder.toggle(k) : mapLadder.all()
    cityMap.refresh()
  } else if (a === 'mapwhole') {
    // One button: the whole city, and back to where he stands.
    if ($('#city').dataset.back) cityMap.centre(p)
    else cityMap.zoom(0)
    return true
  } else if (a === 'filter') {
    if (mapOn.has(k)) mapOn.delete(k)
    else mapOn.add(k)
  } else if (a === 'solo') mapOn = new Set([k])
  else if (a === 'mapfocus') {
    const e = cityMap.focus(k)
    if (!e) return true
    mapCard(e)
    if (!desk) mapDrawer(false), document.body.classList.remove('mapUnder')
    $('#mapList .sel')?.classList.remove('sel')
    $('#mapList [data-key="' + k + '"]')?.classList.add('sel')
    return true
  } else if (a === 'mapwalk') {
    const e = cityMap.list.find((q) => q.key === k)
    if (e) travel(e.n?.via || e.n?.arrival ? e.n : { x: e.x, z: e.z })
    return true
  } else if (a === 'mapclear') {
    cityMap.clear()
    mapCard(null)
    if (grand() && mapLadder.only === 'errand' && !desk) chores.under() // (back to the list he came from)
    return true
  } else if (a === 'mapme') {
    cityMap.centre(p)
    return true
  } else if (a === 'mapall') {
    mapAll = !mapAll
    cityMap.clear()
    mapCard(null)
    cityMap.refresh()
  } else if (a === 'drawer') {
    // (The errands' list put away: the kinds he had chosen are back.)
    if (grand() && document.body.classList.contains('mapUnder') && mapLadder.only === 'errand') mapLadder.just(null), cityMap.refresh(), mapSync()
    document.body.classList.remove('mapUnder')
    mapDrawer()
    return true
  } else return false
  mapSync()
  return true
}
