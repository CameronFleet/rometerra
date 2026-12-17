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
  const page = await b.newPage({ viewport: { width: 1558, height: 817 } })
  const url = 'http://127.0.0.1:' + server.address().port
  await page.route(url + '/', (r) =>
    r.fulfill({
      contentType: 'text/html',
      body: '<body style="margin:0"><canvas width="1558" height="817"></canvas>',
    }),
  )
  await page.goto(url)
  for (const [name, file] of [
    ['republic', 'map-49bc-awmc-late-republic.png'],
    ['extent', 'map-extent-imperial-plan.jpg'],
  ]) {
    const src =
      'data:image/' +
      (name === 'extent' ? 'jpeg' : 'png') +
      ';base64,' +
      (await readFile('reference/' + file)).toString('base64')
    await page.evaluate(
      async ({ name, src }) => {
        const img = new Image()
        img.src = src
        await img.decode()
        const { draw } = await import('/map.js')
        const c = document.querySelector('canvas').getContext('2d')
        const m = document.createElement('canvas')
        m.width = 779
        m.height = 765
        m.dataset.survey = '1'
        const rep = name === 'republic'
        m.mapView = rep
          ? { x: (389.5 - 414) * 1.5, z: (382.5 - 394) * 1.5, hw: 389.5, hh: 382.5, scale: 1 / 1.5 }
          : { x: -5, z: 10, hw: 389.5, hh: 382.5, scale: 779 / 1630 }
        draw(m, { x: 0, z: 0 }, 0, null, [], true)
        c.fillStyle = '#172132'
        c.fillRect(0, 0, 1558, 817)
        if (rep) c.drawImage(img, 0, 0, 779, 1080)
        else c.drawImage(img, 0, 73, 779, 619)
        c.drawImage(m, 779, 0)
        c.fillStyle = '#172132'
        c.fillRect(0, 765, 1558, 52)
        c.fillStyle = '#f6edcf'
        c.font = '17px system-ui'
        c.fillText(
          rep
            ? 'AWMC, Rome in the Late Republic (2011) · cropped · CC BY-SA 4.0'
            : 'Roma Plan · imperial period · extent only · public domain',
          14,
          795,
        )
        c.fillText(
          'Via Sacra · ' +
            (rep ? 'same crop and scale' : 'full playable bounds') +
            ' · north up · pins hidden',
          795,
          795,
        )
      },
      { name, src },
    )
    await page.screenshot({ path: out + '/compare-' + name + '.png' })
  }
} finally {
  await b.close()
  server.close()
}
