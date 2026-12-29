// M3 (W3): getting about between Rome and Ostia, and Ostia's own basics: the two quays and the ride (barge.js), who
// stands about in Ostia and what they say, its stall and its bank, the name of each part as he walks into it, and
// carrying on to a goal in the other place. main.js calls the hooks at the end; the words are in quests/text-ostia.js.
import { regions, regionOf, artOf } from '../map/regions.js'
import './ostia-view.js' // with the rest of the game, so that only the models are left to fetch (regions.js artOf)
import { distance, walkable } from '../city/world.js'
import { PLACES, PROPS } from './ostia.js'
import { QUAYS, SEEN, SHOTS, canRide, firstRide, markRide, wayTo, worldName, worldOf } from './barge.js'
import { bargeFilm, folk, moored } from './barge-view.js'
import { places } from '../game/registry.js'
import { spots } from '../quests/quest-cast.js'
import { importsHtml } from '../ui/workshop-view.js'
import { items, coins, salePrice, trade } from '../game/game.js'
import { text } from '../../quests/text-ostia.js'

export const METALS = ['copper', 'tin', 'bloom']
const NEAR = 4.6 // metres: the button at the quay, a stall or a neighbour
export function abroad({ s, p, view, notices, save, change, hud, notify, sound, display, close, btn, actions, row, speak, panel, stop, travel, cross, bank, busy, goal, more = [] }) {
  const film = bargeFilm({ s, view, sound })
  let riding = false,
    sailing = null, // the ride whose film hides the download
    onward = null, // { dest, key }: where he was going when the barge got in the way
    crew = null, // { world, figures: Map id -> mesh, barge }
    said = {} // how often each neighbour has been asked

  // ---- Fetching Ostia ----
  // Ten megabytes, so only for a player who looks like going: near the quay, talking to the bargeman, with a goal down
  // there, or who has been before. Then it is early enough that the ride never waits, and that a tab left open while a
  // new build goes out still has its own models.
  let looked = 2 // seconds to the next look
  function fetchArt() {
    artOf(regions.ostia, 60000).catch(() => (looked = 30))
  }
  function ahead(dt) {
    if ((looked -= dt) > 0) return
    looked = 1
    if (worldOf(p) === 'ostia' || !canRide(s)) return
    const to = goal()
    if (Object.values(SEEN).some((k) => s.flags?.[k]) || distance(p, QUAYS.rome) < 90 || (Number.isFinite(to?.x) && worldOf(to) === 'ostia')) {
      looked = Infinity
      fetchArt()
    }
  }

  // ---- What there is to walk up to in each world ----
  // { id, name, x, z (where he stands), face: { x, z }, prompt, open() }
  const quaySpot = (world) => {
    const q = QUAYS[world]
    return { id: q.id, name: text.quay[world].name, x: q.x, z: q.z, face: q.man, prompt: text.quay[world].prompt, open: card }
  }
  const person = (id, o) => {
    const at = PLACES[o.where],
      stall = PROPS.find((q) => q.k === { trade: 'stallMetal', bank: 'stallBank' }[o.kind])
    // Neighbours stand on their spot and he a step off; behind a stall the town's own keeper is drawn already.
    const stand = stall ? at : beside(at)
    return { id, name: o.kind === 'talk' ? o.name : PLACES[o.where].name, x: stand.x, z: stand.z, face: stall || at, figure: stall ? null : o.figure, prompt: { trade: 'See the metal', bank: 'Open the bank' }[o.kind] || 'Talk to ' + o.name, open: () => open(id) }
  }
  function beside({ x, z }) {
    // The side with the most open ground round it, so the camera has room for the two of them.
    let best = { x, z },
      most = 0
    for (const [u, v] of [[-1, 1], [1, 1], [0, 2], [-2, 0], [2, 0], [0, -2], [1, -1], [-1, -1]]) {
      if (!walkable(x + u, z + v)) continue
      let n = 0
      for (let i = -4; i <= 4; i++) for (let j = -4; j <= 4; j++) n += walkable(x + u * 2 + i, z + v * 2 + j)
      if (n > most) (most = n), (best = { x: x + u, z: z + v })
    }
    return best
  }
  // (Ostia's is made on the first visit: asking what is open ground there works out its whole plan.)
  let ostia = null
  const lists = {
    rome: [quaySpot('rome'), ...more], // (the quay stays first: over())
    get ostia() {
      return (ostia ??= [quaySpot('ostia'), ...Object.entries(text.people).map(([id, o]) => person(id, o))])
    },
  }
  const here = () => lists[worldOf(p)] || []
  const shown = () => here().filter((q) => !q.hidden?.()) // (hidden: nobody to talk to there just now)
  const find = (id) => here().find((q) => q.id === id)
  // The camera can frame them as it frames Rome's people (view.js frameTalk).
  for (const [id, at] of [...Object.values(QUAYS).map((q) => [q.id, { ...q.man, name: text.quay[q.world].name }]), ...Object.entries(text.people).map(([id, o]) => [id, PLACES[o.where]])]) {
    places[id] ??= { id, name: at.name, x: at.x, z: at.z }
    spots[id] ??= { [id]: { dx: 0, dz: 0 } }
  }

  // ---- The figures ----
  function muster() {
    const world = worldOf(p)
    if (crew?.world === world) return
    crew = { world, figures: new Map(), barge: null }
    const put = (id, look, at) => {
      const m = folk(look)
      view.add(m, at)
      m.position.set(at.x, 0.05, at.z)
      crew.figures.set(id, m)
      return m
    }
    const q = QUAYS[world]
    put(q.id, 'nonius', q.man).rotation.y = Math.atan2(q.x - q.man.x, q.z - q.man.z)
    if (world === 'rome') crew.barge = view.add(moored(q.barge), q.barge)
    for (const o of lists[world]) if (o.figure) put(o.id, o.figure, o.face).rotation.y = Math.atan2(o.x - o.face.x, o.z - o.face.z)
  }
  function gather(on) {
    // Rome is kept while he is away, so its bargeman and barge are too; the film brings its own.
    const q = lists.rome[0]
    if (crew?.world !== 'rome') return
    crew.barge.visible = on
    crew.figures.get(q.id).visible = on
  }

  // ---- The card at the quay, and the ride ----
  function card() {
    const world = worldOf(p),
      way = wayTo(world === 'rome' ? 'ostia' : 'rome'),
      c = text.card[way],
      who = text.bargeman.name + ' · ' + text.bargeman.role
    if (busy()) return notify(text.busy)
    display(QUAYS[world].id, text.quay[world].name, '')
    view.frameTalk?.(QUAYS[world].id, p)
    if (world === 'rome' && !canRide(s)) return speak(panel, [text.card.shut], who, text.quay.rome.name, btn(text.card.stay, 'close', true), 'water', -1)
    if (world === 'rome') fetchArt()
    const plan = '<p class="fare">' + c.facts + (onward ? ' ' + text.card.onward(onward.dest.name || 'where he was going') : '') + '</p>'
    speak(panel, [c.line], who, c.title, btn(c.go, 'aboard', true) + btn(text.card.stay, 'close'), 'water', -1)
    panel.querySelector('.answers')?.insertAdjacentHTML('beforebegin', plan)
  }
  async function ride() {
    if (riding) return false
    const from = worldOf(p),
      to = from === 'rome' ? 'ostia' : 'rome',
      way = wayTo(to)
    if (from === 'rome' && !canRide(s)) return card(), false
    if (busy()) return notify(text.busy), false
    riding = true
    const next = onward
    onward = null
    let ok = false
    try {
      close()
      stop()
      const first = firstRide(s, way)
      let seen = ''
      const show = async (list, title) => {
        gather(false)
        try {
          return await film.play(list, title)
        } finally {
          gather(true)
        }
      }
      if (first && way === 'down') {
        // The film hides the download. If that fails outright there is no point in setting off.
        // (Of this ride: by the time it fails he may be in the film of another.)
        const mine = (sailing = {})
        artOf(regions.ostia, 60000).catch(() => sailing === mine && film.stop('failed'))
        seen = await show(SHOTS.down.filter((q) => q.world === 'rome'), text.film.title)
      }
      sailing = null
      if (seen !== 'failed') ok = await cross(to, QUAYS[to], { line: text.crossing[way], hold: first ? 0 : 2600, quiet: true })
      if (!ok) return void notify(regions.ostia.stale ? text.stale : text.failed[from], 5000)
      markRide(s, way)
      save()
      muster()
      if (first && seen !== 'skip') await show(way === 'down' ? SHOTS.down.filter((q) => q.world !== 'rome') : SHOTS.up, way === 'down' ? text.film.title : text.home.title)
      last = '' // name the place he has come to
    } finally {
      riding = false
      sailing = null
      if (!ok) onward = next
    }
    hud()
    if (next) travel(next.dest, next.key)
    return ok
  }

  // ---- Neighbours, the stall and the bank ----
  const buys = id => id === 'ostia-clerk' && s.unlocks.includes('water-buyer')
  function open(id) {
    const o = text.people[id]
    view.frameTalk?.(id, p)
    if (o.kind === 'bank') return bank()
    const line = o.lines[(said[id] = (said[id] ?? -1) + 1) % o.lines.length]
    if (o.kind === 'trade') return display(id, 'The metal seller', '<small>' + o.name + '</small><p>“' + line + '”</p>' + importsHtml(s, { row, btn }, { only: METALS, title: 'Copper, tin and iron', note: 'For the Velabrum forge. The same price as Titus asks, without Titus.' }))
    if (buys(id)) {
      const list = Object.entries(s.bag).filter(([, n]) => n).map(([k, n]) =>
        row(k, items[k][0] + ' × ' + n, '', btn('Sell · ' + coins(salePrice(s, k)), 'sellPort ' + k), k))
      return display(id, o.name, '<p>“What have you brought me?”</p>' + (list.join('') || '<small>Your bag is empty.</small>') + actions(btn('Farewell', 'close')))
    }
    display(id, o.name, '')
    speak(panel, [line], o.name + ' · ' + o.role, 'Ostia', btn('Farewell', 'close', true), '', -1)
  }

  // ---- Names of places ----
  const el = document.createElement('div')
  el.id = 'placeCard'
  el.hidden = true
  el.setAttribute('role', 'status')
  document.body.append(el)
  let last = '',
    held = 0,
    was = '',
    landed = ''
  function name(dt) {
    const region = regionOf(p)
    if (!region) return void ((last = was = landed = ''), notices.drop('place'))
    const now = region.district(p.x, p.z)
    if (now !== was) (was = now), (held = 0)
    held += dt
    if (now === last || held < 0.6) return
    last = now
    const first = landed !== region.id
    landed = region.id
    const sub = text.districts[now]
    if (!first && !sub) return
    notices.push({
      id: 'place',
      secs: first ? 4.5 : 3.4,
      valid: () => regionOf(p) === region && (first || was === now),
      show() {
        el.innerHTML = first ? '<b>' + region.name + '</b><i>' + text.arrived.small + '</i>' : '<b>' + now.replace(region.name + ' · ', '').replace(/^the /i, 'The ') + '</b><i>' + sub + '</i>'
        el.hidden = false
      },
      hide: () => (el.hidden = true),
      cover: () => (el.hidden = true), // a panel or a story card is open
    })
  }

  return {
    get riding() {
      return riding
    },
    film,
    ride,
    card,
    spots: here,
    // One of the walk-up spots within reach, nearest first.
    near() {
      if (riding) return null
      let best = null
      for (const q of shown()) if (distance(p, q) < (best ? distance(p, best) : NEAR)) best = q
      return best
    },
    // main.js travel(): where he must walk for `dest`. A goal in the other place becomes this one's quay, and is kept
    // for the far side; a marked place of this world opens when he gets there.
    over(dest, key = null) {
      if (!dest) return dest
      if (dest.via) return this.over(dest.via, key)
      const mine = here(),
        known = dest.id && mine.find((q) => q.id === dest.id)
      const quay = mine[0]
      if (Number.isFinite(dest.x) && worldOf(dest) !== worldOf(p)) {
        onward = { dest, key }
        return stopAt(quay)
      }
      if (known !== quay) onward = null
      if (dest.arrival) return dest
      if (known) return stopAt(known)
      // (A mark of a region's map is a spot on the ground: route() knows only Rome's ids.)
      return dest.id && regionOf(dest) ? { name: dest.name, x: dest.x, z: dest.z } : dest
    },
    // A tap on somebody, or on the barge.
    pick(x, y) {
      let best = null,
        least = 30
      for (const q of shown()) {
        const at = q.face
        if (distance(p, at) > 60) continue
        for (const h of [0.6, 1.4]) {
          const [u, v, z] = view.screen(at, h),
            d = Math.hypot(x - u, y - v)
          if (z > 0 && z < 1 && d < least) (least = d), (best = q)
        }
      }
      return best
    },
    handle(a, k, page) {
      if (a === 'sellPort') {
        if (buys(page) && Object.hasOwn(items, k) && s.bag[k] && change(() => trade(s, k))) open(page)
      } else if (a === 'aboard') ride()
      else if (a === 'spot') find(k)?.open()
      else if (a === 'abroad') travel(find(k) || QUAYS[k] || (PLACES[k] ? { x: PLACES[k].x, z: PLACES[k].z } : null))
      else return false
      return true
    },
    provision: (k) => METALS.includes(k),
    reopen: open,
    // Every frame of the street.
    frame(dt) {
      muster()
      name(dt)
      ahead(dt)
      const q = crew.figures
      for (const o of here()) {
        const m = q.get(o.id)
        if (!m) continue
        const d = distance(p, m.position)
        m.visible = d < 90
        if (d < 5 && d > 0.2) {
          const want = Math.atan2(p.x - m.position.x, p.z - m.position.z),
            turn = Math.atan2(Math.sin(want - m.rotation.y), Math.cos(want - m.rotation.y))
          m.rotation.y += turn * (1 - Math.exp(-dt * 5))
        }
      }
      if (crew.barge) crew.barge.visible = distance(p, crew.barge.position) < 260
    },
  }
  function stopAt(q) {
    return {
      name: q.name,
      x: q.x,
      z: q.z,
      arrival() {
        view.face({ x: q.face.x, z: q.face.z }, p)
        q.open()
      },
    }
  }
}
export { worldName }
