// Old and new pages online together: bun tools/rome-mp2/test.ts [the server's repository]
// Copies the server, puts the patch on the copy, runs the server's own tests on it, then starts three processes: today's
// server as it is, the patched one for map 1 and the patched one for map 2, with bots of both ages on each.
// Nothing here touches the live server or its folder.
import assert from 'node:assert/strict'
import { execFileSync, spawn, type ChildProcess } from 'node:child_process'
import { chmodSync, cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { homedir, tmpdir } from 'node:os'
import { join } from 'node:path'
import { patched } from './patched.mjs'
const here = import.meta.dir,
  repo = process.argv[2] || homedir() + '/little-stalling-server'
const dir = mkdtempSync(join(tmpdir(), 'rome-mp2-')),
  old = join(dir, 'old'),
  now = join(dir, 'new')
for (const d of [old, now]) {
  mkdirSync(join(d, 'server'), { recursive: true })
  mkdirSync(join(d, 'test'))
  for (const f of ['server/rome-mp', 'server/rome', 'site', 'test/all.sh', 'test/rome-mp.test.ts', 'test/rome-foes.test.ts', 'test/rome-boss.test.ts']) cpSync(join(repo, f), join(d, f), { recursive: true })
}
const kids: ChildProcess[] = []
const ORIGIN = 'https://rometerra.tirothepa.com'
let ip = 1
async function serve(d: string, port: number, map?: string) {
  const env: any = { ...process.env, PORT: String(port), MP_TRUST_PROXY: '1', MP_ORIGINS: ORIGIN, MP_IDLE_MS: '4000' }
  delete env.MP_MAP
  if (map) env.MP_MAP = map
  const p = spawn('bun', [join(d, 'server/rome-mp/mp.ts')], { env, stdio: ['ignore', 'pipe', 'inherit'] })
  kids.push(p)
  await new Promise((r) => p.stdout!.once('data', r))
  return p
}
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))
async function until<T>(f: () => T, what: string, ms = 6000): Promise<T> {
  for (const end = Date.now() + ms; ; await wait(20)) {
    const v = f()
    if (v) return v
    if (Date.now() > end) throw Error('timed out: ' + what)
  }
}
async function bot(port: number, path: string, n: string, x: number, z: number) {
  const ws = new WebSocket('ws://127.0.0.1:' + port + path, { headers: { Origin: ORIGIN, 'X-Real-IP': '198.51.100.' + ip++ } } as any)
  const b = { ws, got: [] as any[], me: null as any, open: true }
  ws.binaryType = 'arraybuffer'
  ws.addEventListener('message', (e) => typeof e.data === 'string' && b.got.push(JSON.parse(e.data)))
  ws.addEventListener('close', () => (b.open = false))
  await new Promise((r, j) => (ws.addEventListener('open', r), ws.addEventListener('error', () => j(Error('refused')))))
  const ping = setInterval(() => (b.open ? ws.send('{"t":"ping"}') : clearInterval(ping)), 400)
  ws.send(JSON.stringify({ t: 'hi', v: 1, n, k: ['linen', 'tunic'], c: 0, x, z, y: 0 }))
  b.me = await until(() => b.got.find((m) => m.t === 'you'), n + ' is let in')
  return b
}
type Bot = Awaited<ReturnType<typeof bot>>
const names = (b: Bot) => {
  const s = new Map()
  for (const m of b.got) {
    if (m.t === 'add') for (const e of m.l) s.set(e[0], e[1])
    if (m.t === 'del') for (const id of m.l) s.delete(id)
  }
  return [...s.values()].sort()
}
const said = (b: Bot) => b.got.filter((m) => m.t === 'say').map((m) => m.m)
const ok = (s: string) => console.log('ok  ' + s)
try {
  if (existsSync(join(repo, 'test/rome.test.sh'))) cpSync(join(repo, 'test/rome.test.sh'), join(now, 'test/rome.test.sh'))
  console.log(patched(now).join(', '))
  assert.deepEqual(patched(now), ['both parts are on already'], 'and again: nothing to do')
  assert.equal(readFileSync(join(now, 'server/rome-mp/map2.json'), 'utf8'), readFileSync(join(here, 'map2.json'), 'utf8'))
  assert.equal(readFileSync(join(now, 'server/rome-mp/cacus.json'), 'utf8'), readFileSync(join(old, 'server/rome-mp/cacus.json'), 'utf8'))
  ok('the patch goes on cleanly, and leaves Cacus’s numbers alone')
  execFileSync('bash', ['-n', 'site'], { cwd: now })
  execFileSync('bash', ['-n', 'server/rome/rome.sh'], { cwd: now })
  const env: any = { ...process.env }
  delete env.MP_MAP
  execFileSync('bun', ['test', './rome-mp.test.ts', './rome-foes.test.ts', './rome-boss.test.ts'], { cwd: join(now, 'test'), env, stdio: 'pipe' })
  ok('the server’s own tests pass with the patch')

  console.log(String(execFileSync('bash', ['rome.test.sh'], { cwd: join(now, 'test') })).replace(/^/gm, '    '))
  ok('releases: the pretend deploys pass, and one without its second service stops')

  // ./site rome with a pretend game: refused unless the places match and /mp2 answers. Nothing is sent but to this folder.
  const game = join(dir, 'game'), sent = join(dir, 'sent'), conf = join(dir, 'conf')
  let up = 200
  const web = Bun.serve({ port: 0, hostname: '127.0.0.1', fetch: () => new Response('', { status: up }) })
  mkdirSync(join(game, 'tools'), { recursive: true })
  const put = (f: string, t: string) => writeFileSync(join(game, f), t)
  put('package.json', '{"scripts":{"build":"mkdir -p dist && echo page > dist/index.html"},"type":"module"}'); put('build.js', '')
  put('tools/export-map.js', `process.stdout.write(${JSON.stringify(readFileSync(join(now, 'server/rome-mp/map2.json'), 'utf8'))})`)
  writeFileSync(join(dir, 'ssh'), '#!/bin/bash\ntar -tz > "' + sent + '"\n'); chmodSync(join(dir, 'ssh'), 0o755)
  writeFileSync(conf, `HOST=nowhere.invalid\nKEY=/dev/null\nROME_REPO=${game}\nROME_URL=http://127.0.0.1:${web.port}\n`)
  execFileSync('git', ['init', '-q', game])
  const deploy = async () => {
    rmSync(sent, { force: true })
    const p = Bun.spawn(['bash', join(now, 'site'), 'rome'], { env: { ...process.env, CONF: conf, SSH_COMMAND: join(dir, 'ssh') }, stdout: 'pipe', stderr: 'pipe' })
    const text = (await new Response(p.stdout).text()) + (await new Response(p.stderr).text())
    return { ok: (await p.exited) === 0, text, sent: existsSync(sent) ? readFileSync(sent, 'utf8') : null }
  }
  let r = await deploy()
  assert.ok(r.ok && r.sent && !r.sent.includes('needs-mp2'), 'a game from before extent.js: as ever. ' + r.text)
  put('extent.js', 'export const LIVE = 1\n'); up = 502; r = await deploy()
  assert.ok(r.ok && !r.sent!.includes('needs-mp2'), 'map 1 needs neither. ' + r.text)
  put('extent.js', 'export const LIVE = 2\n'); r = await deploy()
  assert.ok(!r.ok && !r.sent && /mp2\/up doesn't answer/.test(r.text), r.text)
  up = 200; r = await deploy()
  assert.ok(r.ok && r.sent!.includes('needs-mp2'), r.text)
  put('tools/export-map.js', 'process.stdout.write("{}")'); r = await deploy()
  assert.ok(!r.ok && !r.sent && /isn't this game's/.test(r.text), r.text)
  web.stop(true)
  ok('./site rome refuses a map 2 game whose places differ, or while /mp2 is down')

  const [A, B, C] = [5681, 5682, 5683]
  await serve(old, A)
  await serve(now, B)
  let third = await serve(now, C, '2')
  const map2 = JSON.parse(readFileSync(join(here, 'map2.json'), 'utf8')),
    turf1 = JSON.parse(readFileSync(join(old, 'server/rome-mp/turf.json'), 'utf8'))
  for (const [port, up, not] of [[A, '/mp', '/mp2'], [B, '/mp', '/mp2'], [C, '/mp2', '/mp']] as [number, string, string][]) {
    assert.equal((await fetch('http://127.0.0.1:' + port + up + '/up')).status, 200)
    assert.equal((await fetch('http://127.0.0.1:' + port + not)).status, 404)
    await assert.rejects(bot(port, not, 'Lost', 0, 0))
  }
  ok('each process answers on its own path only: a new page against today’s server is simply offline')

  // The same corner of Rome, two pages of each age and more, before and after the patch.
  for (const port of [A, B]) {
    const [o1, o2, n1, n2, n3] = await Promise.all([bot(port, '/mp', 'Old One', -204, 100), bot(port, '/mp', 'Old Two', -202, 100), bot(C, '/mp2', 'New One', -204, 100), bot(C, '/mp2', 'New Two', -202, 100), bot(C, '/mp2', 'New Three', -200, 100)])
    await until(() => names(o1).length === 1 && names(n1).length === 2, 'they see their own')
    o1.ws.send('{"t":"say","m":"old words"}')
    n1.ws.send('{"t":"say","m":"new words"}')
    await until(() => said(o2).length && said(n2).length, 'they hear their own')
    await wait(500)
    assert.deepEqual([names(o1), names(o2)], [['Old Two'], ['Old One']])
    assert.deepEqual([names(n1), names(n2)], [['New Three', 'New Two'], ['New One', 'New Three']])
    assert.deepEqual([said(o2), said(n2), said(n3)], [['old words'], ['new words'], ['new words']])
    for (const b of [o1, o2, n1, n2, n3]) b.ws.close()
  }
  ok('old and new players never see or hear each other, on today’s server or the patched one')

  // Rivals stand where each map's page draws them, and a fight on one map is not on the other.
  const foe = (b: Bot, id: number) => b.got.flatMap((m) => (m.t === 'fs' ? m.l : [])).filter((f: any) => f[0] === id || f.id === id).at(-1)
  const id = turf1[0][0] + 1
  const at = (t: any[]) => [t[1] + 1, t[2] + 1]
  const [o, o2] = [await bot(B, '/mp', 'Old One', ...(at(turf1[0]) as [number, number])), await bot(B, '/mp', 'Old Two', ...(at(turf1[0]) as [number, number]))]
  const [n, n2] = [await bot(C, '/mp2', 'New One', ...(at(map2.turf[0]) as [number, number])), await bot(C, '/mp2', 'New Two', ...(at(map2.turf[0]) as [number, number]))]
  await until(() => foe(o, id) && foe(n, id), 'both see the rival')
  const where = (f: any) => JSON.stringify(f)
  assert.ok(where(foe(o, id)).includes(String(turf1[0][1])), where(foe(o, id)))
  assert.ok(where(foe(n, id)).includes(String(map2.turf[0][1])), where(foe(n, id)))
  n.ws.send(JSON.stringify({ t: 'fight', k: id, s: [60, 40, 20, 2, 3, 0, 60] }))
  await until(() => n.got.find((m) => m.t === 'kill'), 'New One beats him', 40000)
  assert.ok(n2.got.some((m) => m.t === 'fx'), 'New Two saw the blows')
  assert.ok(![...o.got, ...o2.got].some((m) => m.t === 'fx' || m.t === 'kill'), 'and nobody on the old map did')
  ok('rivals stand in each map’s own places, and a fight stays on its map')

  // The far edge: a new player stands beyond the old map's limit; an old one is held at it, as today.
  const [e1, e2, e3, e4] = [await bot(C, '/mp2', 'Edge One', 1700, 0), await bot(C, '/mp2', 'Edge Two', 1700, 3), await bot(B, '/mp', 'Edge Three', 1377, 0), await bot(B, '/mp', 'Edge Four', 1377, 3)]
  await until(() => names(e1).length && names(e3).length, 'the edge')
  const spot = (b: Bot) => b.got.find((m) => m.t === 'add').l[0].slice(4, 6)
  assert.deepEqual([spot(e1), spot(e3)], [[1700, 3], [1374, 3]])
  for (const b of [e1, e2, e3, e4]) b.ws.close()
  ok('the bigger city reaches its own edge')

  // Dropped connections: cut dead, silent, and the whole process restarted. The other map does not notice.
  n2.ws.terminate?.()
  await until(() => !names(n).includes('New Two'), 'the dropped player goes')
  const again = await bot(C, '/mp2', 'New Two', map2.turf[0][1], map2.turf[0][2])
  assert.equal(again.me.n, 'New Two', 'and gets his name back')
  await until(() => names(n).includes('New Two'), 'he is seen again')
  third.kill('SIGTERM')
  await until(() => !n.open && !again.open, 'the restart drops them')
  third = await serve(now, C, '2')
  const back = [await bot(C, '/mp2', 'New One', 0, 0), await bot(C, '/mp2', 'New Two', 2, 0)]
  await until(() => names(back[0]).includes('New Two'), 'they meet again')
  assert.ok(o.open && o2.open && names(o).includes('Old Two'), 'the old map never noticed')
  ok('dropped, silent and restarted: they come back to their own map')
  console.log('ALL GOOD')
} finally {
  for (const p of kids) p.kill()
  rmSync(dir, { recursive: true, force: true })
}
process.exit(0)
