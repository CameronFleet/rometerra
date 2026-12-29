// The terrace walls, cliffs and rims of the bigger city's hills, written down: which piece stands where never changes, and working it out
// (hill-kit.js wallSteps) means asking a hundred thousand times how near the next street is. build.js puts them here (tools/walls-file.js).
// null: they are worked out, as in development and in the tests.
export const WALLS = null
// What wallSteps gives, as { names, text }: single-precision numbers, one after the other (a tenth of a millimetre is lost at most).
//   things and rims: x, y, z, r, parts, box?   a part: name, x, y, z, yaw, sx, sy, sz, lean or none
//   a box: name, x, z, w, d, h and the one box in it: x, z, w, d, h, base, yaw   banks: four corners of three
const PART = ['x', 'y', 'z', 'yaw', 'sx', 'sy', 'sz'], BOX = ['x', 'z', 'w', 'd', 'h'], INNER = ['x', 'z', 'w', 'd', 'h', 'base', 'yaw'], THING = ['x', 'y', 'z', 'r']
export function packWalls({ things, banks, rims }, tint) {
  const names = [], n = [], name = (k) => (names.includes(k) || names.push(k), names.indexOf(k)), only = (o, keys, what) => { for (const k in o) if (!keys.includes(k)) throw Error(`${what} has ${k}, which walls-written.js does not write down`) }
  const all = (list) => {
    n.push(list.length)
    for (const o of list) {
      only(o, [...THING, 'parts', 'tint', 'box'], 'a wall')
      if (o.tint !== tint && o.tint.join() !== tint.join()) throw Error('a wall of another colour')
      n.push(...THING.map((k) => o[k]), o.parts.length, o.box ? 1 : 0)
      for (const p of o.parts) only(p, ['k', ...PART, 'lean'], 'a piece'), n.push(name(p.k), ...PART.map((k) => p[k]), p.lean === undefined ? 0 : 1, p.lean ?? 0)
      if (!o.box) continue
      only(o.box, ['id', ...BOX, 'boxes'], 'a box')
      if (o.box.boxes.length !== 1) throw Error('a wall of several boxes')
      only(o.box.boxes[0], INNER, 'a box')
      n.push(name(o.box.id), ...BOX.map((k) => o.box[k]), ...INNER.map((k) => o.box.boxes[0][k]))
    }
  }
  all(things), all(rims)
  n.push(banks.length, ...banks.flat(2))
  if (n.some((v) => !Number.isFinite(v))) throw Error('a wall without a number')
  const raw = new Uint8Array(Float32Array.from(n).buffer), planes = [0, 1, 2, 3].map((b) => { let t = ''; for (let i = b; i < raw.length; i += 4) t += String.fromCharCode(raw[i]); return t })
  return { names, text: btoa(planes.join('')) } // (all first bytes, then all second ones: that packs to two thirds)
}
export function* readWalls({ names, text }, tint) {
  const packed = atob(text), many = packed.length / 4, raw = new Uint8Array(packed.length)
  for (let b = 0; b < 4; b++) for (let i = 0; i < many; i++) raw[i * 4 + b] = packed.charCodeAt(b * many + i)
  const n = new Float32Array(raw.buffer)
  let at = 0
  function* all() {
    const out = new Array(n[at++])
    for (let i = 0; i < out.length; i++) {
      if (i % 500 === 499) yield
      const o = { x: n[at], y: n[at + 1], z: n[at + 2], r: n[at + 3], parts: new Array(n[at + 4]), tint, box: undefined }, box = n[at + 5]
      at += 6
      for (let j = 0; j < o.parts.length; j++, at += 10) o.parts[j] = { k: names[n[at]], x: n[at + 1], y: n[at + 2], z: n[at + 3], yaw: n[at + 4], sx: n[at + 5], sy: n[at + 6], sz: n[at + 7], lean: n[at + 8] ? n[at + 9] : undefined }
      if (box) {
        o.box = { id: names[n[at]], x: n[at + 1], z: n[at + 2], w: n[at + 3], d: n[at + 4], h: n[at + 5], boxes: [{ x: n[at + 6], z: n[at + 7], w: n[at + 8], d: n[at + 9], h: n[at + 10], base: n[at + 11], yaw: n[at + 12] }] }
        at += 13
      }
      out[i] = o
    }
    return out
  }
  const things = yield* all(), rims = yield* all(), banks = new Array(n[at++])
  for (let i = 0; i < banks.length; i++, at += 12) banks[i] = [0, 3, 6, 9].map((k) => [n[at + k], n[at + k + 1], n[at + k + 2]])
  if (at !== many) throw Error('the written walls are cut short')
  return { things, banks, rims }
}
