// What size every landmark gets, and why. One row per landmark, keyed by its id in the game. Planning only.
// Metres. Sizes are [across, deep]: the front of a building is its +d/2 side, as in the game. `next` is in the NEW city (x 1.25).
// grade: K known (measured remains), L likely (reconstructed, or worked out from measured parts), G guessed.
// settled: true only when the size has an opened source and fits the map in changes.js. `fit` says what was checked.
// module: what the building grows by. `real` spacing times `scale` gives the spacing to build; counts never change with scale.
// inside.how: 'walk-in' = at the building's own scale, in the street; 'scene' = its own scene, near real size, inside 260 x 260.
// work: 'stays' | 'grows' (by a bay, storey or court) | 'rework' | 'new'
const it = (p) => 'https://it.wikipedia.org/wiki/' + p, en = (p) => 'https://en.wikipedia.org/wiki/' + p

export const schedule = {
  colosseum: {
    name: 'Colosseum', settled: true, phase: 'opened AD 80, top storey under Domitian',
    real: { size: [189, 156], height: 48.5, faces: 'long axis west-north-west to east-south-east', grade: 'K',
      parts: { arena: [86, 54], podium: 4, arch: [4.2, 7.05], upperArch: [4.2, 6.45], steps: 2 },
      links: [en('Colosseum'), it('Colosseo'), 'https://the-colosseum.net/wp/en/numbers/'],
      note: '188 to 189 by 156 everywhere. The arena is given as 87 x 55, 86 x 54, 83 x 48 and 76 x 44: 86 x 54 is used. The rim may first have stood 52 high.' },
    today: { size: [108, 84] },
    next: { size: [135, 111], scale: 0.714, height: 34.6, parts: { arena: [61, 39], arch: [3.0, 5.0], upperArch: [3.0, 4.6] },
      why: 'today’s length x 1.25, with the depth put right (111, not 105), so the oval is the real one' },
    fit: 'checked on the map: 1.8 clear of the Via Sacra’s paving, 17 or more from every neighbour. Full size runs over three streets, the Temple of Claudius and the Ludus Magnus.',
    module: { what: 'arches', count: '80 round each of 3 storeys, a plain fourth storey with a pilaster over every pier', real: 6.8, next: 4.84, grade: 'L', note: 'spacing = girth divided by 80. An arch 3.0 wide still clears a 2.2 m person. Four of the 80 lie on the axes.' },
    inside: { enter: true, today: 'arena about 54 x 38, in the street model', how: 'scene', next: [189, 156], why: 'fits at full size with 104 m to spare; the lift rooms under the sand go beside it, since one floor can’t lie over another' },
    work: 'new', debated: 'arena size; height of the first rim',
  },
  pantheon: {
    name: 'Pantheon', settled: true, phase: 'Hadrian’s, finished about AD 126 to 128',
    real: { size: [58, 84], height: 45.6, faces: 'north', grade: 'K',
      parts: { roomAcross: 43.44, roomHigh: 43.44, wallThick: 6.2, drumAcross: 56, porch: [34.2, 15.62], porchOrder: 14.15, porchFloor: 1.32, door: [4.45, 7.53], eye: 9 },
      links: [it('Pantheon_(Roma)'), en('Pantheon,_Rome')],
      note: 'The Italian article also has 54.5 for the width. Wall 5.9 to 6.4 thick, so the drum is about 56 (L). Forecourt: colonnades on three sides, length not found.' },
    today: { size: [32, 32] },
    next: { size: [45, 66], scale: 0.785, height: 35.8, at: [-425, -422], yaw: Math.PI, parts: { drumAcross: 44, roomAcross: 34.1, porch: [26.8, 12.3], porchOrder: 11.1, porchFloor: 1.04, door: [3.5, 5.9], eye: 7.1 },
      why: 'as large as the ground allows: the Baths of Agrippa begin 2.6 behind it. All parts at one scale, so the ball still fits inside the room' },
    fit: 'needs 4.5 more to the north than the map has it (z -422, not -417.5), or it touches the Baths of Agrippa. Nothing stands north of it.',
    module: { what: 'porch columns', count: '16: 8 across the front, 8 more behind in four rows of two; inside 28 coffers x 5 rings, 7 recesses and the door, 8 small shrines between them', real: 4.58, next: 3.6, grade: 'L', note: 'spacing worked out from the porch’s width less one column base; the counts are known' },
    inside: { enter: true, today: 'an oval room about 29 x 25, in the street model', how: 'scene', next: [43.44, 43.44], why: 'the real room at full size, 43.44 high; people stand 2.2 tall, so a smaller room would feel cramped' },
    work: 'new', debated: 'Trajan’s or Hadrian’s; whether the porch was meant to be taller',
  },
}
