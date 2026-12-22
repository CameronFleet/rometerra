// The test build as it will be served: /trial/<random>/ on another site's address, its security policy, gzip as it goes.
// Nothing may be refused or missing, nothing asked for outside the folder, nobody met online, and a live save kept at the
// same address must be the same, byte for byte, afterwards. (npm run build:test first; a browser: heavy.sh)
import http from 'node:http'
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { gzipSync, brotliCompressSync, constants } from 'node:zlib'
import { extname, join, resolve } from 'node:path'
import { execFileSync } from 'node:child_process'
import { before, started } from '../m3-meter.js'
process.env.PLAYWRIGHT_BROWSERS_PATH = '0'
const { webkit, devices } = await import('playwright')
const root = resolve(process.env.DIR || 'dist-test'), BASE = '/trial/abc123/', wait = (ms) => new Promise((r) => setTimeout(r, ms))
export const POLICY = "default-src 'self' blob: data:; script-src 'self' 'unsafe-inline' blob:; style-src 'self' 'unsafe-inline'; img-src 'self' blob: data:; connect-src 'self' blob: data:; worker-src 'self' blob:; media-src 'self' blob: data:; object-src 'none'; frame-ancestors 'none'"
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.mp3': 'audio/mpeg', '.woff2': 'font/woff2', '.bin': 'application/octet-stream' }
const gz = new Map(), squeezed = (f) => !/\.(png|jpg|webp|mp3|woff2)$/.test(f)
const pack = (f, how = 'gzip') => { const k = how + f; if (!gz.has(k)) { const b = readFileSync(join(root, f)); gz.set(k, !squeezed(f) ? b : how === 'gzip' ? gzipSync(b, { level: 6 }) : brotliCompressSync(b, { params: { [constants.BROTLI_PARAM_QUALITY]: how === 'br11' ? 11 : 5 } })) } return gz.get(k) }
const asked = [], bad = []
const server = http.createServer((q, r) => {
  const path = decodeURIComponent(q.url.split('?')[0])
  if (q.headers.upgrade) bad.push('upgrade ' + path)
  if (path === '/blank') return r.writeHead(200, { 'content-type': 'text/html' }).end('<!doctype html>blank')
  if (!path.startsWith(BASE)) { bad.push('outside: ' + path); return r.writeHead(404).end() }
  const f = path.slice(BASE.length) || 'index.html'
  try {
    if (f.includes('..') || !statSync(join(root, f)).isFile()) throw 0
    const body = pack(f)
    asked.push({ f, t: Date.now(), gzip: body.length, raw: statSync(join(root, f)).size })
    r.writeHead(200, { 'content-type': TYPES[extname(f)] || 'application/octet-stream', ...(squeezed(f) && { 'content-encoding': 'gzip' }), 'content-security-policy': POLICY, 'x-robots-tag': 'noindex', 'cache-control': 'max-age=60', 'content-length': body.length }).end(body)
  } catch { bad.push('missing: ' + f); r.writeHead(404).end() }
})
server.on('upgrade', (q, s) => (bad.push('websocket ' + q.url), s.destroy()))
await new Promise((r) => server.listen(0, '127.0.0.1', r))
const site = 'http://127.0.0.1:' + server.address().port, results = []
const check = (name, ok, more = '') => (results.push(ok), console.log(ok ? 'ok  ' : 'FAIL', name, more))
const old = before(), browser = await webkit.launch(), ctx = await browser.newContext({ ...devices['iPhone 13'] })
const watch = (page, out) => {
  page.on('pageerror', (e) => out.push('error ' + e.message)); page.on('websocket', (w) => bad.push('websocket ' + w.url()))
  page.on('request', (q) => !/^(blob|data):/.test(q.url()) && !q.url().startsWith(site + BASE) && !q.url().endsWith('/blank') && bad.push('request outside: ' + q.url()))
  page.on('console', (m) => ['error', 'warning'].includes(m.type()) && !/GPU stall/.test(m.text()) && out.push(m.type() + ' ' + m.text().slice(0, 220)))
}
// A live game's save and settings, at the very same address.
const blank = await ctx.newPage()
await blank.goto(site + '/blank')
const LIVE = { 'via-sacra-1': JSON.stringify({ version: 3, x: 5, z: 9, gold: 1234, note: 'é ✓' }), 'via-sacra-1:trial-map2': 'other', 'rometerra.guide': '{"off":false}', 'rometerra.name': 'Lucius' }
await blank.evaluate((l) => { for (const k in l) localStorage.setItem(k, l[k]); sessionStorage.setItem('rometerra.reload', 'live') }, LIVE)
const said = [], page = await ctx.newPage()
watch(page, said)
await page.addInitScript(() => { window.__csp = []; document.addEventListener('securitypolicyviolation', (e) => __csp.push(e.violatedDirective + ' ' + e.blockedURI)) })
const t0 = Date.now()
await page.goto(site + BASE)
await page.waitForFunction(() => globalThis.romeTest?.view, null, { timeout: 60000 })
await wait(1500)
const beforeTap = Date.now()
await page.locator('#begin').tap()
await wait(9000)
const firstStep = Date.now()
if (process.env.OUT) await page.screenshot({ path: process.env.OUT + '/trial-start.png' })
// The opening's cards, if any, then a walk between areas.
const walk = await page.evaluate(async () => {
  const { nearest, route } = await import(document.querySelector('script[src*="main.js"]').src.replace('main.js', 'world.js')), p = romeTest.p, line = route(nearest({ x: 0, z: 15 }), nearest({ x: -112, z: -537 })), t0 = performance.now()
  let s = 0, k = 0
  await new Promise((ok) => { let last = performance.now(); const f = () => { const now = performance.now(); let go = ((now - last) / 1000) * 15; last = now; while (go > 0 && k < line.length) { const q = line[k], d = Math.hypot(q.x - p.x, q.z - p.z); if (d <= go) (p.x = q.x), (p.z = q.z), (go -= d), (s += d), k++; else (p.x += ((q.x - p.x) * go) / d), (p.z += ((q.z - p.z) * go) / d), (s += go), (go = 0) } k < line.length && now - t0 < 60000 ? requestAnimationFrame(f) : ok() }; requestAnimationFrame(f) })
  return Math.round(s)
})
await wait(5000)
const state = await page.evaluate(() => ({ s: globalThis.__stream?.state(), csp: __csp, panel: romePanel.text(), keys: [...Array(localStorage.length)].map((_, i) => localStorage.key(i)) }))
if (process.env.OUT) await page.screenshot({ path: process.env.OUT + '/trial-walked.png' })
check('walked between areas', walk > 300, walk + ' m; ' + state.s?.areas.in + ' squares in, ' + state.s?.made + ' made, ' + state.s?.fetched + ' building files, failed ' + state.s?.fetchFailed)
check('loading by area is on, on the bigger map', state.s?.stage === 'ready' && state.s.fetchFailed === 0)
check('nothing refused by the security policy', state.csp.length === 0, state.csp.slice(0, 5).join(' | '))
check('no errors or warnings', said.length === 0, said.slice(0, 5).join(' | '))
console.log('the panel says:\n  ' + state.panel.replaceAll('\n', '\n  ')); console.log('its keys:', state.keys.join(', '))
const real = () => blank.evaluate(() => ({ all: Object.fromEntries([...Array(localStorage.length)].map((_, i) => [localStorage.key(i), localStorage.getItem(localStorage.key(i))])), session: sessionStorage.getItem('rometerra.reload') }))
const same = async (when) => { const now = await real(), l = Object.entries(LIVE).every(([k, v]) => now.all[k] === v), extra = Object.keys(now.all).filter((k) => !(k in LIVE) && !k.startsWith('rometerra-test/')); check('the live save is the same, byte for byte, ' + when, l && !extra.length, extra.join()) ; return now }
const now = await same('after playing')
check('its own save is under its own name', Object.keys(now.all).includes('rometerra-test/rometerra-test-build'))
// Safari ending the page: only this test's own page process, by its exact number.
const own = started(old).filter((p) => p.kind === 'page'), mb = own.map(({ pid }) => [pid, +(execFileSync('footprint', ['-p', String(pid)], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).match(/Footprint: ([\d.]+) MB/)?.[1] || 0)]).sort((a, b) => b[1] - a[1])
if (mb[0]?.[1] > 200) process.kill(mb[0][0], 'SIGKILL')
await wait(1500)
const again = await ctx.newPage(), saidAgain = []
watch(again, saidAgain)
await again.goto(site + BASE)
await again.waitForFunction(() => globalThis.romePanel, null, { timeout: 60000 })
await again.waitForFunction(() => globalThis.romeTest?.view, null, { timeout: 60000 })
await wait(2500)
const mark = await again.evaluate(() => romePanel.restarts[0]?.text)
check('after a crash it says where and when', /^The page restarted at .+\(-?\d+, -?\d+\), after /.test(mark || ''), mark)
if (process.env.OUT) await again.screenshot({ path: process.env.OUT + '/trial-after-crash.png' })
await again.goto(site + BASE + '?stream=0')
await again.waitForFunction(() => globalThis.romeTest?.view, null, { timeout: 60000 })
await wait(2500)
check('?stream=0 turns loading by area off, and a page he left is not called a crash', await again.evaluate(() => !globalThis.__stream && romePanel.restarts.length === 1))
check('no errors the second time', saidAgain.length === 0, saidAgain.slice(0, 4).join(' | '))
await same('at the end')
check('nothing missing, nothing outside the folder, nobody met online', bad.length === 0, [...new Set(bad)].slice(0, 6).join(' | '))
// ---- What it weighs
const all = readdirSync(root, { recursive: true }).filter((f) => statSync(join(root, f)).isFile()), M = (n) => (n / 1048576).toFixed(1) + ' MB', sum = (l, how) => l.reduce((n, f) => n + pack(f, how).length, 0)
const uniq = (l) => [...new Set(l.map((a) => a.f))], first = uniq(asked.filter((a) => a.t < beforeTap)), step = uniq(asked.filter((a) => a.t < firstStep)), whole = uniq(asked)
const kinds = {}; for (const f of all) { const e = extname(f) || '(none)'; (kinds[e] ??= [0, 0])[0]++; kinds[e][1] += pack(f).length }
console.log('file types:', Object.entries(kinds).map(([k, [n, b]]) => `${k} ${n} = ${M(b)}`).join(', '))
console.log('all', all.length, 'files:', M(all.reduce((n, f) => n + statSync(join(root, f)).size, 0)), 'as they are,', M(sum(all)), 'with gzip')
const big = all.map((f) => [pack(f).length, f]).sort((a, b) => b[0] - a[0])[0]; console.log('largest as served:', M(big[0]), big[1])
for (const [n, l] of [['before Begin can be tapped', first], ['before his first step (9 s after Begin)', step], ['with the walk of ' + walk + ' m', whole]]) console.log(n + ':', l.length, 'files, gzip', M(sum(l)), ' Brotli 5', M(sum(l, 'br5')), ...(l === first ? [' Brotli 11', M(sum(l, 'br11'))] : []))
console.log('ready in', beforeTap - t0 - 1500, 'ms on this Mac,', results.every(Boolean) ? 'ALL OK' : 'SOMETHING FAILED')
await browser.close(); server.close(); process.exit(results.every(Boolean) ? 0 : 1)
