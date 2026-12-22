// Static server with the live site's content-security policy. node serve.mjs <dir> [port]
import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { resolve, extname, sep } from 'node:path'
const root = resolve(process.argv[2]), types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.jpg': 'image/jpeg', '.png': 'image/png', '.woff2': 'font/woff2', '.txt': 'text/plain' }
const csp = "default-src 'none'; script-src 'self' https://gc.zgo.at; style-src 'self'; img-src 'self' https://tirothepa.goatcounter.com; connect-src https://tirothepa.goatcounter.com; font-src 'self'; media-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'"
const s = createServer(async (q, r) => {
  let p = decodeURIComponent(new URL(q.url, 'http://x').pathname); if (p.endsWith('/')) p += 'index.html'
  const f = resolve(root, '.' + p)
  if (f === '/favicon.ico' || p === '/favicon.ico') return r.writeHead(204).end()
  if (!f.startsWith(root + sep)) return r.writeHead(404).end()
  try { const d = await readFile(f); r.writeHead(200, { 'content-type': types[extname(f)] || 'application/octet-stream', 'content-security-policy': csp, 'x-content-type-options': 'nosniff', 'cache-control': 'no-store' }).end(d) } catch { r.writeHead(404).end() }
}).listen(Number(process.argv[3] || 0), '127.0.0.1', () => console.log('http://127.0.0.1:' + s.address().port + '/'))
