// Small versions after v3. Houses, streets and ground stay as they were but for what is named here.
export const releases = {
  'v3.1': { from: 'v3', strips: [{ pts: [[361.23, -365.98], [395.26, -407.9]], half: 3.2 }],
    notes: ['Circus Flaminius 177 m long instead of 186, clear of the Portico of Pompey', 'doors of the Forum of Trajan as modelled', 'the 17% back lane on the Viminal is now three short stairs with level ground before each door', 'arches of Severus and Constantine at the sizes on their source sheets', 'heights of Jupiter Capitolinus (30.5) and the Temple of Peace (16) as modelled', 'walls end at the outline of a great building', 'the Clivus Victoriae stops short of Quintus’s house; his way in is the clivus', 'quest place grain-table at (14, -24)'],
    rows: { landmarks: { take: ['northcircus', 'forumtrajan', 'peace', 'capitol', 'house-quintus'] }, arches: { take: ['arch-severus', 'arch-constantine'] },
      plots: { only: { p5707: ['street'], p5708: ['street'], p5709: ['street'], p5710: ['street'] } },
      roads: { drop: ['lane-vicus-patricius-1b3-104-1'], add: ['patricius-walk-1', 'patricius-walk-2', 'patricius-walk-3', 'patricius-walk-4', 'patricius-walk-5', 'patricius-walk-6', 'steps-patricius', 'steps-patricius-2', 'steps-patricius-3'],
        edit: { 'clivus-victoriae': (r) => ({ pts: [...r.pts.slice(0, -1), [9.1, 155.4]] }), 'palatine-walk': (r) => ({ pts: [[9.1, 155.4], ...r.pts.slice(1)] }) } } } },
}
