// Litters for hire: the bearers' two stands, where they carry him, what it costs, when they won't, and the ride. He walks
// up and talks (abroad.js has the spots), taps a place and pays. ink2-view.js draws the stands. Nothing is kept in the save.
import { MAP } from '../map/extent.js'
import { distance, nearest } from '../city/world.js'
import { regionOf } from '../map/regions.js'
import { isOpen } from '../buildings/gates.js'
import { beginner } from '../game/tutorial.js'
import { coins, money, pay } from '../game/game.js'
import { places } from '../game/registry.js'
import { spots as cast } from '../quests/quest-cast.js'
import { ink2Places } from '../../quests/ink-and-wax.js'
import { text, cast as names } from '../../quests/text-ink2.js'
import { text as slice } from '../../quests/text-slice.js'

const T = text.bearers.stand
// (Read off the bigger map; the smaller one takes the nearest open ground.)
const at = (x, z) => (MAP.version === 2 ? { x, z } : nearest({ x: x / 1.25, z: z / 1.25 }))
// x, z: where he stands. The bearer who speaks is a step off. The depot across the Tiber is ours (FACTS.md, castraLecticariorum).
export const STANDS = {
  palatine: { id: 'litters-palatine', name: 'Palatine slope', title: ink2Places['litter-rank'].name, who: 'bithus', x: ink2Places['litter-rank'].x, z: ink2Places['litter-rank'].z },
  tiber: { id: 'litters-tiber', name: 'Trans Tiberim', title: 'The litters in Trans Tiberim', who: 'dexter', ...at(-436, 268) },
}
const BEARER = { dx: -1.6, dz: -1.4 }
// Where they set him down: open ground beside a street, clear of every story's places and every fight (tests/litters.test.js).
export const STOPS = {
  forum: { name: 'The Forum', ...at(-4, 34) },
  circus: { name: 'Circus Maximus', ...at(27, 360) },
  campus: { name: 'Campus Martius', ...at(-406, -648) },
  harbour: { name: 'River harbour', ...at(-222, 102) },
  ...STANDS,
}
export const litterFare = (d) => (d > 800 ? 2 : 1) // denarii, by the straight line
// What can be had from here: never a place of the quest he follows, and not where he already is.
export const offers = (p) =>
  Object.entries(STOPS).map(([id, o]) => ({ ...o, id, fare: litterFare(distance(p, o)) })).filter((o) => distance(p, o) > 60)
export const standLine = (s) => T.pin[+isOpen(s, 'litters')]

// Story steps that are the way itself, or where he has his arms full: a chase, a trail, somebody to lead, a jar.
export const ON_FOOT = {
  post: ['map', 'follow', 'rescue', 'hill', 'run', 'river'],
  breakfast: ['carry'],
  saturn: ['runner'],
  feud: ['axle'],
  water: ['guide', 'weigh', 'copy', 'tracks', 'load', 'crane', 'settle'],
  widow: ['follow', 'nose', 'seats', 'avenue', 'wheels', 'clapping', 'wax'],
  jupiter: ['trail', 'dip', 'arch', 'foot', 'lip', 'seal', 'proof'],
  beans: ['trail', 'rinse', 'drips'],
  horse: ['run', 'track', 'stew', 'lead'],
  baths: ['chase', 'trail', 'pool', 'yard', 'home'],
  wall: ['fees'],
  hands: ['trail', 'lead', 'crowd'],
}
// Why there is no ride now, or ''. step: of the old quest he follows; trip: of the story (stories/runtime.js).
export function refusal(s, p, { step, trip, busy } = {}) {
  if (beginner(s)) return 'day'
  if (regionOf(p)) return 'away'
  if (!isOpen(s, 'litters')) return 'shut'
  if (busy || s.bath?.inside) return 'busy'
  if (step?.carry || step?.walkIn || trip?.led || ON_FOOT[trip?.story]?.includes(trip?.step)) return 'hands'
  return ''
}
// What a named bearer says on the way. (One of them counts out three denarii: not on a short ride.)
export function bark(fare, random = Math.random) {
  const pick = (list) => list[Math.floor(random() * list.length)]
  const [who, list] = pick(Object.entries(text.bearers.litterBarks))
  return names[who].name + ': ' + pick(fare > 1 ? list : list.filter((line) => !/^Three denarii/.test(line)))
}

export function litterStage({ s, p, save, hud, notify, sound, display, close, btn, speak, panel, view, step, trip, busy, hop }) {
  let riding = false,
    asked = 0
  const why = () => refusal(s, p, { step: step(), trip: trip(), busy: busy() })
  const near = () => Object.values(STANDS).find((o) => distance(p, o) < 6)
  function open(o) {
    const no = why(),
      say = no === 'shut' ? T.shut[o.who] : no ? T[no] : T.open[o.who][asked++ % T.open[o.who].length]
    if (!say) return
    if (no === 'busy') return notify(say)
    display(o.id, o.title, '')
    view.frameTalk?.(o.id, p)
    const list = no ? [] : offers(p).map((q) => btn(q.name + '<small>' + coins(q.fare * 16) + '</small>', 'litter ' + q.id))
    speak(panel, [say], names[o.who].name + ' · bearer', o.title, list.join('') + btn(T.stay, 'close', !!no), no ? '' : 'litters', -1)
  }
  // The fare is taken once, when they have set him down: a ride that comes to nothing costs nothing.
  async function ride(id) {
    const o = near() && offers(p).find((q) => q.id === id)
    if (riding || !o) return false
    const no = why()
    if (no) return open(near()), false
    if (money(s) < o.fare * 16) return notify(slice.wiring.litter.broke), false
    riding = true
    try {
      close()
      sound([262, 330])
      if (!(await hop({ x: o.x, z: o.z }, o.name, T.way))) return notify(T.failed), false
      pay(s, -o.fare * 16)
      save()
      hud()
      notify(bark(o.fare), 5200)
      return true
    } finally {
      riding = false
    }
  }
  const spots = Object.values(STANDS).map((o) => {
    places[o.id] ??= { id: o.id, name: o.title, x: o.x, z: o.z }
    cast[o.id] ??= { [o.who]: BEARER } // the camera frames them as it frames Rome's people (view.js frameTalk)
    // Not on the First Day, and not while an old quest has its own scene at the stand.
    const hidden = () => beginner(s) || (o === STANDS.palatine && step()?.at === 'litter-rank')
    return { id: o.id, name: o.title, x: o.x, z: o.z, face: { x: o.x + BEARER.dx, z: o.z + BEARER.dz }, prompt: T.prompt, hidden, open: () => open(o) }
  })
  return { spots, ride }
}
