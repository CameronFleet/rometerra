// Exercise Wi-Fi address selection and QR output with a simulated LAN, binding only to loopback.
import assert from 'node:assert/strict'
import { once } from 'node:events'
import os from 'node:os'
import net from 'node:net'
import { syncBuiltinESMExports } from 'node:module'
process.env.PORT = '0'
process.argv.push('--phone')
os.networkInterfaces = () => ({ en0: [{ address: '192.168.1.57', family: 'IPv4' }] })
syncBuiltinESMExports()
const listen = net.Server.prototype.listen
let selected
net.Server.prototype.listen = function (port, host, cb) {
  selected = host
  return listen.call(this, port, '127.0.0.1', cb)
}
const output = []
const log = console.log
console.log = (...args) => output.push(args.join(' '))
const { default: server } = await import('../server.js')
try {
  if (!server.listening) await once(server, 'listening')
  assert.equal(selected, '192.168.1.57')
  assert.match(output.join(' '), /Scan on the same trusted Wi-Fi/)
  assert.ok(output.join('').length > 300)
  const url = 'http://127.0.0.1:' + server.address().port
  for (const path of ['/', '/main.js', '/node_modules/three/build/three.module.js', '/phone.css']) {
    const res = await fetch(url + path)
    assert.equal(res.status, 200)
  }
  for (const path of ['/server.js', '/BRIEF.md', '/.git/config', '/tests/long.js']) {
    assert.equal((await fetch(url + path)).status, 404)
  }
  log('Wi-Fi startup and QR smoke test passed on loopback')
} finally {
  console.log = log
  server.close()
}
