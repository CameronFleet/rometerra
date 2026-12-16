import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
const root = fileURLToPath(new URL('.', import.meta.url))
const types = {
  html: 'text/html',
  js: 'text/javascript',
  css: 'text/css',
  woff2: 'font/woff2',
  svg: 'image/svg+xml',
}
const server = createServer(async (req, res) => {
  try {
    const path = decodeURIComponent(new URL(req.url, 'http://localhost').pathname)
    const file = path === '/' ? 'index.html' : path.slice(1)
    const type = types[file.split('.').pop()]
    if (!type || file.includes('..') || file.startsWith('.')) throw Error()
    const data = await readFile(root + file)
    res.writeHead(200, { 'Content-Type': type, 'Cache-Control': 'no-cache' }).end(data)
  } catch {
    res.writeHead(404).end()
  }
})
server.listen(Number(process.env.PORT || 4173), '127.0.0.1', () =>
  console.log('Via Sacra • http://127.0.0.1:' + server.address().port),
)
export default server
