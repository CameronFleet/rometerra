import test from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync, readdirSync, rmSync, mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { whole } from '../whole.js'
import { publicFiles } from '../files.js'

test('a page runs only with files of its own build', () => {
  assert.ok(whole(undefined, undefined), 'the local server: no stamps')
  assert.ok(whole({ build: 'a' }, new Set(['a'])))
  assert.ok(!whole({ build: 'a' }, new Set(['a', 'b'])))
  assert.ok(!whole({ build: 'a' }, new Set(['b'])))
  assert.ok(!whole(undefined, new Set(['b'])), 'a page from before the stamps')
})

test('the check comes before anything else main.js does', () => {
  const main = readFileSync(new URL('../main.js', import.meta.url), 'utf8')
  const body = main.replace(/^import [\s\S]*? from '[^']+'.*$/gm, '').replace(/^\s*\/\/.*$/gm, '').trim()
  assert.match(body, /^if \(!whole\(\)\) \{/)
})

test('the build: fixed names for the page alone, the rest in a folder named after what is in it', () => {
  const dir = mkdtempSync(join(tmpdir(), 'one-build-')), out = join(dir, 'dist')
  try {
    const make = () => execFileSync(process.execPath, ['build.js'], { env: { ...process.env, OUT: out }, cwd: new URL('..', import.meta.url) })
    make()
    const [build] = readdirSync(join(out, 'b'))
    make()
    assert.deepEqual(readdirSync(join(out, 'b')), [build], 'the same files, the same name')
    assert.match(build, /^[0-9a-f]{12}$/)
    assert.deepEqual(readdirSync(out).sort(), ['app.webmanifest', 'b', 'index.html', 'main.js', 'seal.png', 'voice-index.js'])
    const at = join(out, 'b', build)
    for (const f of publicFiles) if (f !== 'index.html') assert.ok(existsSync(join(at, f.replace('node_modules/', 'vendor/'))), f)
    for (const f of publicFiles)
      if (f.endsWith('.js') && !f.startsWith('node_modules/')) assert.ok(readFileSync(join(at, f), 'utf8').startsWith('(globalThis.romeFiles??=new Set()).add("' + build + '");'), f)
    const page = readFileSync(join(out, 'index.html'), 'utf8')
    for (const [, u] of page.matchAll(/(?:href|src)="([^"]+)"/g)) assert.ok(u.startsWith('b/' + build + '/') || ['seal.png', 'app.webmanifest'].includes(u), u)
    // The two old names only fetch the new page: no game, no save.
    for (const f of ['main.js', 'voice-index.js']) assert.ok(!/localStorage|import/.test(readFileSync(join(out, f), 'utf8')))
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

test('no script asks for a file by an address of the page', () => {
  for (const f of publicFiles) {
    if (!f.endsWith('.js') || f.startsWith('node_modules/')) continue
    const s = readFileSync(new URL('../' + f, import.meta.url), 'utf8').replace(/^\s*\/\/.*$/gm, '')
    // (The call and what follows it: its address may hold brackets of its own.)
    for (const m of s.matchAll(/(?<![.\w])fetch\(|new (?:Worker|Audio)\(/g)) assert.match(s.slice(m.index, m.index + 160), /^fetch\(p\)|import\.meta\.url/, f)
  }
})
