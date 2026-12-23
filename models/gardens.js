// The hard parts of the gardens, as pieces. Drawn in kit/gardens.js, laid out in gallery/plan/gardens.js.
import * as G from '../kit/gardens.js'
import { house } from '../kit/garden-house.js'
const T = (w, d, draw, ground = 0.35, strength = 0.7) => ({ w, d, draw, ground, strength })
export default {
  id: 'gardens', kind: 'street', name: 'Gardens', sub: 'Terraces, water, walls and seats for the gardens of the rich',
  notes: [
    { kind: 'known', text: 'Rich Romans laid out gardens round the city from about 60 BC. Ancient writers name them; what stood in most of them is hardly known.' },
    { kind: 'likely', text: 'Terraces, colonnades, pools, statues and shaded walks: the parts are those of villas dug up in Italy and of gardens painted on walls.' },
    { kind: 'guessed', text: 'Every plan, and which of the parts stood where. Most of these gardens are later than 49 BC.' },
  ],
  pieces: {
    lawn: T(6, 6, G.lawn, 0, 0), gravel: T(6, 6, G.gravel, 0, 0), flags: T(6, 6, G.flags, 0, 0), earth: T(6, 6, G.earth, 0, 0),
    wall: T(5, 0.9, G.wall), low: T(5, 0.6, G.low), boxhedge: T(5, 0.8, G.boxhedge, 0.35, 0.5), rail: T(5, 0.3, G.rail), retain: T(5, 1, G.retain(false)), retainN: T(5, 1, G.retain(true)), flight: T(4.8, 3.3, G.flight),
    pool: T(5, 4, G.pool, 0.3), poolend: T(1, 4, G.poolend, 0.3), basin: T(4.4, 4.4, G.basin), statue: T(1, 1, G.statue('toga')), lady: T(1, 1, G.statue('lady')), hero: T(1, 1, G.statue('hero')),
    urn: T(1, 1, G.urn), bench: T(2.2, 0.6, G.bench), seat: T(6, 3, G.seat), table: T(1.4, 1.4, G.table), gate: T(6, 1.2, G.gate), pavilion: T(7, 7, G.pavilion), stoa: T(5, 4.8, G.stoa), stoaend: T(0.4, 4.4, G.stoaend),
    bay: T(4.4, 6, G.bay('water')), bayFigure: T(4.4, 6, G.bay('figure')),
    tholos: T(7.6, 7.6, G.tholos), exedra: T(23.4, 12, G.exedra),
    longwall: T(10, 0.9, G.longwall), dome: T(24, 21, G.dome), tower: T(8.6, 8.6, G.tower), obelisk: T(3, 3, G.obelisk), auditorium: T(11, 24.4, G.auditorium), villa: T(18, 11, G.villa), guard: T(1, 1, G.guard), house: T(22.8, 12.6, house), footing: T(5, 0.6, G.footing),
    gardener: T(1, 1, G.gardener), waterer: T(1, 1, G.waterer), reader: T(1, 1, G.reader),
  },
}
