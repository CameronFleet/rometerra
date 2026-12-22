// The bankers' tables before the shops of the Basilica Aemilia: one piece, `tables`. Three at work, one shut. Measures: D in gallery/plan/mensae.js.
import * as K from '../kit/forum.js'
import { lamp, C } from '../kit/parts.js'
import { D } from '../gallery/plan/mensae.js'
const near = (b) => b.level === 2, WOOD = 0x6d3c24, IRON = 0x5a5652
const chest = (b, x, z, open) => b.at(x, 0, z, () => { b.box(0, 0, 0, 0.5, 0.36, 0.36, WOOD, 'fblrt'); if (near(b)) for (const s of [-1, 1]) b.box(s * 0.16, 0, 0, 0.05, 0.38, 0.38, IRON, 'flrt') })
function tables(b) {
  const L = b.level, who = [
    { what: 'coins', cloth: 0x2f6a72, man: { tunic: 0xd9892f, cloak: 0x34506a, skin: 0x8d4832, hair: 0x1d1210 } },
    { what: 'books', cloth: 0x9c3a2c, man: { long: true, tunic: 0xe9dcc2, cloak: 0x7a3a4a, hair: 0x8a8178, board: true } },
    { what: 'coins', cloth: 0xc99544, man: { tunic: 0x5f7a4a, cloak: 0x8a4a34, hair: 0x4a2a18 } },
    { what: 'shut', cloth: 0x7d6a58 },
  ]
  D.xs.forEach((x, i) => b.at(x, 0, 0, () => {
    const w = who[i]; b.at(0, 0, D.z, () => K.moneyTable(b, { w: D.w, d: D.d, h: D.h, what: w.what, cloth: w.cloth }))
    if (w.man) { if (L) b.box(0, 0, D.seat, 0.5, 0.44, 0.4, WOOD, near(b) ? 'fblrt' : 'blt'); b.at(0, 0, D.seat, () => K.person(b, { sit: true, ...w.man }), i === 2 ? 0.35 : 0) }
    else if (L) b.at(0, 0, D.seat, () => { b.at(0.15, 0.2, 0, () => b.box(0, -0.2, 0, 0.5, 0.42, 0.4, WOOD, 'fblrtd'), 0.4, 1, 0, 1.57); if (near(b)) for (const [p, q] of [[-0.5, 0.5], [-0.62, 0.72], [0.1, 1.18]]) b.at(p, 0.002, q + 0.2, () => b.lathe([[0.05, 0], [0.05, 0.015], [0, 0.015]], 6, 0xcfd2cc)) }) // the stool knocked over, coins on the ground
    if (L && i !== 3) chest(b, i % 2 ? -0.52 : 0.52, -0.42)
    if (i === 0 || i === 2) { if (L) b.at(-0.58, D.h, D.z - 0.18, () => { b.lathe([[0.07, 0], [0.03, 0.04], [0.03, 0.2], [0.1, 0.24], [0, 0.26]], near(b) ? 6 : 4, 0x8a5a2c); b.lit(1.5, () => b.at(0, 0.25, 0, () => b.lathe([[0.03, 0], [0.045, 0.05], [0, 0.16]], 4, C.flame))) }); lamp(b, x - 0.58, D.h + 0.4, D.z - 0.18, 4, 0.7) }
  }))
}
export default {
  id: 'mensae', kind: 'grand', name: 'Bankers’ tables', sub: 'North side of the Forum, before the Basilica Aemilia, 49 BC',
  notes: [
    { kind: 'known', text: 'Bankers and money changers had their shops on this side of the Forum. People called the place “by the new shops”. The “old shops” were opposite.' },
    { kind: 'known', text: 'Butchers were here first. Before 310 BC they had to go, and the bankers moved in. A writer of Cicero’s time said the Forum grew more dignified.' },
    { kind: 'known', text: 'Cicero jokes about people who can’t stand the sun by the new shops, and move across to the shady side.' },
    { kind: 'guessed', text: 'Tables in the open. The Basilica behind was being rebuilt from about 54 BC, so nobody knows whether the old shops still stood in January 49 BC. Scales and tablets are guesses too.' },
    { kind: 'guessed', text: 'The covered table. In January 49 BC many rich Romans fled the city, so one of our bankers has gone too.' },
  ],
  pieces: { tables: { w: 14, d: 2.4, h: 2, cell: 0.09, reach: 5, draw: tables } },
}
