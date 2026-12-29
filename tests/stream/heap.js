// What the modules and the built city hold, in node (a guide to where to look: WebKit's own sizes are measured in
// stages.js). Heap after each step, garbage collected, and the biggest kinds of object. node --expose-gc tests/stream/heap.js
import v8 from 'node:v8'
import { readFileSync, unlinkSync } from 'node:fs'
if (process.env.EXTRA) globalThis.location = { search: process.env.EXTRA }
const any = new Proxy(function () {}, { get: (t, k) => (k === Symbol.toPrimitive ? () => 1 : any), apply: () => any, set: () => true })
globalThis.document = { createElement: () => ({ getContext: () => any, width: 1, height: 1 }) }
let last = null
const say = (n) => { for (let i = 0; i < 3; i++) gc(); const m = process.memoryUsage(), now = { heap: m.heapUsed / 1048576, buf: m.arrayBuffers / 1048576 }; console.log(n.padEnd(20), 'objects', now.heap.toFixed(1), last ? '+' + (now.heap - last.heap).toFixed(1) : '', ' arrays', now.buf.toFixed(1), last ? '+' + (now.buf - last.buf).toFixed(1) : ''); last = now }
const kinds = (title) => {
  const f = v8.writeHeapSnapshot('/private/tmp/claude-502/s/747421856495/scratchpad/stream/heap.snap'), s = JSON.parse(readFileSync(f)); unlinkSync(f)
  const F = s.snapshot.meta.node_fields, w = F.length, T = s.snapshot.meta.node_types[0], by = new Map(), N = s.nodes
  for (let i = 0; i < N.length; i += w) { const k = T[N[i]] + ' ' + (T[N[i]] === 'object' || T[N[i]] === 'closure' ? s.strings[N[i + 1]].slice(0, 24) : ''), q = by.get(k) || [0, 0]; q[0]++; q[1] += N[i + F.indexOf('self_size')]; by.set(k, q) }
  console.log(' ', title, [...by].sort((a, b) => b[1][1] - a[1][1]).slice(0, 14).map(([k, [n, b]]) => k.trim() + ' ' + n + ' = ' + (b / 1048576).toFixed(1)).join(' | '))
}
say('start')
for (const m of ['three', '../../geography.js', '../../regions.js', '../../monuments.js', '../../world.js', '../../viae.js', '../../junctions.js', '../../yards.js', '../../models/houses-far.js', '../../art.js']) { await import(m); say(m.replace('../../', '')); if (/world|yards/.test(m)) kinds(m) }
const T = await import('three'), { relief } = await import('../../src/terrain/landscape.js'), { city } = await import('../../art.js'); relief()
globalThis.keep = city((globalThis.root = new T.Scene())); say('city()'); kinds('city')
const n = {}; root.traverse((o) => (n[o.type] = (n[o.type] || 0) + 1)); console.log('  things', JSON.stringify(n))
process.exit(0)
