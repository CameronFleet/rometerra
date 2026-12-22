// Does the test tool itself hold memory? The same page, fetching the same 252 building files three times over and
// dropping them, once driven by Playwright (WebKit's inspector attached) and once by the same headless WebKit alone.
import http from 'node:http'
import { readFileSync, readdirSync } from 'node:fs'
import { spawn, execFileSync } from 'node:child_process'
import { dirname } from 'node:path'
import { webkit } from 'playwright'
const wait = (ms) => new Promise((r) => setTimeout(r, ms)), files = readdirSync('stream-baked').filter((f) => f.startsWith('near-'))
let said = null
const page = `<!doctype html><body>test<script>
const list = ${JSON.stringify(files)}, say = (w) => fetch('/say?' + w), wait = (ms) => new Promise((r) => setTimeout(r, ms))
;(async () => { await wait(1500); await say('start'); await wait(4000); for (let k = 0; k < 3; k++) for (const f of list) await (await fetch('/f/' + f)).arrayBuffer(); await wait(8000); await say('end') })()
</script>`
const server = http.createServer((q, r) => {
  if (q.url.startsWith('/say')) (said = q.url.slice(5)), r.end('ok')
  else if (q.url.startsWith('/f/')) r.writeHead(200, { 'content-type': 'application/octet-stream', 'cache-control': 'no-store' }), r.end(readFileSync('stream-baked/' + q.url.slice(3).replace(/[^\w.-]/g, '')))
  else r.writeHead(200, { 'content-type': 'text/html' }), r.end(page)
}).listen(0, '127.0.0.1')
await wait(200)
const url = `http://127.0.0.1:${server.address().port}/`
const pids = () => execFileSync('ps', ['axo', 'pid=,command='], { encoding: 'utf8' }).split('\n').filter((l) => /WebKit\.WebContent/.test(l) && l.includes('ms-playwright') | l.includes('.local-browsers')).map((l) => +l.trim().split(' ')[0])
const mb = (pid) => { const m = execFileSync('footprint', ['-p', String(pid)], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).match(/Footprint: ([\d.]+) ([KMG])B/); return Math.round(m[1] * { K: 1 / 1024, M: 1, G: 1024 }[m[2]]) }
const until = async (w, s) => { for (let i = 0; i < s * 10 && said !== w; i++) await wait(100); if (said !== w) throw Error('never said ' + w) }
async function measure(name, open, close) {
  said = null
  const old = new Set(pids())
  await open()
  try {
    await until('start', 25)
    const own = pids().filter((p) => !old.has(p)), a = own.map(mb)
    await until('end', 90)
    console.log(name, 'content processes', own.length, 'before', a.join(), 'MB, after', own.map(mb).join(), 'MB')
  } catch (e) { console.log(name, 'failed:', e.message) } finally { await close() }
}
let b
await measure('with inspector', async () => { b = await webkit.launch(); const p = await b.newPage(); await p.goto(url) }, () => b.close())
let c
await measure('without        ', async () => { c = spawn(dirname(webkit.executablePath()) + '/pw_run.sh', ['--headless', url], { stdio: 'ignore', detached: true }) }, () => { try { process.kill(-c.pid, 'SIGTERM') } catch {} })
process.exit(0)
