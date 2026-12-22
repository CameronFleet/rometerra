// Every SVG in a folder to a PNG beside it.  heavy.sh node plan/render.mjs <dir>
import { readdirSync, readFileSync } from 'node:fs'
import { openLocal } from '/Users/cameronfleet/tiro-browser-tests/local-browser.mjs'
const dir = process.argv[2], { page, close } = await openLocal({ browser: 'chromium', size: 'laptop' })
try {
  for (const f of readdirSync(dir).filter((f) => f.endsWith('.svg'))) {
    const svg = readFileSync(dir + '/' + f, 'utf8'), [, w, h] = svg.match(/width="(\d+)" height="(\d+)"/)
    await page.setViewportSize({ width: +w, height: +h })
    await page.setContent('<style>body{margin:0}svg{display:block}</style>' + svg)
    await page.screenshot({ path: dir + '/' + f.replace('.svg', '.png') })
    console.log(f, w, h)
  }
} finally { await close() }
