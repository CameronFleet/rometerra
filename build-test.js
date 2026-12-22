// The test build for a phone (npm run build:test): the bigger map, loading by area on, a save of its own, no multiplayer,
// and test-panel.js. It is the ordinary build (build.js, untouched) with a few exact changes made afterwards; each must
// be found exactly once, or nothing is written. Bake first: ROME_MAP=2 node tools/stream-bake.js (opens a browser).
import { createHash } from 'node:crypto'
import { execFileSync } from 'node:child_process'
import { mkdir, readFile, readdir, rename, rm, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { gzipSync } from 'node:zlib'
import { planSign } from './stream-plan.js'
const out = process.env.OUT || 'dist-test'
if (out === 'dist') throw Error('dist is for the live build')
execFileSync(process.execPath, ['build.js'], { env: { ...process.env, OUT: out }, stdio: 'inherit' })
const [first] = await readdir(join(out, 'b')), index = JSON.parse(await readFile('stream-baked/index.json'))
new Function(await readFile('city-data.js', 'utf8'))()
if (index.sign !== planSign()) throw Error(`The buildings were baked for plan "${index.sign}", this is "${planSign()}". Run: ROME_MAP=2 node tools/stream-bake.js`)
// A name of its own, so that no browser mixes two test builds.
const hash = createHash('sha256').update(first)
for (const f of ['build-test.js', 'test-panel.js']) hash.update(await readFile(f))
const baked = (await readdir('stream-baked')).filter((f) => /^(index\.json|far\.bin|near-\d+\.bin)$/.test(f)).sort()
for (const f of baked) hash.update(f).update(await readFile('stream-baked/' + f))
const build = 't' + hash.digest('hex').slice(0, 11), dir = join(out, 'b', build)
await rename(join(out, 'b', first), dir)
async function change(file, pairs) {
  let s = await readFile(file, 'utf8')
  for (const [a, b] of pairs) {
    if (s.split(a).length !== 2) throw Error(`${file}: expected once, found ${s.split(a).length - 1} times: ${a}`)
    s = s.replace(a, () => b)
  }
  await writeFile(file, s)
}
await change(join(dir, 'extent.js'), [['export const LIVE = 1', 'export const LIVE = 2']])
await change(join(dir, 'game.js'), [["export const saveKey = 'via-sacra-1'", "export const saveKey = 'rometerra-test-build'"]])
await change(join(dir, 'presence.js'), [["  const q = new URLSearchParams(loc.search).get('mp')\n", "  return null // (the test build meets nobody)\n  const q = new URLSearchParams(loc.search).get('mp')\n"]])
await change(join(dir, 'stream-plan.js'), [["export const streaming = asked.get('stream') === '1'", "export const streaming = asked.get('stream') !== '0'"]])
await change(join(dir, 'stream-worker.js'), [["at.get('map') === '2' ? import('./city-data.js') : Promise.resolve()", "import('./city-data.js')"]])
await change(join(dir, 'main.js'), [["let view\ntry {\n", "let view\nglobalThis.romeTest = { p, s, get view() { return view }, get path() { return path }, get patrol() { return patrol } }\ntry {\n"]])
await writeFile(join(dir, 'test-panel.js'), `(globalThis.romeFiles??=new Set()).add("${build}");` + (await readFile('test-panel.js', 'utf8')))
for (const f of await readdir(dir, { recursive: true }))
  if (f.endsWith('.js') && !f.startsWith('vendor')) { const s = await readFile(join(dir, f), 'utf8'); if (s.includes(`add("${first}")`)) await writeFile(join(dir, f), s.replace(`add("${first}")`, `add("${build}")`)) }
await mkdir(join(dir, 'stream-baked'), { recursive: true })
// Squeezed here and unpacked by the page (stream-baked.js): the server sends .bin files as they are.
for (const f of baked) await writeFile(join(dir, 'stream-baked', f), f === 'index.json' ? JSON.stringify({ ...index, gzip: true }) : gzipSync(await readFile('stream-baked/' + f), { level: 9 }))
// Before anything else runs: every key this page keeps gets a name of its own, so it can neither read nor write what the
// live game kept, even at the same address. If a browser will not allow that, the page stops here.
const guard = `<script>
      // TEST BUILD (build-test.js)
      for (const kind of ['localStorage', 'sessionStorage']) {
        const real = window[kind], PRE = 'rometerra-test/'
        const own = () => { const l = []; for (let i = 0; i < real.length; i++) real.key(i).startsWith(PRE) && l.push(real.key(i)); return l }
        const mine = { getItem: (k) => real.getItem(PRE + k), setItem: (k, v) => real.setItem(PRE + k, v), removeItem: (k) => real.removeItem(PRE + k), clear: () => own().forEach((k) => real.removeItem(k)), key: (i) => own()[i]?.slice(PRE.length) ?? null, get length() { return own().length } }
        try { Object.defineProperty(window, kind, { value: mine, configurable: false }) } catch {}
        if (window[kind] !== mine) { document.write('<p>This test page can’t keep its save apart in this browser, so it has stopped.</p>'); throw Error('no separate storage') }
      }
      window.WebSocket = class { constructor() { throw Error('The test build meets nobody') } }
    </script>
    `
// On the title, in the page itself, so that a browser too old for the scripts shows it too.
const note = `<div id="testNote" style="position:fixed;inset:auto 0 0;z-index:9000;padding:8px 16px calc(8px + env(safe-area-inset-bottom));background:#201a18e6;color:#f3e6c8;font:12px/1.4 system-ui;text-align:center;pointer-events:none">TEST BUILD, for iOS 16.4 or later. It has a save of its own; your journey in the real game is not touched. If something goes wrong, tell Tiro what happened, and the position shown.</div>
    <script>addEventListener('click', (e) => e.target.closest?.('#begin') && document.querySelector('#testNote')?.remove(), true); if (romeNews.length) { const n = document.createElement('div'); n.style.cssText = 'color:#ffe1ab;margin-top:4px'; n.textContent = 'New: ' + romeNews.join(' · '); document.querySelector('#testNote').append(n) } if (!window.DecompressionStream) document.querySelector('#testNote').textContent = 'This test needs iOS 16.4 or later.'</script>
    `
// How often the phone asks for a frame while nothing is drawn: the game's own script waits for it (under two seconds).
const rate = `<link rel="modulepreload" href="b/${first}/main.js">
    <script>
      addEventListener('DOMContentLoaded', () => {
        const start = () => { const was = document.querySelector('script[data-src]'), now = document.createElement('script'); now.type = 'module'; now.src = was.dataset.src; now.onerror = () => rome.again(); was.replaceWith(now) }
        const gaps = []
        let last = 0, done = false
        const end = () => { if (done) return; done = true; if (gaps.length > 9) window.romeRate = Math.round(1000 / gaps.sort((a, b) => a - b)[gaps.length >> 1]); start() }
        const f = (t) => { if (last) gaps.push(t - last); last = t; gaps.length < 40 && !done ? requestAnimationFrame(f) : end() }
        requestAnimationFrame(f)
        setTimeout(end, 2000) // (a page in the background gets no frames)
      })
    </script>
    `
await change(join(out, 'index.html'), [
  ['    <script>\n      // The page and its scripts are one build', '    ' + guard + '<script>\n      // The page and its scripts are one build'],
  ['<link rel="manifest" href="app.webmanifest">', ''],
  ['<title>Rometerra • Rome of Legend</title>', '<title>TEST • Rometerra</title>\n    <meta name="robots" content="noindex,nofollow" />'],
  ["if (/^(127\\.0\\.0\\.1|localhost|\\[::1\\])$/.test(location.hostname) && new URLSearchParams(location.search).get('map') === '2') document.write", 'document.write'],
  [`<script type="module" src="b/${first}/main.js"`, `${note}<script type="module" src="b/${first}/test-panel.js"></script>\n    ${rate}<script type="module-later" data-src="b/${first}/main.js"`],
])
const page = join(out, 'index.html')
await writeFile(page, (await readFile(page, 'utf8')).replaceAll(first, build))
// What's new, for the panel and the title (NEWS: up to three lines).
const news = (process.env.NEWS || '').split('\n').map((l) => l.trim()).filter(Boolean).slice(0, 3)
await change(page, [['<div id="testNote"', `<script>window.romeNews = ${JSON.stringify(news).replaceAll('<', '\\u003c')}</script>\n    <div id="testNote"`]])
// The two files that help pages kept from before 22 Dec are for the live address only.
await rm(join(out, 'main.js'))
await rm(join(out, 'voice-index.js'))
for (const f of await readdir(dir, { recursive: true })) if (f.endsWith('/LICENSE')) await rename(join(dir, f), join(dir, f + '.txt'))
// The server gives this one no type, and a test isn't for the home screen.
for (const f of [join(out, 'app.webmanifest'), join(dir, 'app.webmanifest')]) await rm(f)
for (const f of await readdir(out, { recursive: true })) if (f.split('/').some((k) => k.startsWith('.'))) throw Error('a dot-file: ' + f)
if (process.env.BUILT) await writeFile(process.env.BUILT, build)
console.log(`Test build ready in ${out}/, build ${build}, ${baked.length} baked files`)
