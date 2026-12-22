// How far he walks between two points on a map of cells: metres, eight ways, no corners cut. free(x, z) -> open ground.
export function walkOf(free, a, b, most = 6000) {
  const key = (x, z) => (x + 4096) * 16384 + z + 8192
  const best = new Map([[key(a.x, a.z), 0]]),
    rows = [] // buckets of half a metre, by distance so far plus distance to go
  const put = (x, z, d) => (rows[Math.round((d + Math.hypot(b.x - x, b.z - z)) * 2)] ??= []).push([x, z, d])
  put(a.x, a.z, 0)
  for (let i = 0; i < rows.length && i < most * 2; i++)
    while (rows[i]?.length) {
      const [x, z, d] = rows[i].pop()
      if (d > best.get(key(x, z))) continue
      if (x === b.x && z === b.z) return d
      for (let u = -1; u <= 1; u++)
        for (let v = -1; v <= 1; v++) {
          if ((!u && !v) || !free(x + u, z + v) || (u && v && !(free(x + u, z) && free(x, z + v)))) continue
          const e = d + (u && v ? Math.SQRT2 : 1),
            k = key(x + u, z + v)
          if (!(best.get(k) <= e)) best.set(k, e), put(x + u, z + v, e)
        }
    }
  return Infinity
}
