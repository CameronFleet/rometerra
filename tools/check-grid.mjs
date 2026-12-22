// Can the game's own grid walk a walk-in plan? Cells of 1 m (or CELL), open when the floor is there at the middle and CLEAR metres round it, on 16 offsets, turned by the
// building's yaw in the city. Lists every viewpoint, quest spot and entrance that some offsets cannot reach (an open, joined cell within 1.2 m).
// The game's rule for ledges: it shuts every cell with one of its EIGHT neighbours lower by more than the limit (0.8 m; other limits in LIMITS). This does the same first,
// then walks along straight neighbours. The places it shuts are listed: fine beside a wall or a real drop, a fault on a stair or a way.
//   node tools/check-grid.mjs <id> <yaw> [<id> <yaw> ...]     CELL=0.5 CLEAR=0.2 to try others, DROP=0.8 for another limit
const LIMITS = { colosseum: 1.3, caesar: 0.9, nerva: 0.95, jupiter: 1.25 } // colosseum and caesar as set in the game; nerva's steps are a smooth ramp there; jupiter's (0.75 a metre, 1.1 on the diagonal) need a limit of their own when it is placed
const S = Number(process.env.CELL || 1), C = Number(process.env.CLEAR || 0), R = Number(process.env.REACH || 110), n = Math.ceil(R / S), W = 2 * n + 1, a = process.argv.slice(2)
for (let k = 0; k < a.length; k += 2) {
  const plan = (await import(new URL(`../gallery/plan/${a[k]}.js`, import.meta.url))).default, q = plan.inside, c = Math.cos(+a[k + 1]), s = Math.sin(+a[k + 1]), DROP = Number(process.env.DROP || LIMITS[a[k]] || 0.8)
  if (!q) { console.log(a[k], 'no inside'); continue }
  const spots = [...q.entrances.map((v) => ['entrance', v]), ...(q.quests || []).map((v) => ['quest', v]), ...q.views.filter((v) => !v.free).map((v) => ['view', v])], miss = spots.map(() => 0), edges = new Set(), lost = new Set()
  // Solid boxes [u, v, width, depth, from, to, turn] of every piece the player walks among: the game closes cells whose middle lies in one at body height.
  const solid = []
  for (const g of q.put || []) for (const [u, v, w, d, y0, y1, t = 0] of g.of ? [] : plan.boxes?.[g.piece] || []) { const Y = g.yaw || 0, X = Math.cos(Y), Z = Math.sin(Y); solid.push([(g.x || 0) + u * X + v * Z, (g.z || 0) - u * Z + v * X, w / 2, d / 2, y0, y1, Math.cos(Y + t), Math.sin(Y + t)]) }
  const blocked = (x, z, y) => solid.some(([bx, bz, w, d, y0, y1, X, Z]) => y1 > y + 0.6 && y0 < y + 1.6 && Math.abs((x - bx) * X - (z - bz) * Z) < w && Math.abs((x - bx) * Z + (z - bz) * X) < d)
  const ring = C ? [0, 1, 2, 3, 4, 5, 6, 7].map((i) => [C * Math.cos(i * Math.PI / 4), C * Math.sin(i * Math.PI / 4)]) : []
  for (let t = 0; t < 16; t++) {
    const ox = (t % 4) / 4 * S, oz = Math.floor(t / 4) / 4 * S
    const h = new Float32Array(W * W).fill(NaN), at = (i, j) => (i + n) * W + j + n, seen = new Uint8Array(W * W)
    const local = (i, j) => { const x = i * S + ox, z = j * S + oz; return [x * c - z * s, x * s + z * c] }
    for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) { const [x, z] = local(i, j), y = q.floor(x, z); if (y === undefined) lost.add([Math.round(x), Math.round(z)].join()); if (y != null && !(process.env.BOX !== '0' && blocked(x, z, y)) && ring.every(([u, v]) => q.floor(x + u, z + v) != null)) h[at(i, j)] = y }
    const raw = h.slice()
    for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) { const y = raw[at(i, j)]; if (y !== y) continue; for (let u = -1; u <= 1; u++) for (let v = -1; v <= 1; v++) if (Math.abs(i + u) <= n && Math.abs(j + v) <= n && y - raw[at(i + u, j + v)] > DROP) h[at(i, j)] = NaN; if (h[at(i, j)] !== y) edges.add([Math.round(local(i, j)[0]), Math.round(local(i, j)[1])].join()) }
    const close = ([x, z]) => { const X = x * c + z * s, Z = -x * s + z * c, i0 = Math.round((X - ox) / S), j0 = Math.round((Z - oz) / S), r = Math.ceil(1.2 / S), l = []; for (let i = -r; i <= r; i++) for (let j = -r; j <= r; j++) { const I = i0 + i, J = j0 + j; if (Math.abs(I) <= n && Math.abs(J) <= n && Math.hypot(I * S + ox - X, J * S + oz - Z) <= 1.2 && h[at(I, J)] === h[at(I, J)]) l.push([I, J]) } return l }
    const go = close(q.entrances[0].at).slice(0, 1).flat()
    if (go.length) seen[at(...go)] = 1
    while (go.length) { const j = go.pop(), i = go.pop(), y = h[at(i, j)]; for (const [u, v] of [[i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]]) { if (Math.abs(u) > n || Math.abs(v) > n || seen[at(u, v)] || !(Math.abs(h[at(u, v)] - y) <= DROP)) continue; seen[at(u, v)] = 1; go.push(u, v) } }
    spots.forEach(([, v], i) => { if (!close(v.at).some(([I, J]) => seen[at(I, J)])) miss[i]++ })
  }
  const bad = spots.map(([kind, v], i) => [miss[i], kind, v.name]).filter((m) => m[0]).sort((x, y) => y[0] - x[0])
  console.log(`${a[k]}: cells ${S} m, ${C} m clear: ${bad.length ? bad.map((m) => `${m[1]} "${m[2]}" missed on ${m[0]} of 16`).join('; ') : 'everything reached on all 16 offsets'}${edges.size ? `; cells shut for a drop over ${DROP} m near ${[...edges].slice(0, 6).join('  ')}${edges.size > 6 ? ' and ' + (edges.size - 6) + ' more' : ''}` : ''}${lost.size ? `; floor says undefined, not null, near ${[...lost].slice(0, 4).join('  ')}` : ''}`)
}
