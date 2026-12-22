// A deploy in the middle of a page load, forwards and backwards, with the real Caddy, the server's own rome.sh and
// rome.caddy, and WebKit. Nothing here touches the live server.
//   CADDY=<caddy binary> SERVER=<little-stalling-server>/server/rome OLD=<dist> A=<dist> N=<dist> [ONLY=forward,back,...] node tests/one-build.js
// OLD: a build from before b/<build>/. A: this build. N: a later one, best with the bigger map (MOVED=1), where a save
// converted twice shows at once. PLAIN=1: the server files don't have /b/ yet, so older builds can't be fetched.
import assert from 'node:assert/strict'
import { spawn, spawnSync, execFileSync } from 'node:child_process'
import { chmodSync, cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, realpathSync, rmSync, writeFileSync } from 'node:fs'
import http from 'node:http'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
process.env.PLAYWRIGHT_BROWSERS_PATH ??= '0'
const { webkit, devices } = await import('playwright')
const { CADDY, SERVER, PLAIN } = process.env
const T = realpathSync(mkdtempSync(join(tmpdir(), 'one-build-'))), ROOT = join(T, 'server'), W = join(ROOT, 'srv/www/rome')
const inner = 8100 + (process.pid % 800), admin = inner + 900

// ---- the pretend server: rome.sh as it is, with stand-ins for the machine around it
for (const d of [W, ROOT + '/etc/caddy/sites', ROOT + '/etc/systemd/system', ROOT + '/usr/local/lib/little-stalling', T + '/bin', T + '/send/rome-mp', T + '/dist']) mkdirSync(d, { recursive: true })
const tool = (name, text) => (writeFileSync(T + '/bin/' + name, '#!/bin/bash\n' + text + '\n'), chmodSync(T + '/bin/' + name, 0o755))
for (const n of ['useradd', 'id', 'chown']) tool(n, 'exit 0')
tool('curl', 'printf 200')
tool('caddy', `exec "${CADDY}" "$@"`)
tool('systemctl', `case "$1 $2" in "reload caddy") exec "${CADDY}" reload --config "$ROOT/etc/caddy/Caddyfile" --address 127.0.0.1:${admin} >/dev/null 2>&1;; is-active*) echo active;; esac; exit 0`)
tool('date', 'n=$(($(cat "$ROOT/clock" 2>/dev/null || echo 100000)+1)); echo $n > "$ROOT/clock"; echo 20261222-$n')
tool('head', 'if [ "$1 $2" = "-n -5" ]; then exec /usr/bin/python3 -c "import sys;sys.stdout.writelines(sys.stdin.readlines()[:-5])"; fi; exec /usr/bin/head "$@"') // (GNU's, for the settings before this)
tool('mv', 'if [ "$1" = -T ]; then exec /usr/bin/python3 -c "import os,sys;os.rename(sys.argv[1],sys.argv[2])" "$2" "$3"; fi; exec /bin/mv "$@"')
writeFileSync(ROOT + '/etc/caddy/Caddyfile', `{\n\tadmin 127.0.0.1:${admin}\n\tauto_https off\n\tpersist_config off\n}\nimport ${ROOT}/etc/caddy/sites/*.caddy\n`)
cpSync(SERVER + '/rome.sh', T + '/send/rome.sh')
// The only changes to the settings: this machine's address and folder.
writeFileSync(T + '/send/rome.caddy', readFileSync(SERVER + '/rome.caddy', 'utf8').replace('\nrometerra.tirothepa.com {', `\nhttp://127.0.0.1:${inner} {`).replaceAll('/srv/www/rome', W))
for (const f of ['mp.ts', 'rules.ts', 'foes.ts', 'turf.json', 'little-stalling-rome-mp.service']) writeFileSync(T + '/send/rome-mp/' + f, 'x')

// The builds as sent, with a window onto the game for the checks.
const builds = {}
for (const k of ['OLD', 'A', 'N']) {
  cpSync(process.env[k], T + '/dist/' + k, { recursive: true })
  const b = existsSync(T + '/dist/' + k + '/b') ? readdirSync(T + '/dist/' + k + '/b')[0] : null
  const main = T + '/dist/' + k + (b ? '/b/' + b : '') + '/main.js'
  writeFileSync(main, readFileSync(main, 'utf8') + `\nwindow.__t={p,s,save,name:'${k}'}`)
  builds[k] = b
}
const deploy = (k) => {
  rmSync(T + '/send/dist', { recursive: true, force: true })
  cpSync(T + '/dist/' + k, T + '/send/dist', { recursive: true })
  const r = spawnSync('bash', [T + '/send/rome.sh'], { env: { ...process.env, ROOT, PATH: T + '/bin:' + process.env.PATH }, encoding: 'utf8' })
  if (r.status) { writeFileSync(ROOT + '/etc/caddy/sites/rome.caddy', readFileSync(T + '/send/rome.caddy')); throw Error(r.stdout + r.stderr + spawnSync(CADDY, ['validate', '--config', ROOT + '/etc/caddy/Caddyfile'], { encoding: 'utf8' }).stderr.slice(-600)) }
}
// Back by hand, as the notes say.
const back = (k) => {
  const rel = readdirSync(W + '/releases').sort().reverse().find((r) => (builds[k] ? existsSync(W + '/releases/' + r + '/b/' + builds[k]) : !existsSync(W + '/releases/' + r + '/b')))
  execFileSync('bash', ['-c', 'cd "$0" && touch "$(readlink current)" && ln -sfn "releases/$1" current.new && mv -T current.new current', W, rel], { env: { ...process.env, PATH: T + '/bin:' + process.env.PATH } })
}
writeFileSync(ROOT + '/etc/caddy/sites/none.caddy', '')
const caddy = spawn(CADDY, ['run', '--config', ROOT + '/etc/caddy/Caddyfile'], { stdio: ['ignore', 'ignore', 'ignore'] })
for (let n = 0; n < 50 && !(await fetch(`http://127.0.0.1:${admin}/config/`).then((r) => r.ok, () => 0)); n++) await new Promise((r) => setTimeout(r, 100))

// The browser talks to Caddy through this, which only counts, swaps files when told to, and can hold a request while a deploy happens.
let log = [], hold = null, swap = null
const front = http.createServer(async (q, r) => {
  if (hold && hold.when(q.url, log.length)) { const h = hold; hold = null; h.act() }
  const path = swap?.(q.url) ?? q.url
  log.push(q.url)
  const up = http.request({ host: '127.0.0.1', port: inner, path, method: q.method, headers: { ...q.headers, host: '127.0.0.1:' + inner } }, (a) => (r.writeHead(a.statusCode, a.headers), a.pipe(r)))
  up.on('error', () => r.destroy())
  q.pipe(up)
})
await new Promise((r) => front.listen(0, '127.0.0.1', r))
const url = 'http://127.0.0.1:' + front.address().port + '/?hour=11'
let browser = null
const errors = []

const KEY = 'via-sacra-1'
process.env.ROME_MAP = '1'
const { fresh } = await import('../game.js')
const { packSave } = await import('../regions.js')
const { savable } = await import('../savespot.js')
const SAVE = JSON.stringify(savable(packSave({ ...fresh(), gold: 55, serial: 1, played: 10, track: 'orders', tips: 255, x: 150, z: -60, ground: [{ id: 1, k: 'coin', n: 2, x: 152, z: -61, at: 5 }] }, null)))
// One phone: its own store and cache, kept from page to page.
async function phone() {
  browser ??= await webkit.launch()
  const c = await browser.newContext({ ...devices['iPhone 13'], viewport: { width: 393, height: 659 }, deviceScaleFactor: 1 })
  await c.addInitScript(([k, v]) => {
    if (localStorage.getItem(k) === null) localStorage.setItem(k, v)
    localStorage.setItem('rometerra.guide', '{"off":true}')
    localStorage.setItem('loads', +(localStorage.getItem('loads') || 0) + 1)
  }, [KEY, SAVE])
  const page = await c.newPage()
  page.on('pageerror', (e) => errors.push(e.message.slice(0, 160)))
  const ready = () => page.waitForFunction(() => window.__t || document.querySelector('#sorry'), null, { timeout: 30000 }).catch(() => 0)
  return {
    page,
    loads: () => page.evaluate(() => +localStorage.getItem('loads')),
    slot: () => page.evaluate((k) => localStorage.getItem(k), KEY),
    async open() { await page.goto(url, { waitUntil: 'commit' }).catch(() => 0); await ready(); await page.waitForTimeout(300); return this.see() },
    async reload() { await page.reload({ waitUntil: 'commit' }); await ready(); await page.waitForTimeout(300); return this.see() },
    see: () => page.evaluate(() => ({ name: window.__t?.name ?? null, stamps: [...(window.romeFiles || [])], page: window.rome?.build ?? null, at: window.__t && [__t.p.x, __t.p.z], sorry: !!document.querySelector('#sorry') })),
    save: () => page.evaluate(() => __t.save()),
    late: () => page.evaluate(async (b) => {
      const o = {}
      for (const f of ['ink2-games-ui', 'landmark-near-portunus', 'landmark-near-round', 'landmark-near-tabularium', 'houses-near', 'ostia-view'])
        o[f] = await import(new URL((window.rome ? 'b/' + rome.build + '/' : '') + f + '.js', location.origin + '/').href).then((m) => (window.rome && f === 'ostia-view' && m.load ? m.load() : 0)).then(() => 'ok', (e) => String(e.message).slice(0, 90))
      return { ...o, stamps: [...(window.romeFiles || [])] }
    }, null),
    close: () => c.close(),
  }
}
const place = process.env.MOVED ? { OLD: [150, -60], A: [150, -60], N: [188, -75] } : { OLD: [150, -60], A: [150, -60], N: [150, -60] }
// The page is one build's from end to end, and he stands where he should in it; the file always says (150, -60).
async function sound(h, see, name, note) {
  assert.equal(see.name, name, note + ': the build')
  assert.ok(!see.sorry, note)
  if (builds[name]) assert.deepEqual([see.page, ...see.stamps], [builds[name], builds[name]], note + ': one build')
  assert.deepEqual(see.at, place[name], note + ': where he stands')
  await h.save()
  const f = JSON.parse(await h.slot())
  assert.deepEqual([f.x, f.z, f.gold, f.ground[0].x, f.ground[0].z], [150, -60, 55, 152, -61], note + ': the save')
}
const done = (ok) => { const bad = Object.entries(ok).filter(([k, v]) => k !== 'stamps' && v !== 'ok'); assert.deepEqual(bad, []); assert.ok(ok.stamps.length <= 1, 'late files of one build') }
const during = (when, act) => (hold = { when, act })
// Where in a load the deploy lands: after the page, after main.js, and well into the modules.
const moments = (k) => { const at = builds[k] ? '/b/' + builds[k] + '/' : '/'; return { 'after the page': (u) => u.startsWith(at + 'style.css') || u === at + 'voice-index.js', 'after main.js': (u) => u === at + 'world.js', 'after 60 files': (u, n) => n > 60 && u.endsWith('.js') } }

const cases = {
  // The page of today's builds, the deploy of the new kind in the middle, straight to the bigger map: the worst case.
  async today() {
    for (const [when, at] of Object.entries(moments('OLD'))) {
      deploy('OLD')
      const h = await phone()
      log = []
      during(at, () => deploy('N'))
      const see = await h.open()
      const loads = await h.loads()
      console.log('  today’s page, N deployed ' + when + ':', JSON.stringify(see), 'page loads', loads, 'files', log.length)
      assert.ok(!hold, 'the deploy happened'); assert.ok(loads <= 2, 'no loop')
      if (see.name) await sound(h, see, see.name, when)
      else assert.equal(await h.slot(), SAVE, when + ': the save is untouched')
      for (let n = 0; n < 2; n++) await sound(h, await h.reload(), 'N', when + ', reloaded')
      await h.close()
    }
  },
  // Today's page, in the browser's cache or left open, when the new kind arrives.
  async kept() {
    deploy('OLD')
    const h = await phone(), open = await phone()
    await sound(h, await h.open(), 'OLD', 'before')
    await sound(open, await open.open(), 'OLD', 'before')
    deploy('N')
    const late = await open.late()
    console.log('  today’s page left open, its late files:', JSON.stringify(late))
    if (!PLAIN) done(late)
    assert.ok(late.stamps.length === 0, 'none of them from the new build')
    await open.save(); assert.equal(JSON.parse(await open.slot()).x, 150)
    const see = await h.open()
    console.log('  opened again with the old one in its cache:', JSON.stringify(see), 'page loads', await h.loads())
    await sound(h, see, see.name, 'again')
    await sound(h, await h.reload(), 'N', 'reloaded')
    await sound(open, await open.reload(), 'N', 'reloaded')
    await h.close(); await open.close()
  },
  async forward() { await across('A', 'N', () => deploy('N')) },
  async back() { await across('N', 'A', () => back('A')) },
  // Right back to a build of today's kind.
  async backToToday() { await across('N', 'OLD', () => back('OLD')) },
  // A file of another build under this build's address, which nothing should ever serve: once, then always.
  async mixed() {
    for (const always of [false, true]) {
      deploy('N'); deploy('A')
      const h = await phone()
      let n = 0
      const file = '/b/' + builds.A + '/world.js'
      swap = (u) => (u === file && (always || !n++) ? '/b/' + builds.N + '/world.js' : null)
      const see = await h.open()
      if (!always) await h.page.waitForFunction(() => window.__t, null, { timeout: 20000 })
      console.log('  another build’s world.js ' + (always ? 'every time' : 'once') + ':', JSON.stringify(always ? see : await h.see()), 'page loads', await h.loads())
      assert.equal(await h.loads(), 2, 'one reload, no more')
      if (always) {
        assert.ok(see.sorry && !see.name); assert.equal(await h.slot(), SAVE, 'the save is untouched')
        await h.page.waitForTimeout(3000); assert.equal(await h.loads(), 2)
        await h.page.screenshot({ path: '.playtest/one-build-sorry.png' })
        swap = null
        await h.page.click('#sorry button'); await h.page.waitForFunction(() => window.__t, null, { timeout: 20000 }).catch(() => 0)
        console.log('  put right, Try again:', JSON.stringify(await h.see()))
      } else await sound(h, await h.see(), 'A', 'mended')
      swap = null
      await h.close()
    }
  },
  // What a browser may keep, and what it may not.
  async headers() {
    deploy('A'); deploy('N')
    const get = async (p, o = {}) => { const r = await fetch('http://127.0.0.1:' + inner + p, o); await r.arrayBuffer(); return [r.status, r.headers.get('cache-control')] }
    assert.deepEqual(await get('/'), [200, 'no-cache'])
    for (const f of ['/app.webmanifest', '/seal.png', '/main.js']) assert.deepEqual(await get(f), [200, 'no-cache'], f)
    for (const k of ['A', 'N']) assert.deepEqual(await get('/b/' + builds[k] + '/world.js'), [200, 'public, max-age=31536000, immutable'], k)
    for (const p of ['/b/' + builds.N + '/nothing.js', '/b/000000000000/world.js', '/nothing.js', '/b/']) assert.deepEqual(await get(p), [404, 'no-store'], p)
    deploy('OLD'); deploy('N')
    assert.deepEqual(await get('/ink2-games-ui.js'), PLAIN ? [404, 'x'] : [200, 'no-cache'], 'a late file of a page from before /b/')
    assert.deepEqual(await get('/nothing.js'), [404, 'no-store'])
    const tag = async () => (await fetch('http://127.0.0.1:' + inner + '/')).headers
    const was = await tag(); assert.equal((await fetch('http://127.0.0.1:' + inner + '/', { headers: { 'if-none-match': was.get('etag') } })).status, 304, 'the same page: nothing sent')
    deploy('A'); deploy('N'); back('A'); assert.equal((await fetch('http://127.0.0.1:' + inner + '/', { headers: { 'if-none-match': was.get('etag'), 'if-modified-since': was.get('last-modified') } })).status, 200, 'an older page after a step back is still sent')
    console.log('  all as they should be')
  },
}
// A page of `from` with `act` in the middle of its load: it finishes as `from`, its late files too, and the next load is `to`.
async function across(from, to, act) {
  for (const [when, at] of Object.entries(moments(from))) {
    if (to === 'OLD') deploy('OLD')
    deploy('A'); if (from === 'N') deploy('N')
    const h = await phone()
    log = []
    during(at, act)
    const see = await h.open()
    assert.ok(!hold, 'the change happened')
    console.log('  ' + from + ', ' + to + ' live ' + when + ':', JSON.stringify(see), 'page loads', await h.loads())
    if (PLAIN) { assert.ok((await h.loads()) <= 2); if (see.name) await sound(h, see, see.name, when); else assert.equal(await h.slot(), SAVE) }
    else {
      assert.equal(await h.loads(), 1)
      await sound(h, see, from, when)
      done(await h.late())
    }
    for (let n = 0; n < 2; n++) await sound(h, await h.reload(), to, when + ', reloaded')
    if (to !== 'OLD') done(await h.late())
    await h.close()
  }
}
let bad = 0
try {
  for (const name of (process.env.ONLY || Object.keys(cases).join(',')).split(',')) {
    console.log(name)
    try { await cases[name](); console.log('ok   ' + name) } catch (e) { bad++; hold = swap = null; console.log('FAIL ' + name + ': ' + e.message.slice(0, 700)) }
  }
} finally {
  await browser?.close(); caddy.kill(); front.close(); rmSync(T, { recursive: true, force: true })
}
console.log('page errors', [...new Set(errors)].slice(0, 8))
process.exit(bad ? 1 : 0)
