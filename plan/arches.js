// The three great arches: full size, on open ground kept clear of houses. New-city metres; the front (+d/2) faces along yaw. ground = height it stands on.
const en = (s) => 'https://en.wikipedia.org/wiki/' + s, it = (s) => 'https://it.wikipedia.org/wiki/' + s
export const arches = [
  { id: 'arch-titus', name: 'Arch of Titus', x: 225.7, z: 30.1, yaw: 0.77, w: 13.5, d: 4.75, h: 15.4, ground: 1.3, scale: 1, over: 'via-sacra', faces: 'the Colosseum',
    bays: [{ u: 0, wide: 5.36, high: 8.3, carts: true }], real: { size: [13.5, 4.75], height: 15.4, links: [en('Arch_of_Titus'), it('Arco_di_Tito')], note: 'height 15.4 in one, 19.15 in the other' },
    clear: { left: 31, right: 33, limits: 'Temple of Venus and Roma, Basilica of Constantine; only houses had to move' } },
  { id: 'arch-severus', name: 'Arch of Septimius Severus', x: -20.3, z: -41.8, yaw: Math.PI / 2, w: 23.27, d: 11.2, h: 20.88, ground: 0, scale: 1, over: 'open ground at the north-west end of the Forum', faces: 'the Forum square',
    bays: [{ u: 0, wide: 6.77, high: 12.05, carts: false }, { side: 'left', wide: 2.98, high: 7.65, carts: false }, { side: 'right', wide: 2.98, high: 7.65, carts: false }], real: { size: [23.27, 11.2], height: 23, links: [it('Arco_di_Settimio_Severo'), en('Arch_of_Septimius_Severus')], note: 'height 26.42 or 23 on the same page, about 23 in the other, 20.88 in a search extract; bay sizes not found on an opened page; steps kept wheels out' },
    clear: { left: 2.8, right: 4.3, limits: 'Curia and Rostra in front, the street from the Via Flaminia behind' } },
  { id: 'arch-constantine', name: 'Arch of Constantine', x: 250, z: 117, yaw: 0, w: 25.7, d: 10.74, h: 21, ground: 0, scale: 1, over: 'via-sacra', faces: 'the road south between the Palatine and the Caelian',
    bays: [{ u: 0, wide: 6.5, high: 11.5, carts: true }, { side: 'left', wide: 3.4, high: 7.4, carts: false }, { side: 'right', wide: 3.4, high: 7.4, carts: false }], real: { size: [25.7, 7.4], deepWithColumns: 10.74, height: 21, links: [en('Arch_of_Constantine')] },
    clear: { left: 15.4, right: 6.7, limits: 'Colosseum and the Temple of Venus and Roma' } },
]
// The low rise the Arch of Titus stands on: level for 6.4 m each way along the road, then 7% down.
export const rises = [{ at: [225.7, 30.1], dir: [0.696, 0.718], top: 1.3, flat: 6.4, ramp: 18.6, half: 9, side: 9 }]
// Lines of sight nobody builds on: [from, to], and how wide.
export const sights = [
  { id: 'titus-colosseum', from: [225.7, 30.1], to: [290, 81], wide: 10 },
  { id: 'severus-clivus', from: [-20.3, -41.8], to: [-73.8, -43], wide: 8 },
  { id: 'severus-forum', from: [-20.3, -41.8], to: [18, -41.8], wide: 23 },
  { id: 'jupiter-forum', from: [-106, 3], to: [10, -5], wide: 20, above: 24, note: 'over the roofs: nothing taller than the temple terrace' },
]
