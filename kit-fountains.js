// Fountains, water houses and columns: what each one is made of (tools/street/models/kit-fountains.js, kit-view.js) and
// which way it looks. The places are art.js' own; nothing here closes any ground.
const W = 0xffffff, WARM = [0xfff2dc, W, W], GREY = [0xf0eee8, W, W], YELLOW = [0xffe3b0, W, W], RED = [0xf3c6a6, W, W]
const TALL = (r, h) => [[0, 0, 2 * r, 2 * r, 0, h]], HOUSE = (h) => [[0, -1.5, 5, 3.8, 0, h], [0, 1.1, 3.8, 1.35, 0, 0.9]]
// id: [pieces: name or [name, height], yaw (none: as the place has it), colours, solid boxes for the lens and a tap]
export const TABLE = {
  mark5: [['colossus'], -Math.PI / 2, GREY, [[0, 0, 5, 5, 0, 3], [0, 0, 3.4, 2.8, 3, 16]]], // Colossus Neronis
  mark6: [['meta'], 0, GREY, [[0, 0, 8, 8, 0, 0.9], [0, 0, 2.8, 2.8, 0.9, 7.6]]], // Meta Sudans
  mark56: [['gnomon', 'meridian'], 0, WARM, TALL(1.4, 22)], // the obelisk of the sundial, its line to the north
  mark57: [['marcus'], 0, WARM, [[0, 0, 3.6, 3.6, 0, 3.6], [0, 0, 2.6, 2.6, 3.6, 22]]], // Columna M. Aurelii
  mark77: [['drain'], 2.77, GREY, [[0, -0.9, 5.2, 2.2, 0, 3.7]]], // Cloaca Maxima
  mark90: [['nymph'], 0, WARM, [[0, -2.5, 7.8, 2.2, 0, 8.5], [0, 1.7, 7.4, 3.2, 0, 0.8]]], // Nymphaeum Alexandri
  mark91: [['castle', ['top-tiles', 4.5]], 0.27, YELLOW, HOUSE(5.4)], // three water houses, each with a top of its own
  mark93: [['castle', ['top-arches', 4.5]], -2.89, GREY, HOUSE(7.8)],
  mark142: [['castle', ['top-vault', 4.5]], 0.41, RED, HOUSE(5.9)],
  mark98: [['spring'], 2.66, WARM, [[0, -2.3, 5, 1.8, 0, 3]]], // Fons Camenarum
  mark111: [['bath-dome'], 0.21, WARM, [[0, -1.4, 5, 5, 0, 4.6], [0, 1.8, 3, 1.4, 2.6, 3.5]]], // Thermae Decii
  mark112: [['bath-hall'], 0, YELLOW, [[0, -1.3, 6.2, 4.4, 0, 4.5], [0, 1.6, 3, 1.4, 2.6, 3.5]]], // Thermae Surae
  mark81: [['seven'], null, WARM, [[-3.9, 0, 2.7, 3.3, 0, 5], [3.9, 0, 2.7, 3.3, 0, 5], [0, 0, 10.6, 3.2, 4.7, 14]]], // Septizodium, over its street
  eastlions: [['lions'], null, WARM, [[0, -2.6, 13, 2, 0, 6], [0, 0.1, 10.4, 3.4, 0, 1.2]]], // the Three Lions
}
const READY = Object.keys(TABLE) // (ids whose new drawing is in the game; the others keep their old one)
export const takes = (o) => READY.includes(o.id)
export const places = (asked) => asked.map((o) => {
  const [parts, yaw, colours, boxes] = TABLE[o.id]
  return {
    id: o.id, name: o.id, mark: o.mark, x: o.x, z: o.z, yaw: yaw ?? o.yaw, colours, boxes, scale: o.id === 'mark81' ? (o.scale * 4.6) / 5.1 : 1, thin: o.id === 'mark81',
    parts: parts.map((p) => ({ k: 'fount-' + (Array.isArray(p) ? p[0] : p), y: Array.isArray(p) ? p[1] : 0 })),
  }
})
