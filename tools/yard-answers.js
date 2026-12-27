// What yards.js finds, worked out once and printed, for tools/written-file.js. The places depend on what lies on the ground by then, so the
// files that set something down run first, in the order in which a page runs them: from main.js, each file's imports before itself.
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
const root = fileURLToPath(new URL('..', import.meta.url)), seen = new Set(), order = []
const visit = (f) => {
  if (seen.has(f)) return
  seen.add(f)
  const text = readFileSync(join(root, f), 'utf8')
  for (const m of text.matchAll(/^(?:import|export)\s[^'"`;]*?from\s*'(\.[^']+)'|^import\s*'(\.[^']+)'/gm)) visit(join(dirname(f), m[1] || m[2]))
  order.push(f)
}
visit('main.js')
const first = order.slice(0, order.indexOf('yards.js')).filter((f) => /\b(blockProp|vacate|seal)\(/.test(readFileSync(join(root, f), 'utf8')))
console.log = console.warn
for (const f of first) await import(join(root, f))
const { packAnswers } = await import('../written.js'), keep = (globalThis.romeAnswers = {}), { mark } = await import('../yards.js')
if (!keep.yards?.length || !mark) throw Error('yards.js was read before its turn')
process.stdout.write(JSON.stringify({ ...packAnswers(keep.yards), mark }))
