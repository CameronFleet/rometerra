// Streaming spike: opens the game as it is, and writes every big building's mesh to stream-baked/ (for the bigger map, after any change of plan: ROME_MAP=2 heavy.sh node tools/stream-bake.js).
// Its distant version leaves out parts that are small in the world (SMALL metres) or thin.
import { bakedFor } from './baked-for.js'
import { mkdir, writeFile, rm } from 'node:fs/promises'
import { open, done } from '../tests/stream/lib.js'
const MIN = Number(process.env.MIN || 48) * 1024, SMALL = Number(process.env.SMALL || 2.6)
const g = await open({ software: process.env.ROME_SOFTWARE === '1', begin: false, extra: process.env.ROME_MAP === '2' ? '&map=2' : '' }) // (opens a browser: run it through heavy.sh)
const list = await g.page.evaluate(([MIN, SMALL]) => {
  const uses = new Map(), out = []
  __t.view.scene.traverse((o) => o.geometry && uses.set(o.geometry, (uses.get(o.geometry) || 0) + 1))
  const b64 = (u8) => { let s = ''; for (let i = 0; i < u8.length; i += 32768) s += String.fromCharCode(...u8.subarray(i, i + 32768)); return btoa(s) }
  // (people are no buildings, however many corners they have: what is packed here has next to nothing left from afar, and a shop's people are clones that never get the full shape back)
  const somebody = (o) => { for (; o; o = o.parent) if (o.userData.figure) return true; return false }
  __t.view.scene.traverse((o) => {
    const geo = o.geometry, n = o.userData.piece
    if (n !== undefined && somebody(o)) return
    if (n === undefined || ['tile', 'land', 'strips', 'aqueduct', 'wall'].includes(o.name) || uses.get(geo) > 1) return
    const a = geo.attributes, pos = a.position.array, c = a.position.count, idx = geo.index.array, uv = a.uv?.array
    const bytes = pos.byteLength + 8 * c + idx.byteLength + (uv ? uv.byteLength : 0)
    if (bytes < MIN || !a.color.data) return
    o.updateWorldMatrix(true, false)
    const e = o.matrixWorld.elements, sx = Math.hypot(e[0], e[1], e[2]), sy = Math.hypot(e[4], e[5], e[6]), sz = Math.hypot(e[8], e[9], e[10])
    // Parts: corners joined by triangles or by standing at the same point.
    const up = new Int32Array(c).map((_, i) => i), find = (i) => { while (up[i] !== i) i = up[i] = up[up[i]]; return i }, seen = new Map()
    // (a part's corners are written one after another, so only corners close by in the list can be the same part's)
    for (let i = 0; i < c; i++) { const k = Math.round(pos[3 * i] * 500) + ',' + Math.round(pos[3 * i + 1] * 500) + ',' + Math.round(pos[3 * i + 2] * 500), j = seen.get(k); if (j !== undefined && i - j < 40) up[find(i)] = find(j); seen.set(k, i) }
    for (let i = 0; i < idx.length; i += 3) { const r = find(idx[i]); up[find(idx[i + 1])] = r; up[find(idx[i + 2])] = r }
    const box = new Map()
    for (let i = 0; i < c; i++) { const r = find(i); let b = box.get(r); if (!b) box.set(r, (b = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9])); for (let k = 0; k < 3; k++) { const v = pos[3 * i + k]; if (v < b[k]) b[k] = v; if (v > b[k + 3]) b[k + 3] = v } }
    const keep = new Map()
    for (const [r, b] of box) { const s = [(b[3] - b[0]) * sx, (b[4] - b[1]) * sy, (b[5] - b[2]) * sz].sort((x, y) => y - x); keep.set(r, s[0] > SMALL && s[1] > 0.22 * SMALL) }
    const map = new Int32Array(c).fill(-1), from = [], fi = []
    for (let i = 0; i < idx.length; i++) if (keep.get(find(idx[i]))) { const v = idx[i]; if (map[v] < 0) (map[v] = from.length), from.push(v); fi.push(map[v]) }
    const pack = (count, pick, index) => {
      const wide = count >= 65535, C = 12 * count, N = C + 4 * count, U = N + 4 * count, I = U + (uv ? 8 * count : 0), buf = new ArrayBuffer(I + index.length * (wide ? 4 : 2))
      const P = new Float32Array(buf, 0, 3 * count), col = new Uint8Array(buf, C, 4 * count), nor = new Int8Array(buf, N, 4 * count), W = uv && new Float32Array(buf, U, 2 * count)
      for (let i = 0; i < count; i++) { const v = pick ? pick[i] : i; for (let k = 0; k < 3; k++) P[3 * i + k] = pos[3 * v + k]; for (let k = 0; k < 4; k++) (col[4 * i + k] = a.color.data.array[4 * v + k]), (nor[4 * i + k] = a.normal.data.array[4 * v + k]); if (uv) (W[2 * i] = uv[2 * v]), (W[2 * i + 1] = uv[2 * v + 1]) }
      new (wide ? Uint32Array : Uint16Array)(buf, I, index.length).set(index)
      return { data: b64(new Uint8Array(buf)), wide, bytes: buf.byteLength }
    }
    geo.computeBoundingBox()
    const near = pack(c, null, idx), far = pack(from.length, from, fi)
    out.push({ n, name: o.name || o.parent.name || '', built: o.userData.built, c, e: idx.length, uv: !!uv, wide: near.wide, bytes: near.bytes, near: near.data, farData: far.data, far: [0, from.length, fi.length], box: [geo.boundingBox.min.toArray(), geo.boundingBox.max.toArray()], parts: box.size })
  })
  return out
}, [MIN, SMALL])
const sign = await g.page.evaluate(async () => (await import('/stream-plan.js')).planSign())
await g.close()
await rm('stream-baked', { recursive: true, force: true })
await mkdir('stream-baked', { recursive: true })
let at = 0, near = 0
const fars = []
for (const p of list) {
  const f = Buffer.from(p.farData, 'base64')
  p.far[0] = at
  const pad = (4 - (f.length % 4)) % 4
  fars.push(f, Buffer.alloc(pad))
  at += f.length + pad
  p.url = 'stream-baked/near-' + p.n + '.bin'
  near += p.bytes
  await writeFile(p.url, Buffer.from(p.near, 'base64'))
  delete p.near, delete p.farData
}
await writeFile('stream-baked/far.bin', Buffer.concat(fars))
await writeFile('stream-baked/index.json', JSON.stringify({ sign, for: bakedFor(), pieces: list }))
console.log(list.length, 'pieces', 'full', (near / 1048576).toFixed(1), 'MB  distant', (at / 1048576).toFixed(1), 'MB  largest', (Math.max(...list.map((p) => p.bytes)) / 1048576).toFixed(2))
done()
