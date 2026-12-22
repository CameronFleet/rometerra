// The game in the same headless WebKit with no inspector attached (Playwright's keeps a copy of every download in the
// page's own process: tests/stream/inspector.js). The page asks a small local server for its next instruction, so the
// tests written for Playwright's page run as they are: evaluate, tap, waitForFunction. There is no requestGC here.
import http from 'node:http'
import { spawn } from 'node:child_process'
import { dirname } from 'node:path'
import { webkit } from 'playwright'
const wait = (ms) => new Promise((r) => setTimeout(r, ms))
export async function bare({ target, scripts, tail, query }) {
  const queue = [], waiting = new Map()
  let hungry = null, id = 0
  const feed = () => { if (hungry && queue.length) hungry.end(JSON.stringify(queue.shift())), (hungry = null) }
  const inPage = () => {
    window.__errors = []
    window.addEventListener('error', (e) => __errors.push(String(e.message)))
    window.addEventListener('unhandledrejection', (e) => __errors.push(String(e.reason)))
    ;(async () => {
      for (;;) {
        try {
          const job = await (await fetch('/bare/next')).json()
          if (!job.id) continue
          Promise.resolve().then(() => (0, eval)(job.code)).then((v) => ({ v }), (e) => ({ e: String(e?.stack || e) })).then((r) => fetch('/bare/done?' + job.id, { method: 'POST', body: JSON.stringify(r) }))
        } catch { await new Promise((r) => setTimeout(r, 200)) }
      }
    })()
  }
  const phone = () => Object.defineProperty(window, 'devicePixelRatio', { get: () => 2 })
  const server = http.createServer(async (q, r) => {
    const path = q.url.split('?')[0]
    if (path === '/bare/next') { hungry?.end('{}'); hungry = r; setTimeout(() => hungry === r && ((hungry = null), r.end('{}')), 20000); return feed() }
    if (path === '/bare/done') {
      let body = ''
      for await (const c of q) body += c
      r.end()
      const a = JSON.parse(body), w = waiting.get(+q.url.split('?')[1])
      return a.e ? w?.no(Error(a.e)) : w?.ok(a.v)
    }
    // An iPhone's page, 393 x 659 at 2x, in a frame: the browser's window cannot be sized from outside.
    if (path === '/bare') return r.writeHead(200, { 'content-type': 'text/html' }).end(`<!doctype html><body style="margin:0"><iframe src="/?${query}" style="border:0;width:393px;height:659px"></iframe>`)
    const up = await fetch(target + q.url, { headers: { accept: q.headers.accept || '*/*' } }).catch(() => null)
    if (!up) return r.writeHead(502).end()
    const head = { 'content-type': up.headers.get('content-type') || 'application/octet-stream', 'cache-control': 'no-cache' }
    if (path === '/') return r.writeHead(up.status, head).end((await up.text()).replace(/<head>/i, () => '<head><script>' + [phone, ...scripts, inPage].map((f) => (typeof f === 'string' ? f : `(${f})()`)).join('\n;').replaceAll('</script', '<\\/script') + '</script>'))
    if (path === '/main.js') return r.writeHead(up.status, head).end((await up.text()) + tail)
    r.writeHead(up.status, head).end(Buffer.from(await up.arrayBuffer()))
  }).listen(0, '127.0.0.1')
  while (!server.listening) await wait(10)
  const child = spawn(dirname(webkit.executablePath()) + '/pw_run.sh', ['--headless', `http://127.0.0.1:${server.address().port}/bare`], { stdio: 'ignore', detached: true })
  const evaluate = (f, arg) => new Promise((ok, no) => {
    const n = ++id
    waiting.set(n, { ok, no })
    queue.push({ id: n, code: typeof f === 'string' ? f : `(${f})(${arg === undefined ? '' : JSON.stringify(arg)})` })
    feed()
  })
  const page = {
    evaluate, requestGC: () => wait(2500),
    waitForFunction: async (f) => { for (let i = 0; i < 1200; i++) { if (await evaluate(`Boolean((${f})())`)) return; await wait(50) } throw Error('waited too long') },
    tap: (q) => evaluate((q) => document.querySelector(q).click(), q),
  }
  // Only what was started here: its own process group.
  return { page, close: async () => { try { process.kill(-child.pid, 'SIGTERM') } catch {} server.close(); server.closeAllConnections() } }
}
