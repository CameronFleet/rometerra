// Writes great-cells.js: the closed cells of every great building (great.js greatCells), which took a third of the time before the
// picture begins. Run it after any change to a great building's plan (tests/great-cells.test.js says when): node tools/bake-cells.mjs
import { writeFileSync } from 'node:fs'
process.env.ROME_MAP = '2'
const { greats, cellsOf, planOf } = await import('../src/landmarks/great.js')
// Column by column, as the cells come: how far on the next column is, then for each run in it how far on it starts and how long it is.
export function packed(o) {
  const X = Math.floor(o.x) - Math.ceil(o.reach), Z = Math.floor(o.z) - Math.ceil(o.reach), columns = []
  let last = null
  for (const [x, z] of cellsOf(o)) {
    if (last?.x !== x) columns.push((last = { x, runs: [] }))
    const r = last.runs.at(-1)
    if (r && r[0] + r[1] === z) r[1]++
    else last.runs.push([z, 1])
  }
  let at = X
  return columns.map(({ x, runs }) => { const step = x - at; at = x; let z = Z; return [step, ...runs.map(([from, n]) => { const s = from - z; z = from + n; return s + (n > 1 ? ':' + n : '') })].join(' ') }).join()
}
if (process.argv[1]?.endsWith('bake-cells.mjs')) {
  const lines = greats.map((o) => `  '${o.id}': [${JSON.stringify(planOf(o))}, '${packed(o)}'],`)
  writeFileSync(new URL('../models/great-cells.js', import.meta.url), `// Made by tools/bake-cells.mjs. Do not edit.\n// Each great building's closed cells: what of its plan they belong to, then the cells.\nexport const CELLS = {\n${lines.join('\n')}\n}\n`)
  console.log(greats.length + ' buildings')
  process.exit(0)
}
