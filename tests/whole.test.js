import test from 'node:test'
import assert from 'node:assert/strict'
import { source } from '../tools/source.js' // (a file as the finished game has it)
import { createHash } from 'node:crypto'
import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync, readdirSync, rmSync, mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { whole } from '../src/network/whole.js'
import { publicFiles } from '../files.js'

test('a page runs only with files of its own build', () => {
  assert.ok(whole(undefined, undefined), 'the local server: no stamps')
  assert.ok(whole({ build: 'a' }, new Set(['a'])))
  assert.ok(!whole({ build: 'a' }, new Set(['a', 'b'])))
  assert.ok(!whole({ build: 'a' }, new Set(['b'])))
  assert.ok(!whole(undefined, new Set(['b'])), 'a page from before the stamps')
})

test('the name says what was done to the files too', () => {
  assert.match(readFileSync(new URL('../build.js', import.meta.url), 'utf8'), /createHash\('sha256'\)\.update\(await readFile\(process\.env\.NAMED_AS \|\| 'build\.js'\)\)/)
})

test('the check comes before anything else main.js does', () => {
  const main = source('main.js').toString()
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
    const tune = (f) => /^music\/.*\.mp3$/.test(f)
    for (const f of publicFiles) if (f !== 'index.html' && !tune(f)) assert.ok(existsSync(join(at, f.replace('node_modules/', 'vendor/'))), f)
    // The recordings lie in the folder all releases share: the build names each with its hash and says what has to be there.
    assert.ok(!existsSync(join(at, 'music')))
    const told = readFileSync(join(at, 'music-files.txt'), 'utf8'), list = readFileSync(join(at, 'music-list.js'), 'utf8')
    for (const f of publicFiles)
      if (tune(f)) {
        const sum = createHash('sha256').update(readFileSync(new URL('../' + f, import.meta.url))).digest('hex'), name = f.slice(6, -4) + '.' + sum.slice(0, 12) + '.mp3'
        assert.ok(told.includes(sum + '  ' + name + '\n') && list.includes('"' + name + '"'), f)
      }
    for (const f of publicFiles)
      if (f === 'sunrise.js') assert.doesNotMatch(readFileSync(join(at, f), 'utf8'), /romeFiles|(LIST|ART) = null/) // (it only watches, and has its list and pictures)
      else if (f.endsWith('.js') && !f.startsWith('node_modules/')) assert.ok(readFileSync(join(at, f), 'utf8').startsWith('(globalThis.romeFiles??=new Set()).add("' + build + '");'), f)
    const page = readFileSync(join(out, 'index.html'), 'utf8')
    for (const [, u] of page.matchAll(/(?:href|src)="([^"]+)"/g)) assert.ok(u.startsWith('b/' + build + '/') || ['seal.png', 'app.webmanifest'].includes(u), u)
    // The two old names only fetch the new page: no game, no save.
    for (const f of ['main.js', 'voice-index.js']) assert.ok(!/localStorage|import/.test(readFileSync(join(out, f), 'utf8')))
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

// Every way a script here might ask for a file, and what makes its address the script's own.
function strays(text) {
  const s = text.replace(/^\s*\/\/.*$/gm, ''),
    out = []
  // The first argument of the call that opens at i, brackets and all.
  const first = (i) => {
    let deep = 0, j = i
    for (; j < s.length; j++) {
      if ('([{'.includes(s[j])) deep++
      else if (')]}'.includes(s[j])) { if (!deep--) break }
      else if (s[j] === ',' && !deep) break
    }
    return s.slice(i, j).trim()
  }
  const HERE = /^\s*const HERE = globalThis\.document\?\.currentScript\?\.src\b/m // a plain script (sunrise.js) has no import.meta: the address it was loaded from
  const own = (a) => /^new URL\(.*,\s*(?:import\.meta\.url|HERE)\)$/s.test(a) && (!/HERE\)$/.test(a) || HERE.test(s))
  for (const m of s.matchAll(/(?<![.\w$])(?:(?:window|globalThis|self)\.)?fetch\(|new (?:Worker|SharedWorker|Audio)\(/g)) {
    const a = first(m.index + m[0].length)
    if (!own(a) && !/^\w+$/.test(a + '') && a) out.push(m[0] + a)
    else if (/^\w+$/.test(a) && !s.slice(m.index + m[0].length + a.length).startsWith(') {')) out.push(m[0] + a) // (`fetch(p) {` is Otto's stick)
  }
  for (const m of s.matchAll(/new Image\(/g)) out.push(m[0])
  for (const m of s.matchAll(/\b(?:src|href)\s*=\s*(\\?["'`])(?!seal\.png|https:)[^"'`$]*\.\w{2,11}\1/g)) out.push(m[0])
  for (const m of s.matchAll(/(?:\bimport\(\s*|^\s*(?:(?:import|export)\b.*|\})\s*\bfrom\s+|^import\s+)(["'`])(?!\.{1,2}\/|three\1)[^"'`\n]*\1/gm)) out.push(m[0])
  return out
}
test('no script asks for a file by an address of the page', () => {
  for (const bad of ["window.fetch('data.json')", "fetch('data.json')", "fetch(src)", "new Image().src = 'x.png'", "el.src = 'x.png'", "import('/ostia-view.js')", "import x from '/x.js'", "fetch('data.json').then((r) => new URL('x', import.meta.url))", "new Worker('w.js')", "fetch(new URL('a.webp', HERE))"]) assert.ok(strays(bad).length, bad)
  for (const good of ["fetch(new URL('a.json?v=' + f(1, 2), import.meta.url), { signal })", "import('./a.js')", "import { x } from './a.js'", "import * as T from 'three'", '<img src="seal.png" alt="">', 'fetch(p) {', "const HERE = globalThis.document?.currentScript?.src\nfetch(new URL('a.webp', HERE), { signal })"]) assert.deepEqual(strays(good), [], good)
  for (const f of publicFiles) if (f.endsWith('.js') && !f.startsWith('node_modules/')) assert.deepEqual(strays(source(f).toString()), [], f)
})
