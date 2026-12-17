// Standalone visual audit. Reference files never enter dist.
import { readFile, mkdir } from 'node:fs/promises'
process.env.PLAYWRIGHT_BROWSERS_PATH = '0'
process.env.PORT = '0'
const { webkit } = await import('playwright')
const { default: server } = await import('../server.js')
const b = await webkit.launch()
const out = process.env.CAPTURE ? 'screenshots' : '.playtest'
await mkdir(out, { recursive: true })
try {
  const page = await b.newPage({ viewport: { width: 3680, height: 1463 } })
  const url = 'http://127.0.0.1:' + server.address().port
  await page.route(url + '/', (r) =>
    r.fulfill({
      contentType: 'text/html',
      body: '<body style="margin:0"><canvas width="3680" height="1463"></canvas>',
    }),
  )
  await page.goto(url)
  const src =
    'data:image/jpeg;base64,' + (await readFile('reference/map-extent-imperial-plan.jpg')).toString('base64')
  await page.evaluate(async (src) => {
    const img = new Image()
    img.src = src
    await img.decode()
    const { draw } = await import('/map.js')
    const c = document.querySelector('canvas').getContext('2d')
    const m = document.createElement('canvas')
    m.width = 1840
    m.height = 1463
    m.dataset.survey = '1'
    m.mapView = { x: -6, z: -36.75, hw: 920, hh: 731.5, scale: 2 / 3 }
    draw(m, { x: 0, z: 0 }, 0, null, [], true)
    c.drawImage(img, 0, 0)
    c.drawImage(m, m.width, 0)
  }, src)
  await page.screenshot({ path: out + '/compare-imperial.png' })
} finally {
  await b.close()
  server.close()
}
