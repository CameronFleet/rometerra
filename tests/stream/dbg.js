import { webkit } from 'playwright'
import { base, wait, done } from './lib.js'
const b = await webkit.launch(), p = await b.newPage()
p.on('console', (m) => console.log(m.type(), m.text().slice(0, 600))); p.on('pageerror', (e) => console.log('ERR', e.message, (e.stack || '').slice(0, 600)))
p.on('requestfailed', (r) => console.log('FAILED', r.url())); p.on('response', (r) => r.status() >= 400 && console.log(r.status(), r.url()))
await p.goto(base + '/?dev=1&hour=11&stream=1'); await wait(7000)
console.log(JSON.stringify(await p.evaluate(() => window.__stream?.state())))
await b.close(); done()
