// What the page has to fetch before Begin, for the loading screen (loading.js): every script main.js needs from the start,
// and the files it asks for first. files: Map of name -> its bytes. Sizes are as sent (the server squeezes scripts).
import { gzipSync } from 'node:zlib'
import { posix } from 'node:path'
export const FIRST = ['main.js', 'city-data.js', 'city-houses.js', 'voice-index.js', 'stream-baked/index.json', 'stream-baked/far.bin']
export function loadList(files, first = FIRST) {
  const out = {}, find = (from, to) => (to === 'three' ? 'node_modules/three/build/three.module.js' : to.startsWith('.') ? posix.join(posix.dirname(from), to) : null)
  const look = [...first]
  for (const f of look) {
    const bytes = files.get(f)
    if (!bytes || f in out) continue
    out[f] = f.endsWith('.bin') ? bytes.length : gzipSync(bytes, { level: 6 }).length
    if (f.endsWith('.js'))
      for (const m of bytes.toString().matchAll(/(?:^|[;\n}])\s*(?:import|export)\s*(?:[\w*{}\s,$]*?\sfrom\s*)?["']([^"'\n]+)["']/g)) {
        const to = find(f, m[1])
        if (to && !(to in out)) look.push(to)
      }
  }
  return out
}
