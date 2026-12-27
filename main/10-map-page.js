// Round 13: the full-screen city map. Filters with counts and a searchable
// list in a sidebar (a drawer on phones); the chart itself is map.js cityChart.
let cityMap = null,
  mapOn = null,
  mapQuery = '',
  mapAll = false, // a beginner asked for the whole map
  mapSearchTimer
const mapDefaults = () => new Set(filters.map((f) => f.key).filter((k) => k !== 'minor'))
function unmountMap() {
  if (!cityMap) return
  cityMap.destroy()
  cityMap = null
  document.body.classList.remove('mapOpen', 'mapDrawer', 'mapUnder')
}
const mapDot = (f) => '<i style="--c:' + (filters.find((q) => q.key === f)?.color || '#888') + '"></i>'
const walkAct = (e) => (e.act === 'waypoint' ? 'mapwalk ' + e.key : e.act)
const metres = (e) => Math.round(distance(p, e)) + ' m'
// The First Day's map: where the round goes and nothing else, until he asks for the rest.
const mapShort = () => beginner(s) && !mapAll
const dayPlaces = ['flavia', 'gaius', 'baths', 'capitol']
// (With them, on the bigger map, the few great places nearest to him: he lives among them.)
const dayOnly = (e) => e.key?.startsWith('extra:story:') || ['goal', 'extra:m1:show', 'extra:home'].includes(e.key) || dayPlaces.includes(e.n?.id) || greatNearby(p, 5).includes(e.n?.id)
// The bigger city's map: names on the map itself, and one sheet to look things up in. `mapLadder.only`: the one kind of thing
// shown, when he asks for one (rivals, say).
const grand = () => !!PLAN && !view.region
const mapLadder = ladder()
const mapGroup = (e) => (e.f === 'water' ? 'hill' : e.f)
function grandFilters(el) {
  const has = new Set(cityMap.list.map(mapGroup))
  el.innerHTML = [['', 'Everything'], ...mapKinds.filter(([k]) => has.has(k))].map(([k, label]) => '<button class="chip" data-act="mapkind ' + k + '" aria-pressed="' + ((mapLadder.only || '') === k) + '">' + label + '</button>').join('')
  showRungs($('#mapLadder'), mapLadder)
}
function grandList(el) {
  const q = mapQuery.trim()
  let html = ''
  if (mapLadder.only === 'errand' && !q) return void (el.innerHTML = chores.list(cityMap.list.filter((e) => e.errand).map((e) => e.errand)))
  // (A search finds the place or the person first, then what there is to do there.)
  for (const [kind, label] of q ? [...mapKinds].sort((a, b) => (a[0] === 'errand') - (b[0] === 'errand')) : mapKinds) {
    if (mapLadder.only && !q && mapLadder.only !== kind && !(mapLadder.only === 'training' && kind === 'rival')) continue
    if (!mapLadder.only && !q && kind === 'minor') continue
    const group = cityMap.list.filter((e) => mapGroup(e) === kind && matches(e, q))
    if (!group.length) continue
    group.sort((a, b) => (kind === 'quest' ? a.pri - b.pri : 0) || distance(p, a) - distance(p, b))
    const some = group.slice(0, mapLadder.only || q ? 60 : kind === 'quest' ? 12 : 8)
    html += '<h3>' + label + '</h3>' + some.map((e) => '<button class="place" data-key="' + e.key + '" data-act="mapfocus ' + e.key + '"><strong>' + e.name + '</strong><small>' + (e.sub && e.sub !== 'Landmark' ? e.sub + ' · ' : '') + metres(e) + '</small></button>').join('') +
      (group.length > some.length ? (mapLadder.only || q ? '<p class="more">The nearest ' + some.length + ' of ' + group.length + '</p>' : '<button class="all" data-act="mapkind ' + kind + '">All ' + group.length + '</button>') : '')
  }
  if (!q && !mapLadder.only && !beginner(s)) html = '<button class="all" data-act="abroad ' + QUAYS.rome.id + '">' + ostiaText.other.rome + '</button>' + html
  if (beginner(s) && !mapAll) html += '<button class="all" data-act="mapall">Show everybody in the city</button>'
  el.innerHTML = html || '<p class="more">Nothing matches “' + q.replace(/</g, '') + '”</p>'
}
function grandCard(el, n) {
  if (n.story) return void (el.innerHTML = storyCard(n))
  if (n.group || n.errand) return void (el.innerHTML = '<button class="mcX" data-act="mapclear" aria-label="Close this card">×</button>' + (n.group ? '<strong>' + n.name + '</strong><div class="erW">' + chores.list(n.group.map((e) => e.errand), false) + '</div>' : chores.card(n.errand)))
  const e = n.key ? n : null
  if (!e || e.act === 'waypoint') waypoint = { x: n.x, z: n.z }
  const line = e ? cardLine(e) : ''
  el.innerHTML = '<button class="mcX" data-act="mapclear" aria-label="Close this card">×</button><strong>' + (e ? e.name : 'Open ground') + '</strong>' + (line ? '<p>' + line + '</p>' : '') +
    '<small>' + (e ? (e.sub && e.sub !== 'Landmark' ? e.sub + ' · ' : '') : district(n.x, n.z) + ' · ') + metres(n) + '</small>' + btn('Show the way', e && e.act !== 'waypoint' ? e.act : 'waypoint', true) +
    (e?.key === 'go:circus' ? btn(race.doorWord(), 'circus door', true) : '') // races
}
function mapFilters() {
  const el = $('#mapFilters')
  if (!el || !cityMap) return
  if (grand()) return grandFilters(el)
  const all = $('#mapAll')
  if (all) {
    all.hidden = !beginner(s)
    all.textContent = mapAll ? 'Only today’s places' : 'Show the whole map'
  }
  if (mapShort()) return void (el.innerHTML = '<p class="more">The places on today’s round. Search, or use “Show the whole map”, for everything else.</p>')
  const counts = filterCounts(cityMap.list)
  el.innerHTML = filters
    .filter((f) => (!optional.has(f.key) && !view.region) || counts[f.key])
    .map((f) => {
      const on = mapOn.has(f.key)
      const angry = f.key === 'rival' ? cityMap.list.filter((e) => e.aggressive).length : 0
      return (
        '<div class="mf' + (on ? ' on' : '') + '"><button class="mfT" data-act="filter ' + f.key + '" aria-pressed="' + on + '">' +
        mapDot(f.key) + '<span>' + f.label + (angry ? ' <em title="Attack on sight">' + angry + ' hostile</em>' : '') + '</span><b>' + counts[f.key] + '</b></button>' +
        '<button class="mfO" data-act="' + (presetFor[f.key] && f.key !== 'quest' ? 'layer ' + presetFor[f.key] : 'solo ' + f.key) + '" aria-label="Show only ' + f.label + '">only</button></div>'
      )
    })
    .join('')
}
function mapList() {
  const el = $('#mapList')
  if (!el || !cityMap) return
  if (grand()) return grandList(el)
  const q = mapQuery.trim()
  const pool = cityMap.list.filter((e) => (q ? matches(e, q) : mapOn.has(e.f)))
  const cap = q ? 40 : 30
  let html = ''
  for (const f of q ? [...filters].sort((a, b) => (a.key === 'errand') - (b.key === 'errand')) : filters) {
    const group = pool.filter((e) => e.f === f.key)
    if (!group.length) continue
    group.sort((a, b) => (f.key === 'quest' ? a.pri - b.pri : 0) || distance(p, a) - distance(p, b))
    const capped = ['trade', 'minor'].includes(f.key) || q ? group.slice(0, cap) : group
    html +=
      '<h3>' + mapDot(f.key) + f.label + '<b>' + group.length + '</b></h3>' +
      capped
        .map(
          (e) =>
            '<div class="mrow' + (cityMap.selected?.key === e.key ? ' sel' : '') + (e.aggressive ? ' hostile' : '') + '" data-key="' + e.key + '"><button class="mname" data-act="mapfocus ' + e.key + '"><span>' + e.name + '<small>' + (e.sub ? e.sub + ' · ' : '') + metres(e) + '</small></span></button>' +
            '<button class="mgo" data-act="' + walkAct(e) + '" aria-label="Show the way to ' + e.name.replace(/"/g, '') + '">Pin</button></div>',
        )
        .join('') +
      (group.length > capped.length ? '<p class="more">' + (group.length - capped.length) + ' more · search or zoom in</p>' : '')
  }
  el.innerHTML = html || '<p class="more">Nothing matches' + (q ? ' “' + q.replace(/</g, '') + '”' : '') + '</p>'
}
let mapShown = null // whose card is open
function mapCard(n) {
  mapShown = n
  if (n) rungsOpen(false)
  if (n && document.body.classList.contains('mapUnder')) document.body.classList.remove('mapUnder'), mapDrawer(false) // (the card takes the place of the list)
  const el = $('#destination')
  if (!el) return
  if (!n) {
    el.hidden = true
    el.innerHTML = ''
    return
  }
  const e = n.key ? n : null
  el.hidden = false
  el.classList.toggle('many', !!n.group)
  if (grand()) return grandCard(el, n)
  if (n.story) return void (el.innerHTML = storyCard(n))
  if (n.errand) return void (el.innerHTML = '<button class="mcX" data-act="mapclear" aria-label="Clear selection">×</button>' + chores.card(n.errand))
  if (!e) waypoint = { x: n.x, z: n.z }
  el.innerHTML =
    '<div class="mcInfo">' + mapDot(e ? e.f : 'landmark') + '<div><strong>' + (e ? e.name : 'Open ground') + '</strong><small>' +
    (e ? (e.sub ? e.sub + ' · ' : '') : district(n.x, n.z) + ' · ') + metres(n) + '</small></div>' +
    '<button class="mcX" data-act="mapclear" aria-label="Clear selection">×</button></div>' +
    btn('Show the way', e ? walkAct(e) : 'waypoint', true)
}
// The story he follows, on its goal's pin: what the line over the bottom bar says.
const storyCard = (e) =>
  '<button class="mcX" data-act="mapclear" aria-label="Close this card">×</button><strong>' + e.story[0] + '</strong><p>' + e.story[1] + '</p><small>' + (e.name && e.name !== e.story[0] ? e.name + ' · ' : '') + metres(e) + '</small><div class="erC">' + actions(btn('Untrack', 'untrack')) + '</div>'
// The map opened by whichever way while he follows a story: its card, with him and the goal in view above it.
function storyOnMap() {
  if (page !== 'Map' || !cityMap || !storyLine() || pickedWay()) return false
  mapOn.add('quest'), mapLadder.reveal('quest'), cityMap.refresh()
  const e = cityMap.list.find((q) => q.key === 'goal' && q.story), el = $('#city')
  if (!e) return false
  const most = (cityMap.view.scale * el.clientWidth) / el.width
  mapSync()
  cityMap.focus(e.key)
  mapCard(e)
  const f = frameBoth(el.clientWidth, el.clientHeight, $('#destination').offsetHeight, p, e, most)
  if (Number.isFinite(f.k) && f.k > 0) cityMap.zoomTo(f.k, f)
  return true
}
function mapSync() {
  mapFilters()
  mapList()
  cityMap?.redraw()
}
