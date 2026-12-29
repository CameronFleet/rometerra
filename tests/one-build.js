// A deploy in the middle of a page load, forwards and backwards, with the real Caddy, the server's own rome.sh and
// rome.caddy, and WebKit. Nothing here touches the live server.
// USE THE LIVE SERVER'S CADDY VERSION (`./site shell`, `caddy version`; 2.11.9 on 22 Dec 2026). Versions differ, and `caddy validate`
// doesn't show it: in 2.11.9 the matcher `file { try_files {path}/ }` no longer fits `/` itself, in 2.10.2 it does. The first
// settings written here passed on 2.10.2 and would have taken the front page away on the live server.
//   CADDY=<caddy binary> SERVER=<little-stalling-server>/server/rome OLD=<dist> A=<dist> N=<dist> [ONLY=forward,back,...] node tests/one-build.js
// OLD: a build from before b/<build>/. A: this build. N: a later one, best with the bigger map (MOVED=1), where a save
// converted twice shows at once. PLAIN=1: the server files don't have /b/ yet, so older builds can't be fetched.
import assert from 'node:assert/strict'
import { spawn, spawnSync, execFileSync } from 'node:child_process'
import { chmodSync, cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, readlinkSync, realpathSync, renameSync, rmSync, writeFileSync } from 'node:fs'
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
for (const f of ['mp.ts', 'rules.ts', 'foes.ts', 'turf.json', 'little-stalling-rome-mp.service', 'little-stalling-rome-mp2.service']) writeFileSync(T + '/send/rome-mp/' + f, 'x')

// A copy that stops half way, when told to.
tool('cp', 'if [ -e "$ROOT/half" ] && [ "$1" = -R ]; then mkdir -p "$3/b"; exec /bin/cp "$2/index.html" "$2/main.js" "$3/no-such-folder/"; fi; exec /bin/cp "$@"')

// The builds as sent, with a window onto the game for the checks.
const builds = {}
for (const k of ['OLD', 'A', 'N']) {
  cpSync(process.env[k], T + '/dist/' + k, { recursive: true })
  const b = existsSync(T + '/dist/' + k + '/b') ? readdirSync(T + '/dist/' + k + '/b')[0] : null
  const main = T + '/dist/' + k + (b ? '/b/' + b : '') + '/main.js'
  writeFileSync(main, readFileSync(main, 'utf8') + `\nwindow.__t={p,s,save,cross,get view(){return view},name:'${k}'}`)
  builds[k] = b
}
// X: A again under another name, for one more deploy.
builds.X = 'feedfacefeed'
cpSync(T + '/dist/A', T + '/dist/X', { recursive: true })
renameSync(T + '/dist/X/b/' + builds.A, T + '/dist/X/b/' + builds.X)
for (const f of readdirSync(T + '/dist/X', { recursive: true })) if (/\.(js|html)$/.test(f)) writeFileSync(T + '/dist/X/' + f, readFileSync(T + '/dist/X/' + f, 'utf8').replaceAll(builds.A, builds.X).replace("name:'A'}", "name:'X'}"))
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
process.on('exit', () => caddy.kill())
for (let n = 0; n < 50 && !(await fetch(`http://127.0.0.1:${admin}/config/`).then((r) => r.ok, () => 0)); n++) await new Promise((r) => setTimeout(r, 100))

// The browser talks to Caddy through this, which only counts, swaps files when told to, and can hold a request while a deploy happens.
let log = [], hold = null, swap = null
const front = http.createServer(async (q, r) => {
  if (hold && hold.when(q.url, log.length)) { const h = hold; hold = null; h.act() }
  const path = swap?.(q.url) ?? q.url
  log.push(q.url)
  if (path.body != null) return r.writeHead(200, { 'content-type': path.type, 'cache-control': 'no-store' }).end(path.body)
  const up = http.request({ host: '127.0.0.1', port: inner, path, method: q.method, headers: { ...q.headers, host: '127.0.0.1:' + inner } }, (a) => (r.writeHead(a.statusCode, a.headers), a.pipe(r)))
  up.on('error', () => r.destroy())
  q.pipe(up)
})
await new Promise((r) => front.listen(0, '127.0.0.1', r))
const url = 'http://127.0.0.1:' + front.address().port + '/?hour=11'
let browser = null
const errors = []

console.log('Caddy ' + execFileSync(CADDY, ['version'], { encoding: 'utf8' }).trim() + (PLAIN ? ', the server settings as they are today' : ', the new server settings') + '; builds ' + JSON.stringify(builds))
const KEY = 'via-sacra-1'
process.env.ROME_MAP = '1'
const { fresh } = await import('../src/game/game.js')
const regions = await import('../src/map/regions.js'), packSave = regions.packRegions || regions.packSave
const { savable } = await import('../src/player/savespot.js')
const SAVE = JSON.stringify(savable(packSave({ ...fresh(), gold: 55, serial: 1, played: 10, track: 'orders', tips: 255, x: 150, z: -60, ground: [{ id: 1, k: 'coin', n: 2, x: 152, z: -61, at: 5 }] }, null)))
// One phone: its own store and cache, kept from page to page.
async function phone(init) {
  browser ??= await webkit.launch()
  const c = await browser.newContext({ ...devices['iPhone 13'], viewport: { width: 393, height: 659 }, deviceScaleFactor: 1 })
  await c.addInitScript(([k, v]) => {
    if (localStorage.getItem(k) === null) localStorage.setItem(k, v)
    localStorage.setItem('rometerra.guide', '{"off":true}')
    localStorage.setItem('loads', +(localStorage.getItem('loads') || 0) + 1)
  }, [KEY, SAVE])
  if (init) await c.addInitScript(init)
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
const place = process.env.MOVED ? { OLD: [150, -60], A: [150, -60], N: [188, -75], X: [150, -60] } : { OLD: [150, -60], A: [150, -60], N: [150, -60], X: [150, -60] }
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
  // Back, and then one more deploy, both in the middle of the load: the page of the build that was taken back is still whole.
  async backAndOn() {
    await across('N', 'X', () => { back('A'); deploy('X') })
    await across('N', 'X', () => { back('OLD'); deploy('X') }, true)
    // And a page that was already open, whose late files are asked for only now.
    for (const to of ['A', 'OLD']) {
      deploy('OLD'); deploy('A'); deploy('N')
      const h = await phone()
      await sound(h, await h.open(), 'N', 'open')
      back(to); deploy('X')
      if (!PLAIN) done(await h.late())
      await sound(h, await h.see(), 'N', 'still open')
      await sound(h, await h.reload(), 'X', 'reloaded')
      console.log('  N left open, back to ' + to + ', X deployed: its late files load')
      await h.close()
    }
  },
  // The page is open, the switch happens, and he plays on: into Ostia, whose files load only now, and then a reload.
  async opened() { await playsOn('OLD', 'A', () => deploy('A')); await playsOn('A', 'OLD', () => back('OLD')) },
  // Put aside on the phone for hours, over the switch, a day or two and one more deploy. The phone either wakes the page as it was,
  // or has thrown it away and builds it again, at worst from the page in its own cache.
  async aside() {
    const age = () => { for (const r of readdirSync(W + '/releases')) execFileSync('touch', ['-t', new Date(Date.now() - 47 * 3600e3 - new Date().getTimezoneOffset() * 6e4).toISOString().replace(/[-T:]/g, '').slice(0, 12), W + '/releases/' + r]) }
    await playsOn('OLD', 'A', () => { deploy('A'); age(); deploy('X') }, 'X')
    await playsOn('A', 'OLD', () => { back('OLD'); age(); deploy('OLD') })
    for (const [from, to] of [['OLD', 'A'], ['A', 'OLD']]) {
      deploy('OLD'); deploy('A'); if (to === 'OLD') back('OLD')
      const h = await phone()
      let n = 0
      swap = (u) => (u.startsWith('/?') && !n++ ? { type: 'text/html', body: readFileSync(T + '/dist/' + from + '/index.html') } : null)
      await h.open(); await h.page.waitForTimeout(3000)
      const see = await h.see()
      console.log('  thrown away and built again from ' + from + '’s page in the cache, ' + to + ' live:', JSON.stringify(see), 'page loads', await h.loads())
      assert.ok((await h.loads()) <= 2)
      await sound(h, see, 'A', 'built again')
      swap = null
      await sound(h, await h.reload(), to, 'reloaded')
      await h.close()
    }
  },
  // A switch that doesn't finish: the upload cut off, the copy on the server cut off, or a page that went live and doesn't work.
  async halfway() {
    deploy('OLD')
    const live = readFileSync(T + '/dist/OLD/index.html', 'utf8'), was = readlinkSync(W + '/current')
    const still = async (note) => {
      assert.equal(readlinkSync(W + '/current'), was, note)
      assert.equal(await (await fetch('http://127.0.0.1:' + inner + '/')).text(), live, note)
      done(await open.late())
      await sound(open, await open.reload(), 'OLD', note)
      console.log('  ' + note + ': the page before is still live, open pages carry on, and a reload works')
    }
    const open = await phone()
    await sound(open, await open.open(), 'OLD', 'before')
    // As ./site rome sends it, cut off in the middle.
    rmSync(T + '/send/dist', { recursive: true, force: true }); cpSync(T + '/dist/A', T + '/send/dist', { recursive: true })
    const env = { ...process.env, ROOT, PATH: T + '/bin:' + process.env.PATH }
    const sent = spawnSync('tar', ['-cz', '-C', T + '/send', '.'], { maxBuffer: 1 << 28 }).stdout
    const far = (input) => spawnSync('bash', ['-c', 'd=$(mktemp -d) && tar -xz --no-same-owner -C $d && bash $d/rome.sh; r=$?; rm -rf $d; exit $r'], { env, input, encoding: 'utf8' })
    let r = far(sent.subarray(0, sent.length >> 1)); assert.notEqual(r.status, 0); assert.ok(!r.stdout.includes('LIVE'))
    await still('the upload cut off')
    writeFileSync(ROOT + '/half', ''); r = far(sent); rmSync(ROOT + '/half')
    assert.notEqual(r.status, 0); assert.ok(readdirSync(W).some((f) => f.startsWith('.new.')), 'it did stop in the copy: ' + r.stderr.slice(-200))
    await still('the copy on the server cut off')
    // It went live, but a file is missing: the check after it says so.
    cpSync(T + '/dist/A', T + '/dist/BAD', { recursive: true }); rmSync(T + '/dist/BAD/b/' + builds.A + '/world.js')
    deploy('BAD')
    await open.reload(); await open.page.waitForSelector('#sorry', { timeout: 30000 })
    assert.equal(JSON.parse(await open.slot()).gold, 55)
    back('OLD')
    await open.page.click('#sorry button'); await open.page.waitForFunction(() => window.__t, null, { timeout: 30000 }); await open.page.waitForTimeout(300)
    await sound(open, await open.see(), 'OLD', 'Try again after the step back')
    console.log('  live with a file missing: the message, the save untouched; after the step back, Try again opens the game')
    r = far(sent); assert.equal(r.status, 0, r.stderr); assert.ok(r.stdout.includes('LIVE'))
    await sound(open, await open.reload(), 'A', 'sent again, whole')
    done(await open.late())
    console.log('  sent again, whole: live, and the page that had seen the bad one is right')
    await open.close()
  },
  // The front page, in every state the server can be in: always the live release's own index.html, word for word.
  async front() {
    const check = async (k, state) => {
      const page = readFileSync(T + '/dist/' + k + '/index.html', 'utf8')
      for (const p of ['/', '/?hour=11', '/?', '/index.html', '/index.html?hour=11', '//']) {
        const r = await fetch('http://127.0.0.1:' + inner + p), text = await r.text()
        assert.deepEqual([r.status, text === page, r.headers.get('cache-control')], [200, true, PLAIN ? 'public, max-age=300' : 'no-cache'], state + ', ' + p + ', ends at ' + r.url)
      }
      console.log('  ' + state + ': the front page is ' + k + '’s')
    }
    rmSync(W + '/flat', { force: true })
    deploy('OLD'); assert.ok(!existsSync(W + '/flat')); await check('OLD', 'the old kind live, no flat')
    deploy('A'); if (!PLAIN) assert.ok(existsSync(W + '/flat')); await check('A', 'the new kind live, with flat')
    deploy('N'); await check('N', 'another, with flat')
    back('A'); await check('A', 'a step back, with flat')
    back('OLD'); await check('OLD', 'back to the old kind, with flat')
    deploy('N'); rmSync(W + '/flat', { force: true }); await check('N', 'the new kind live, no flat')
    back('A'); await check('A', 'a step back, no flat')
    deploy('X'); await check('X', 'one more after it, no flat')
  },
  // Which folder answers: what is in the file, not only that there is one.
  async folders() {
    deploy('OLD'); deploy('A'); deploy('N')
    const get = async (p) => { const r = await fetch('http://127.0.0.1:' + inner + p); return [r.status, await r.text()] }
    const read = (k, f) => readFileSync(T + '/dist/' + k + '/' + f, 'utf8')
    const releases = readdirSync(W + '/releases').sort()
    if (!PLAIN) assert.ok(realpathSync(W + '/flat') !== realpathSync(W + '/current') && !existsSync(W + '/flat/b'), 'both are there, and they are two')
    // Real files first.
    for (const p of ['/', '/index.html']) assert.equal((await get(p))[1].includes('b/' + builds.N + '/main.js'), true, p + ' is the live page')
    assert.notEqual(read('OLD', 'main.js'), read('N', 'main.js'))
    assert.deepEqual(await get('/main.js'), [200, read('N', 'main.js')], 'in both: the live one')
    assert.deepEqual(await get('/voice-index.js'), [200, read('N', 'voice-index.js')], 'in both: the live one')
    if (!PLAIN) for (const f of ['world.js', 'quests/index.js', 'style.css', 'vendor/three/build/three.module.js']) assert.deepEqual(await get('/' + f), [200, read('OLD', f)], 'only in flat: ' + f)
    // And markers planted in each.
    writeFileSync(W + '/current/only-live.js', 'live'); writeFileSync(W + '/current/both.js', 'live')
    if (!PLAIN) { writeFileSync(W + '/flat/only-flat.js', 'flat'); writeFileSync(W + '/flat/both.js', 'flat') }
    assert.deepEqual(await get('/only-live.js'), [200, 'live']); assert.deepEqual(await get('/both.js'), [200, 'live'])
    assert.deepEqual(await get('/only-flat.js'), PLAIN ? [404, (await get('/only-flat.js'))[1]] : [200, 'flat'])
    for (const p of ['/nowhere.js', '/b/' + builds.N + '/only-flat.js', '/quests/']) assert.equal((await get(p))[0], 404, p)
    // After a step back to the old kind, `/` and the names are the old build's own.
    back('OLD')
    assert.deepEqual(await get('/'), [200, read('OLD', 'index.html')]); assert.deepEqual(await get('/main.js'), [200, read('OLD', 'main.js')])
    console.log('  /, /main.js, files in one and in both: each from the right folder (' + releases.length + ' releases on disk)')
  },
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
  // A game that works is never covered by the message, and a page that can't start always says something.
  async covered() {
    deploy('OLD'); deploy('N'); deploy('A')
    const blocked = () => Object.defineProperty(window, 'sessionStorage', { get() { throw new DOMException('no', 'SecurityError') } })
    const foreign = () => { const t = setInterval(() => { if (!document.body) return; clearInterval(t); const s = document.createElement('script'); s.textContent = 'var = 1'; document.head.append(s); window.foreign = true }, 1) }
    const shows = (h) => h.page.evaluate(() => [...document.querySelectorAll('#sorry')].map((e) => e.innerText.replace(/\s+/g, ' ')).join('|'))
    const mine = '/b/' + builds.A + '/'
    const garbled = (u) => (u === mine + 'voice-index.js' ? { type: 'text/javascript', body: '<html>' } : null)
    const plays = async (name, init, rule, most) => {
      const h = await phone(init)
      swap = rule
      await h.open(); await h.page.waitForFunction(() => window.__t, null, { timeout: 30000 }); await h.page.waitForTimeout(9500)
      const see = await h.see()
      console.log('  ' + name + ':', JSON.stringify(see), 'page loads', await h.loads())
      swap = null
      if (init === foreign) assert.ok(await h.page.evaluate(() => window.foreign), 'it did run')
      assert.ok((await h.loads()) <= most, 'page loads'); await sound(h, see, 'A', name)
      await h.close()
    }
    await plays('somebody else’s script with a syntax error', foreign, null, 1)
    await plays('voice-index.js garbled, every time', null, garbled, 2)
    await plays('sessionStorage blocked', blocked, null, 1)
    await plays('sessionStorage blocked and voice-index.js garbled', blocked, garbled, 1)
    // A file of ours that doesn't fit (a name another asks for isn't in it), every time.
    let h = await phone()
    swap = (u) => (u === mine + 'world.js' ? { type: 'text/javascript', body: 'export const nothing=1' } : null)
    await h.open(); await h.page.waitForSelector('#sorry', { timeout: 30000 })
    console.log('  world.js without what the others import:', JSON.stringify(await h.see()), 'page loads', await h.loads())
    assert.equal(await h.loads(), 2); assert.equal(await h.slot(), SAVE); assert.match(await shows(h), /^Rometerra didn’t load properly/)
    swap = null
    await h.page.click('#sorry button'); await h.page.waitForFunction(() => window.__t, null, { timeout: 30000 })
    await sound(h, await h.see(), 'A', 'Try again')
    await h.close()
    // A page of the old kind from the cache, whose scripts are gone.
    for (const init of [null, blocked]) {
      h = await phone(init)
      let n = 0
      swap = (u) => (u.startsWith('/?') && !n++ ? { type: 'text/html', body: readFileSync(T + '/dist/OLD/index.html') } : null)
      await h.open(); await h.page.waitForTimeout(3000)
      console.log('  an old page from the cache' + (init ? ', sessionStorage blocked' : '') + ':', JSON.stringify(await h.see()), 'page loads', await h.loads(), await shows(h))
      if (init) { assert.match(await shows(h), /^There is a new Rometerra\. Please reload this page\.[^|]*$/); assert.equal(await h.loads(), 1); assert.equal(await h.slot(), SAVE); await sound(h, await h.reload(), 'A', 'reloaded') }
      else await sound(h, await h.see(), 'A', 'mended')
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
async function playsOn(from, to, act, then = to) {
  deploy('OLD'); if (from !== 'OLD') deploy(from)
  const h = await phone(), note = from + ' open, then ' + then + ' live'
  await sound(h, await h.open(), from, note)
  await h.page.tap('#begin'); await h.page.waitForTimeout(1500)
  const hide = (v) => h.page.evaluate((v) => { Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => v }); Object.defineProperty(document, 'hidden', { configurable: true, get: () => v === 'hidden' }); document.dispatchEvent(new Event('visibilitychange')) }, v)
  await hide('hidden')
  act()
  await hide('visible')
  const at = () => h.page.evaluate(() => ({ name: __t.name, region: __t.view.region?.id || 'rome', at: [__t.p.x, __t.p.z], gold: __t.s.gold }))
  log = []
  assert.ok(await h.page.evaluate(() => __t.cross('ostia')), note + ': the way to Ostia')
  const there = await at()
  assert.equal(there.region, 'ostia'); assert.equal(there.name, from); assert.ok(there.at[0] > 2000)
  if (builds[from]) assert.deepEqual((await h.see()).stamps, [builds[from]])
  await h.save()
  assert.equal(await h.loads(), 1, note + ': nobody reloaded it')
  const late = log.length
  await h.reload(); await h.page.waitForFunction(() => window.__t?.view.region?.id === 'ostia', null, { timeout: 30000 })
  const again = await at()
  assert.deepEqual(again, { ...there, name: then }, note + ': reloaded, he stands where he stood')
  if (builds[then]) assert.deepEqual((await h.see()).stamps, [builds[then]])
  await h.page.tap('#begin'); await h.page.waitForTimeout(800)
  assert.ok(await h.page.evaluate(() => __t.cross('rome'))); assert.equal((await at()).region, 'rome'); assert.equal((await at()).gold, 55)
  console.log('  ' + note + ': he plays on, Ostia loads (' + late + ' files asked for), reloaded he is ' + then + '’s, at ' + again.at + ', and back in Rome')
  await h.close()
}
// A page of `from` with `act` in the middle of its load: it finishes as `from`, its late files too, and the next load is `to`.
async function across(from, to, act, old = to === 'OLD') {
  for (const [when, at] of Object.entries(moments(from))) {
    if (old) deploy('OLD')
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
