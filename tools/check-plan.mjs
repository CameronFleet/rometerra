// Checks a walk-in plan: how much floor can be reached on foot from its entrances, that every viewpoint, quest spot and entrance stands on it
// at its exact point, and where floor is cut off. Steps of 0.1 m, so a narrow gap in `floor` shows.
//   node tools/check-plan.mjs <id>
const { default: p } = await import(new URL(`../gallery/plan/${process.argv[2]}.js`, import.meta.url))
const q = p.inside, S = 0.1, R = Number(process.env.REACH || 130), n = Math.round(R / S), W = 2 * n + 1
if (!q) { console.log('no inside'); process.exit() }
const at = (i, j) => (i + n) * W + j + n, seen = new Float32Array(W * W).fill(NaN), cell = ([x, z]) => [Math.round(x / S), Math.round(z / S)]
const near = (v) => { const [i, j] = cell(v); for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) if (seen[at(i + a, j + b)] === seen[at(i + a, j + b)]) return true; return false }
let low = 1e9, high = -1e9, count = 0, parts = []
for (const e of q.entrances) { // each entrance floods in turn; one that finds new floor is cut off from those before it
  const [i0, j0] = cell(e.at), y0 = q.floor(i0 * S, j0 * S)
  if (y0 == null) { console.log('ENTRANCE OFF THE FLOOR', e.name, e.at); continue }
  if (seen[at(i0, j0)] === seen[at(i0, j0)]) continue
  const go = [i0, j0], from = count
  seen[at(i0, j0)] = y0
  while (go.length) {
    const j = go.pop(), i = go.pop(), y = seen[at(i, j)]
    count++; low = Math.min(low, y); high = Math.max(high, y)
    for (const [a, b] of [[i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]]) {
      if (Math.abs(a) > n || Math.abs(b) > n || seen[at(a, b)] === seen[at(a, b)]) continue
      const h = q.floor(a * S, b * S)
      if (h == null || Math.abs(h - y) > 0.75) continue
      seen[at(a, b)] = h; go.push(a, b)
    }
  }
  parts.push(`${e.name}: ${Math.round((count - from) * S * S)} m2`)
}
if (parts.length > 1) console.log('NOT JOINED ON FOOT:', parts.join('; '))
console.log('reachable floor', Math.round(count * S * S), 'm2, heights', low.toFixed(2), 'to', high.toFixed(2))
const spots = [['view', q.views], ['quest', q.quests || []], ['entrance', q.entrances]].flatMap(([k, l]) => l.map((v) => [k, v, q.floor(...v.at) != null, near(v.at)]))
for (const [k, v, on, reached] of spots) console.log(k.padEnd(9), v.free ? 'free' : !on ? 'NOT ON THE FLOOR' : !reached ? 'NOT REACHABLE' : 'ok ', v.name)
// Floor nobody can reach, in pieces of more than half a square metre.
const cut = []
for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) {
  if (seen[at(i, j)] === seen[at(i, j)] || q.floor(i * S, j * S) == null) continue
  let m = 0, x = 0, z = 0; const st = [i, j]; seen[at(i, j)] = q.floor(i * S, j * S)
  while (st.length) { const d = st.pop(), c = st.pop(); m++; x += c; z += d; for (const [a, b] of [[c + 1, d], [c - 1, d], [c, d + 1], [c, d - 1]]) { if (Math.abs(a) > n || Math.abs(b) > n || seen[at(a, b)] === seen[at(a, b)]) continue; const h = q.floor(a * S, b * S); if (h == null || Math.abs(h - seen[at(c, d)]) > 0.75) continue; seen[at(a, b)] = h; st.push(a, b) } }
  cut.push([m * S * S, (x / m) * S, (z / m) * S])
}
const pieces = cut.filter((c) => c[0] > 0.5).sort((a, b) => b[0] - a[0])
if (pieces.length) console.log('CUT OFF', pieces.length, 'pieces:', pieces.slice(0, 8).map((c) => `${c[0].toFixed(1)} m2 round (${c[1].toFixed(1)}, ${c[2].toFixed(1)})`).join('; '))
