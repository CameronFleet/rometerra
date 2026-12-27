// How the baked models of a town are coded (tools/street/bake.mjs) and read back (town-batch.js). No three.js here.
// The same coding as Ostia's (ostia-mesh.js), for any number of versions, which may arrive at different times.
export const SHADE = 1.35 // the brightest colour a corner can have
export const GLOW = 2.6 // ... and lamplight
export const SWAY = 0.12 // metres of movement at full sway
export const VERSIONS = ['far', 'mid', 'near']
// Room for every version of every model in one set of arrays, sixteen bytes a corner: position (xyz, in the model's own
// units of `u` metres), normal, and colour with lamplight (square roots, in steps of four). The spare low bits hold the
// tag (glow's: 1 walls, 2 roofs, 3 cloth) and the sway (six bits over red, green and blue).
//   plan: { id: { u, box, lamps, far: [corners, entries], mid: ..., near: ... } }, in the order of the files
//   -> { pos, normal, tint, index, models: { id: { ..., far: [first, count], mid, near } }, fill(version, packed), only(version) }
// The arrays go no further than the versions that are here: nine tenths of them are the near ones, which come after the first
// picture, and until then the graphics chip would only be sent zeros. The first of those makes room for all: then pos, normal,
// tint and index are other arrays, with everything in its old place. only('mid'): what comes after that version is let go again.
// some(): instead of all that, the middle and near versions of a few models, others each time (a town of which only what stands
// about him is wanted finer than from afar). What is not here points at the next plainer version.
export function room(plan) {
  let corners = 0,
    entries = 0
  const models = {},
    base = {},
    till = {} // [corners, entries] up to the end of each version
  for (const v of VERSIONS) {
    for (const [id, m] of Object.entries(plan)) {
      const q = (models[id] ??= { ...m })
      base[id + v] = corners
      q[v] = [entries, m[v][1]]
      corners += m[v][0]
      entries += m[v][1]
    }
    till[v] = [corners, entries]
  }
  let pos = new Int16Array(0), normal = new Int8Array(0), tint = new Uint8Array(0), index = new Uint32Array(0)
  const kit = { pos, normal, tint, index, models, fill, only, some, level, finest: 0 } // (finest: of VERSIONS, that was filled in)
  function reach([corners, entries]) {
    const more = (old, n) => { const a = new old.constructor(n); a.set(old); return a }
    kit.pos = pos = more(pos, corners * 4)
    kit.normal = normal = more(normal, corners * 4)
    kit.tint = tint = more(tint, corners * 4)
    kit.index = index = more(index, entries)
  }
  function only(v) {
    const [corners, entries] = till[v]
    if (index.length <= entries) return
    kit.pos = pos = pos.slice(0, corners * 4)
    kit.normal = normal = normal.slice(0, corners * 4)
    kit.tint = tint = tint.slice(0, corners * 4)
    kit.index = index = index.slice(0, entries)
    kit.finest = VERSIONS.indexOf(v)
  }
  // want: { mid: Set of ids, near: Set }; packed: { mid: { id: ... }, near } holds at least those that are not here yet.
  //   -> the models that came, { id: { u, mid: [first, count], near } }, each with only what is new of it
  let here = { mid: new Set(), near: new Set() }
  function some(want, packed) {
    const was = { pos, normal, tint, index }, moves = [], came = {}, [c0, e0] = till.far
    let c = c0, e = e0
    for (const v of ['mid', 'near']) for (const id of want[v]) {
      const [n, m] = plan[id][v]
      moves.push({ id, v, c, e, n, m, from: here[v].has(id) && [base[id + v], models[id][v][0]] })
      c += n
      e += m
    }
    const less = (old, keep, n) => { const a = new old.constructor(n); a.set(old.subarray(0, keep)); return a }
    kit.pos = pos = less(pos, c0 * 4, c * 4)
    kit.normal = normal = less(normal, c0 * 4, c * 4)
    kit.tint = tint = less(tint, c0 * 4, c * 4)
    kit.index = index = less(index, e0, e)
    for (const id in plan) (models[id].mid = models[id].far), (models[id].near = models[id].mid)
    for (const { id, v, c, e, n, m, from } of moves) {
      base[id + v] = c
      if (from) {
        for (const [to, old] of [[pos, was.pos], [normal, was.normal], [tint, was.tint]]) to.set(old.subarray(from[0] * 4, (from[0] + n) * 4), c * 4)
        for (let i = 0; i < m; i++) index[e + i] = was.index[from[1] + i] - from[0] + c
      } else {
        read(packed[v][id], c, e, plan[id][v])
        ;(came[id] ??= { u: models[id].u })[v] = [e, m]
      }
      models[id][v] = [e, m]
    }
    for (const id of want.mid) if (!want.near.has(id)) models[id].near = models[id].mid
    here = { mid: new Set(want.mid), near: new Set(want.near) }
    kit.finest = VERSIONS.length - 1
    return came
  }
  // The finest version (of VERSIONS) that is here of a model in a town filled by some().
  function level(id) { return here.near.has(id) ? 2 : here.mid.has(id) ? 1 : 0 }
  function fill(v, packed) {
    if (index.length < till[v][1]) reach(till[v])
    kit.finest = Math.max(kit.finest, VERSIONS.indexOf(v))
    for (const id in packed) read(packed[id], base[id + v], models[id][v][0], plan[id][v])
  }
  function read(m, base, first, [n, entries]) {
    const text = atob(m.data)
    let o = 0
    for (let k = 0; k < 3; k++, o += 2 * n) for (let i = 0, v = 0; i < n; i++) pos[(base + i) * 4 + k] = v += text.charCodeAt(o + i) | (text.charCodeAt(o + n + i) << 8)
    for (let k = 0; k < 4; k++, o += n) for (let i = 0, v = 0; i < n; i++) tint[(base + i) * 4 + k] = v += text.charCodeAt(o + i)
    for (let i = 0, top = -1; i < entries; i++) {
      let back = 0,
        shift = 0,
        b
      do {
        b = text.charCodeAt(o++)
        back |= (b & 127) << shift
        shift += 7
      } while (b & 128)
      const v = top + 1 - back
      if (v > top) top = v
      index[first + i] = base + v
    }
    // Every corner is on faces of one slope, so its normal is worked out here.
    for (let i = first; i < first + entries; i += 3) {
      const a = index[i] * 4, b = index[i + 1] * 4, c = index[i + 2] * 4
      const ux = pos[b] - pos[a], uy = pos[b + 1] - pos[a + 1], uz = pos[b + 2] - pos[a + 2]
      const vx = pos[c] - pos[a], vy = pos[c + 1] - pos[a + 1], vz = pos[c + 2] - pos[a + 2]
      const x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx,
        l = 127 / (Math.sqrt(x * x + y * y + z * z) || 1)
      normal[a] = normal[b] = normal[c] = Math.round(x * l)
      normal[a + 1] = normal[b + 1] = normal[c + 1] = Math.round(y * l)
      normal[a + 2] = normal[b + 2] = normal[c + 2] = Math.round(z * l)
    }
    const spread = (runs, put) => {
      if (typeof runs === 'number') runs = [runs, n]
      for (let i = 0, at = base; i < runs.length; at += runs[i + 1], i += 2) if (runs[i]) for (let j = at; j < at + runs[i + 1]; j++) put(j * 4, runs[i])
    }
    spread(m.tag, (j, v) => (tint[j + 3] |= v))
    spread(m.sway, (j, v) => {
      tint[j] |= v & 3
      tint[j + 1] |= (v >> 2) & 3
      tint[j + 2] |= v >> 4
    })
  }
  return kit
}
