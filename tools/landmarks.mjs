// Brings the game's three landmarks into the gallery, exactly as the game draws them.  node tools/landmarks.mjs [game folder]
import { writeFileSync } from 'node:fs'
const game = process.argv[2] || '/Users/cameronfleet/rome-game-m3', out = new URL('../gallery/', import.meta.url).pathname
const { landmark } = await import(game + '/landmarks.js'), { far } = await import(game + '/landmark-far.js')
const mine = (m) => ({ n: m.corners, i: m.count, unit: m.unit, mid: m.mid, low: m.low, high: m.high, tag: [0, m.corners], data: m.data })
const list = {
  portunus: { o: landmark.portunus, file: 'portunus', name: 'Temple of Portunus', sub: 'Forum Boarium, c. 80-70 BC', people: [[4.4, 15.6, -2.6], [-7.6, 6, 1.2]], r: 17,
    views: [{ from: [0.8, 0.34, 1], aim: 6.2, fit: 28, tall: 15 }, { from: [0, 0.16, 1], aim: 6.6, fit: 18, tall: 15 }, { from: [0.42, 0.02, 1], aim: 6, fit: 17 }, { from: [-0.9, 0.3, -1], aim: 6.2, fit: 28, tall: 15 }] },
  tabularium: { o: landmark.records, file: 'tabularium', name: 'Tabularium', sub: 'Forum front, 78 BC', people: [[6, 12, 0.5], [-14, 13, -0.8]], r: 44,
    views: [{ from: [0.62, 0.2, 1], aim: 11, fit: 56, wide: 96, tall: 32 }, { from: [0, 0.12, 1], aim: 13, fit: 78, wide: 92 }, { from: [0.42, -0.04, 1], aim: 12, fit: 30, wide: 60 }, { from: [0.1, 0.02, 1], aim: [-12.9, 3.6, 7], fit: 9, wide: 26 }],
    signs: { outside: [{ text: 'Q · LVTATIVS · Q · F · Q · N · CATVLVS · COS\nSVBSTRVCTIONEM · ET · TABVLARIVM\nDE · S · S · FACIVNDVM · COERAVIT\nEIDEMQVE · PROBAVIT', x: -12.9, y: 6.97, z: 7.16, w: 8.6, h: 1.9, ink: '#a3261d', ground: '#fbecca' }] } },
  round: { o: landmark.hercules, file: 'round', name: 'Round temple by the Tiber', sub: 'Forum Boarium, about 120-90 BC', people: [[3.4, 10.6, -2.4], [-8.4, 7.4, 1.4]], r: 16,
    views: [{ from: [0.5, 0.36, 1], aim: 6.6, fit: 24, tall: 17 }, { from: [0, 0.14, 1], aim: 7.2, fit: 21, tall: 17 }, { from: [0.3, 0.02, 1], aim: 6.4, fit: 17 }] },
}
for (const [id, { o, file, name, sub, ...plan }] of Object.entries(list)) {
  const near = mine((await import(`${game}/landmark-near-${file}.js`)).take()), { notes } = await import(`${game}/tools/landmarks/${file}.js`)
  writeFileSync(out + `data/${id}.js`, '// Made by tools/landmarks.mjs from the game. Do not edit.\nexport default ' + JSON.stringify({ about: { id, kind: 'landmark', name, sub, notes }, pieces: { outside: { near, far: mine(far[file]), lamps: o.halos.map((h) => [...h, 1, +(o.haloSize / 2.6).toFixed(2)]) } } }) + '\n')
  writeFileSync(out + `plan/${id}.js`, '// Made by tools/landmarks.mjs. Do not edit.\nexport default ' + JSON.stringify({ before: id + '.jpg', ...plan }) + '\n')
  console.log(id, near.i / 3, 'near', far[file].count / 3, 'far')
}
