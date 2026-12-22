// Checks an interior's plan: how much floor can be reached on foot from its entrances, and that every viewpoint and quest spot is on it.
//   node tools/check-plan.mjs <id>
const { default: p } = await import(new URL(`../gallery/plan/${process.argv[2]}.js`, import.meta.url))
const q = p.inside, S = 0.5, R = 130, seen = new Map(), key = (i, j) => i * 10000 + j
if (!q) { console.log('no inside'); process.exit() }
const go = q.entrances.map((e) => [Math.round(e.at[0] / S), Math.round(e.at[1] / S)])
let low = 1e9, high = -1e9
for (const [i, j] of go) { const y = q.floor(i * S, j * S); if (y == null) console.log('ENTRANCE OFF THE FLOOR', i * S, j * S); else seen.set(key(i, j), y) }
for (let c; (c = go.pop()); ) {
  const y = seen.get(key(...c))
  if (y === undefined) continue
  low = Math.min(low, y); high = Math.max(high, y)
  for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const i = c[0] + a, j = c[1] + b; if (seen.has(key(i, j)) || Math.abs(i * S) > R || Math.abs(j * S) > R) continue; const h = q.floor(i * S, j * S); if (h == null || Math.abs(h - y) > 0.75) continue; seen.set(key(i, j), h); go.push([i, j]) }
}
console.log('reachable floor', Math.round(seen.size * S * S), 'm2, heights', low.toFixed(2), 'to', high.toFixed(2))
for (const [n, l] of [['view', q.views], ['quest', q.quests || []], ['entrance', q.entrances]]) for (const v of l) console.log(n.padEnd(9), seen.has(key(Math.round(v.at[0] / S), Math.round(v.at[1] / S))) ? 'ok ' : v.free ? 'free' : 'NOT REACHABLE', v.name)
