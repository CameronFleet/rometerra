import { networkInterfaces } from 'node:os'
import { execFileSync } from 'node:child_process'
import qr from 'qrcode-terminal'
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
const publicFiles = new Set(
  'index.html style.css phone.css main.js icons.js game.js streets.js chronicle.js campaign.js view.js art.js world.js map.js node_modules/three/build/three.module.js node_modules/three/build/three.core.js node_modules/@fontsource/cinzel/files/cinzel-latin-700-normal.woff2 node_modules/@fontsource/lora/files/lora-latin-500-normal.woff2'.split(
    ' ',
  ),
)
const server = createServer(async (req, res) => {
  try {
    const path = decodeURIComponent(new URL(req.url, 'http://localhost').pathname)
    const file = path === '/' ? 'index.html' : path.slice(1)
    const type = types[file.split('.').pop()]
    if (!publicFiles.has(file)) throw Error()
    const data = await readFile(root + file)
    res.writeHead(200, { 'Content-Type': type, 'Cache-Control': 'no-cache' }).end(data)
  } catch {
    res.writeHead(404).end()
  }
})
const phone = process.argv.includes('--phone')
const privateIPv4 = /^(10\.|192\.168\.|172\.(1[6-9]|2[0-9]|3[01])\.)/
const address = phone
  ? Object.entries(networkInterfaces())
      .filter(([name]) => /^(en|eth|wl)/.test(name))
      .flatMap(([, ips]) => ips)
      .find((ip) => ip.family === 'IPv4' && privateIPv4.test(ip.address))?.address
  : '127.0.0.1'
if (!address) throw Error('Join a private Wi-Fi network first. For this computer only, use npm start.')
server.listen(Number(process.env.PORT || 4173), address, () => {
  const port = server.address().port
  const url = 'http://' + address + ':' + port
  console.log('Via Sacra • ' + url)
  if (phone) {
    let local = url
    if (process.platform === 'darwin') {
      try {
        const host = execFileSync('/usr/sbin/scutil', ['--get', 'LocalHostName'], { encoding: 'utf8' }).trim()
        if (/^[a-zA-Z0-9-]+$/.test(host)) local = 'http://' + host + '.local:' + port
      } catch {}
    }
    console.log(
      'Scan on the same trusted Wi-Fi • ' +
        local +
        '\nKeep using the same address for your save. Control-C stops sharing.',
    )
    qr.generate(local, { small: true })
  }
})
export default server
