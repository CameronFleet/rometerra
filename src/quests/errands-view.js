// The errands on the screen: the list under the city map, the card of one (what to do, what to bring, Track) and, where there is no map of
// Rome to put them on (Ostia), a page of their own. errands.js says what there is; main.js hands over the map.
import { errands } from './errands.js'
import { items, recipes } from '../game/game.js'
import { sites, distance } from '../city/world.js'

export function errandsView({ s, p, btn, actions, needs, needsOf, display, menu, map, abroad, showing, solo, drawer, card: show, now = () => ({}) }) {
  const mark = { story: '!', job: 'd', task: '?' }
  const all = () => errands(s, p, now()) // (now: what stands on his line instead of any of these, errands.js)
  const far = (e) => (e.wait > 0 ? 'in ' + (e.wait > 90 ? Math.round(e.wait / 60) + ' min' : Math.ceil(e.wait) + ' s') : abroad() ? 'in Rome' : Math.round(distance(e.at, p)) + ' m')
  // Nearest first; what must wait comes last.
  const list = (some, lead = true) =>
    (!lead ? '' : '<p class="erT">' + some.length + ' stories, odd jobs and contracts, ' + (abroad() ? 'all of them in Rome' : 'nearest first') + '</p>') +
    [...some].sort((a, b) => (a.wait > 0) - (b.wait > 0) || distance(a.at, p) - distance(b.at, p)).map((e) => '<button class="er ' + e.kind + (e.on ? ' on' : '') + '" data-act="errand ' + e.id + '"><i aria-hidden="true">' + mark[e.kind] + '</i><span>' + e.name + '<small>' + e.sub + '</small></span><em>' + far(e) + '</em></button>').join('') +
    (lead ? '<p class="erT">You have helped with ' + s.helped + (s.helped === 1 ? ' street event' : ' street events') + '. Every third pays 15 denarii.</p>' : '')
  const things = (o) => Object.entries(o).map(([k, n]) => n + ' × ' + items[k][0]).join(' · ')
  const place = (id) => btn(sites[id].name, 'go ' + id)
  // `head`: false on a page, which has the name over it already.
  const card = (e, head = true) =>
    '<div class="erW">' + (head ? '<strong>' + e.name + '</strong>' : '') + '<small>' + e.sub + ' · ' + far(e) + '</small><p>' + e.text + '</p><div class="erC">' +
    (e.past.length ? '<details><summary>' + e.past.length + (e.past.length === 1 ? ' step' : ' steps') + ' done</summary><p>' + e.past.map((t) => '✓ ' + t).join('<br>') + '</p></details>' : '') +
    (Object.keys(e.need).length ? actions(needs(e.need)) : '') +
    (e.made || []).map(([k, recipe]) => '<details><summary>' + items[k][0] + ' · ' + things(recipe) + '</summary>' + actions([...new Set([...Object.keys(recipe).map(needsOf), needsOf(k)])].map(place).join('')) + '</details>').join('') +
    actions((e.on ? btn('Untrack', 'untrack') : btn(e.track ? 'Track' : 'Show the way', e.track || e.go, true, !(e.wait > 0))) + e.more.map(([label, act]) => btn(label, act)).join('')) + '</div></div>'
  // On a phone the list lies under the map, which stays in reach above it.
  function under() {
    const on = !!map()?.skin && showing() === 'errand'
    document.body.classList.toggle('mapUnder', on)
    if (on) {
      drawer(true)
      const m = map(), side = document.querySelector('#mapSide')
      if (innerWidth < 721) m.zoomTo(1.15, { x: p.x, z: p.z + side.offsetHeight / 2 / 1.15 })
    }
  }
  function open(id) {
    const e = id && all().find((q) => q.id === id)
    if (abroad()) {
      e ? display('errand', e.name, card(e, false) + actions(btn('All errands', 'errands'))) : display('errands', 'Errands', list(all()))
      return true
    }
    if (!map()) menu('Map')
    solo('errand')
    if (!e) return map().skin ? under() : drawer(true), true
    const it = map().list.find((q) => q.errand?.id === id)
    if (!it) return true
    document.body.classList.remove('mapUnder')
    if (innerWidth < 721 || !document.body.classList.contains('mapDrawer')) drawer(false)
    map().focus(it.key)
    show(it)
    return true
  }
  return {
    list,
    card,
    near: () => (abroad() ? null : all().filter((e) => !(e.wait > 0) && !e.on)), // (nearest first)
    count: () => all().filter((e) => !(e.wait > 0)).length,
    under,
    mapped: () => !abroad() && all().some((e) => e.on), // he follows an errand: it is shown on the map
    now: () => { const e = all().find((q) => q.on); return !!e && open(e.id) },
    act: (a, k) => (a === 'errands' ? open() : a === 'errand' ? open(k) : false),
  }
}
