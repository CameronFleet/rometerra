// Contact sheet for round 12 (desktop round), rendered in Chrome.
import { chromium } from 'playwright'
import { readFile } from 'node:fs/promises'
const dir = process.argv[2], out = process.argv[3]
const tiles = [
  ['before-1440-hud', 'Before · 1440x900 HUD (phone-sized)'],
  ['after-1440-hud', 'After · 1440x900 scaled HUD + docked inventory'],
  ['before-1920-hud', 'Before · 1920x1080'],
  ['after-1920-hud', 'After · 1920x1080 (auto scale 1.42)'],
  ['keys-overlay', 'Keys overlay (H or ?)'],
  ['ui-scale-slider', 'Settings · UI scale slider + Docked toggle'],
  ['dock-item-menu', 'Right-click a slot in the dock · Eat / Drop'],
  ['dock-equipment', 'Equipment tab (C) with live turntable'],
  ['dialogue-desktop', 'E talks to Flavia · Enter/Space next line'],
  ['tab-target', 'Tab targets the nearest rival'],
  ['after-1440-undocked-inventory', 'Dock off · I opens the modal inventory'],
  ['after-1024-ui150', '1024x700 at 150% (scale clamped to fit)'],
]
const img = async (n) => 'data:image/png;base64,' + (await readFile(dir + '/' + n + '.png')).toString('base64')
let html = '<body style="margin:0;background:#1b1410;font:600 15px system-ui;color:#ffe7a9"><h1 style="margin:18px 22px 6px;font:700 26px Georgia">Via Sacra · Round 12 · Desktop</h1><div style="display:grid;grid-template-columns:repeat(4,1fr);gap:14px;padding:14px 22px 22px">'
for (const [n, label] of tiles) html += `<figure style="margin:0"><img src="${await img(n)}" style="width:100%;border-radius:8px;display:block"><figcaption style="padding:6px 2px">${label}</figcaption></figure>`
html += '</div><div style="display:flex;gap:14px;padding:0 22px 22px;align-items:flex-start">'
for (const [n, label] of [['tooltip', 'Tooltip · Inventory (I)'], ['tooltip-cog', 'Tooltip · Settings (Esc)'], ['iphone-before', 'iPhone · before'], ['iphone-after', 'iPhone · after (unchanged)'], ['iphone-after-inventory', 'iPhone · inventory from the tab bar']])
  html += `<figure style="margin:0;width:${n.startsWith('iphone') ? 230 : 330}px"><img src="${await img(n)}" style="width:100%;border-radius:8px;display:block"><figcaption style="padding:6px 2px">${label}</figcaption></figure>`
html += '</div></body>'
const b = await chromium.launch({ channel: 'chrome' })
const p = await b.newPage({ viewport: { width: 2000, height: 1000 } })
await p.setContent(html)
await p.screenshot({ path: out, fullPage: true, type: 'jpeg', quality: 82 })
await b.close()
