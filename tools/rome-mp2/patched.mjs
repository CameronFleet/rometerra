// Puts the server patches on a copy of ~/little-stalling-server, as far as they aren't on already (docs/BIGGER-ROME.md).
import { execFileSync, spawnSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
const file = (f) => fileURLToPath(new URL(f, import.meta.url))
export function patched(dir) {
  if (!existsSync(dir + '/.git')) execFileSync('git', ['init', '-q', dir])
  const fits = (...a) => spawnSync('git', ['apply', '--check', ...a], { cwd: dir }).status === 0
  const said = []
  const two = file('server.patch'), one = file('../one-build/server.patch')
  if (fits('-R', two)) return ['both parts are on already']
  // (The second part lies over the first, so it is looked for first.)
  for (const [name, p] of [['one build', one], ['map 2', two]]) {
    if (fits('-R', p)) said.push(name + ': on already')
    else execFileSync('git', ['apply', p], { cwd: dir }), said.push(name + ': put on')
  }
  return said
}
