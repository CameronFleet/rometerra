// What Rome is made of: by kind, by 128 m square, the largest single piece.
import { open, wait, done, frames, reset } from './lib.js'
import { writeFileSync } from 'node:fs'
const g = await open({ extra: process.env.EXTRA || '' })
console.log('load ms', g.loaded, 'playable', g.playable, 'errors', g.errors, 'sure', g.sure)
await wait(4000)
const r = await g.page.evaluate(() => {
  const sc = __t.view.scene, seen = new Set(), kinds = {}, cells = {}, top = []
  sc.updateMatrixWorld(true)
  const instanced = new Map()
  sc.traverse((o) => {
    const geo = o.geometry
    if (!geo) return
    let up = o, name = o.name, person = false
    while (up.parent && !up.parent.userData.world && up.parent !== sc) { up = up.parent; if (up.userData.person) person = true; name ||= up.name }
    let n = 0
    const add = (a) => {
      const b = (a && (a.array || a.data?.array))?.buffer
      if (b && !seen.has(b)) seen.add(b), (n += b.byteLength)
    }
    for (const a of [...Object.values(geo.attributes), geo.index]) add(a)
    const inst0 = n
    add(o.instanceMatrix)
    if (!n) return
    const cut = null
    const kind = person || o.userData.person ? 'people' : o.isBatchedMesh ? 'houses (batch)' : o.isInstancedMesh ? 'instanced' : ['land', 'strips', 'tile', 'wall', 'aqueduct'].includes(o.name) || o.name.startsWith('paving') ? o.name : 'other'
    kinds[kind] ??= { meshes: 0, MB: 0, biggest: 0, corners: 0, tris: 0 }
    const k = kinds[kind]
    k.meshes++; k.MB += n / 1048576; k.biggest = Math.max(k.biggest, n / 1048576); k.corners += geo.attributes.position?.count || 0; k.tris += (geo.index?.count || geo.attributes.position?.count || 0) / 3
    // by area
    const p = geo.attributes.position, e = o.matrixWorld.elements
    if (!p) return
    if (!geo.boundingBox) geo.computeBoundingBox()
    const q = geo.boundingBox, w = [q.max.x - q.min.x, q.max.z - q.min.z].map((v) => v * Math.hypot(e[0], e[2]))
    top.push([+(n / 1048576).toFixed(2), kind, o.name || name || '', Math.round(w[0]), Math.round(w[1]), Math.round(e[12]), Math.round(e[14])])
    if (o.isInstancedMesh || o.isBatchedMesh) return
    const step = Math.max(1, Math.floor(p.count / 4000)), share = (n / 1048576) * step / p.count
    for (let i = 0; i < p.count; i += step) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i)
      const X = e[0] * x + e[4] * y + e[8] * z + e[12], Z = e[2] * x + e[6] * y + e[10] * z + e[14]
      const c = Math.floor(X / 128) + ',' + Math.floor(Z / 128)
      ;(cells[c] ??= {})[kind] = (cells[c][kind] || 0) + share
    }
  })
  top.sort((a, b) => b[0] - a[0])
  return { kinds, cells, top: top.slice(0, 60), big: { bytes: __f.big, at: __f.bigAt } }
})
const m = await g.read()
console.log(JSON.stringify({ arrays: m.arrays, gl: m.gl, mem: m.mem, bigUpload: r.big }))
for (const [k, v] of Object.entries(r.kinds).sort((a, b) => b[1].MB - a[1].MB)) console.log(k.padEnd(16), String(v.meshes).padStart(5), v.MB.toFixed(1).padStart(7), 'MB  biggest', v.biggest.toFixed(2), ' corners', v.corners, 'tris', Math.round(v.tris))
console.log(r.top.slice(0, 40).map((q) => q.join(' ')).join('\n'))
const cells = Object.entries(r.cells).map(([k, v]) => [k, Object.values(v).reduce((a, b) => a + b, 0), v]).sort((a, b) => b[1] - a[1])
const tot = cells.map((c) => c[1])
console.log('cells', cells.length, 'median', tot[tot.length >> 1]?.toFixed(2), 'top10', cells.slice(0, 10).map((c) => c[0] + ':' + c[1].toFixed(2)).join('  '))
writeFileSync(process.env.OUT || '/tmp/census.json', JSON.stringify({ ...r, m }))
await reset(g.page); await wait(3000)
console.log(JSON.stringify(await frames(g.page)))
await g.close(); done()
