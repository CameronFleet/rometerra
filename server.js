import { networkInterfaces } from 'node:os'
import { execFileSync } from 'node:child_process'
import qr from 'qrcode-terminal'
import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { join, source } from './tools/source.js'
join() // main.js, view.js and art.js from their parts, before anything of the game is read
const { manifest, songs, types, publicFiles, devFiles } = await import('./files.js')
const root = fileURLToPath(new URL('.', import.meta.url))
const server = createServer(async (req, res) => {
  try {
    const path = decodeURIComponent(new URL(req.url, 'http://localhost').pathname)
    const file = path === '/' ? 'index.html' : path.slice(1)
    const type = types[file.split('.').pop()] || 'application/octet-stream'
    if (file === 'voice-index.js') return res.writeHead(200, { 'Content-Type': types.js }).end(manifest)
    if (file === 'music-list.js') return res.writeHead(200, { 'Content-Type': types.js }).end(songs)
    const scriptOrAsset = publicFiles.has(file) || devFiles.has(file)
    if (!scriptOrAsset && !/^stream-baked\/[\w-]+\.(bin|json)$/.test(file)) throw Error()
    const data = scriptOrAsset ? source(file) : await readFile(root + file)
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
