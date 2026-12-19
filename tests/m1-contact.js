// Contact sheet of the M1 slice screenshots (tests/m1-slice.js), rendered in WebKit (the pattern of
// tests/contact12.js): node tests/m1-contact.js <dir> <iphone|desktop> <out.jpg>
// Every NN-<beat>-<size>.png in <dir>, in order, captioned with its beat.
import { readdir, readFile } from 'node:fs/promises'
process.env.PLAYWRIGHT_BROWSERS_PATH = '0'
const { webkit } = await import('playwright')
const [dir, size, out] = process.argv.slice(2)
const files = (await readdir(dir)).filter((f) => new RegExp('^\\d\\d-.*-' + size + '\\.png$').test(f) && !f.includes('failed')).sort()
const cols = size === 'iphone' ? 8 : 5
const w = size === 'iphone' ? 230 : 380
let html = `<body style="margin:0;background:#1b1410;font:600 14px system-ui;color:#ffe7a9"><h1 style="margin:18px 22px 6px;font:700 26px Georgia">Rometerra · M1 slice, one fresh player · ${size === 'iphone' ? 'iPhone 393x659' : 'desktop 1280x800'} · ${files.length} beats</h1><div style="display:grid;grid-template-columns:repeat(${cols},${w}px);gap:12px;padding:12px 22px 22px">`
for (const f of files) {
  const label = f.replace(/-(iphone|desktop)\.png$/, '').replace(/^(\d\d)-/, '$1 · ').replace(/-/g, ' ')
  const src = 'data:image/png;base64,' + (await readFile(dir + '/' + f)).toString('base64')
  html += `<figure style="margin:0"><img src="${src}" style="width:100%;border-radius:8px;display:block"><figcaption style="padding:5px 2px">${label}</figcaption></figure>`
}
html += '</div></body>'
const b = await webkit.launch()
const p = await b.newPage({ viewport: { width: 44 + cols * (w + 12), height: 800 } })
await p.setContent(html)
await p.waitForTimeout(500)
await p.screenshot({ path: out, fullPage: true, type: 'jpeg', quality: 78 })
await b.close()
console.log('contact sheet', out, files.length, 'tiles')
