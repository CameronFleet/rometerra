// The game's own streets, from fixed spots at phone size, in any checkout: pictures and what a frame costs the graphics chip.
// This one weighs the new ground and sky against plain ones in one page.
//   ROOT=~/rome-game-look node tools/look-cost.mjs <outdir> [spot ...]
import { mkdir, writeFile } from 'node:fs/promises'
import { once } from 'node:events'
import { resolve } from 'node:path'
process.env.PLAYWRIGHT_BROWSERS_PATH = '0'
const root = resolve(process.env.ROOT || '.'), out = resolve(process.argv[2])
process.chdir(root); process.env.PORT = '0'
const { fresh, saveKey } = await import(root + '/game.js'), { webkit, devices } = await import(root + '/node_modules/playwright/index.mjs')
const server = (await import(root + '/server.js')).default
if (!server.listening) await once(server, 'listening')
// [x, z, yaw, pitch, zoom, light]
const at = (await import(process.env.HOME + '/rome-game-street/tests/street-spots.js')).SPOTS
const P = { street: at['street-a'], long: at['street-c'], down: at['down-b'], wide: at['wide-a'], forum: [-20, 20, 0.6, 0.16, 34], fields: [-337, -357, 2.64, 0.14, 44], outside: [-200, 760, 0.3, 0.14, 40], over: at['dense-a'] }
const late = (n, light) => [...P[n].slice(0, 5), light]
export const SPOTS = { ...P, 'street-dusk': late('street', 'dusk'), 'forum-dusk': late('forum', 'dusk'), 'street-night': late('street', 'night'), 'fields-night': late('fields', 'night') }
const names = process.argv.slice(3).length ? process.argv.slice(3) : Object.keys(SPOTS)
await mkdir(out, { recursive: true })
const browser = await webkit.launch(), rows = {}
let bad = 0
try {
  const page = await browser.newPage({ ...devices['iPhone 13'], viewport: { width: 393, height: 659 }, deviceScaleFactor: 2 })
  page.on('pageerror', (e) => (bad++, console.log('PAGE ERROR', e.message))); page.on('console', (m) => m.type() === 'error' && (bad++, console.log('console', m.text())))
  const s = fresh(); Object.assign(s, { x: -150, z: 170, tips: 31, graduate: true }); delete s.intro
  await page.route('**/main.js*', async (r) => { const res = await r.fetch(); await r.fulfill({ response: res, body: (await res.text()) + '\n;window.__t={p,s,travel,get view(){return view}}' }) })
  // Remember what the view last drew, so one frame can be drawn again and again.
  await page.addInitScript(([k, s]) => { localStorage.setItem(k, JSON.stringify(s)); localStorage.setItem('rometerra.guide', JSON.stringify({ off: true })) }, [saveKey, s])
  await page.goto('http://127.0.0.1:' + server.address().port + '/?dev=1&hour=11')
  await page.click('#begin'); await page.waitForTimeout(5000)
  for (const name of names) {
    const [x, z, yaw, pitch, zoom, light = 'day'] = SPOTS[name]
    await page.evaluate(([x, z, light]) => { const { p, view, travel } = window.__t; travel(null); p.x = x; p.z = z; view.light(light); for (const e of document.body.children) if (!e.matches('canvas,script') && !e.querySelector('canvas#world,canvas#view')) e.style.visibility = 'hidden' }, [x, z, light])
    await page.waitForTimeout(700)
    await page.evaluate((c) => globalThis.__cam(...c), [yaw, pitch, zoom]); await page.waitForTimeout(light === 'day' ? 2600 : 4000)
    rows[name] = await page.evaluate(async () => {
      const r = window.__t.view.renderer, gl = r.getContext(), draw = r.render, px = new Uint8Array(4)
      let scene, cam
      r.render = function (s, c) { scene = s; cam = c; return draw.call(this, s, c) }
      const gaps = []; let last = performance.now()
      for (let i = 0; i < 60; i++) { const now = await new Promise(requestAnimationFrame); gaps.push(now - last); last = now }
      r.render = draw
      // One page, one frozen view, drawn in turn with the new and the plain ground and sky, so a busy machine slows both alike.
      const lands = [], skies = []
      scene.traverse((o) => { if (!o.isMesh) return; if (o.material.customProgramCacheKey?.().endsWith('grain3')) lands.push(o); if (o.userData.blend) skies.push(o) })
      const grainy = lands[0].material, plain = new grainy.constructor({ color: 0xffffff, vertexColors: true, roughness: 1 })
      const sky = skies[0].material, dull = sky.clone(); dull.fragmentShader = 'uniform vec3 low;uniform vec3 high;varying vec3 dir;void main(){gl_FragColor=vec4(mix(low,high,smoothstep(.015,.3,dir.y)),1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'
      const put = (g, k) => { for (const o of lands) o.material = g ? grainy : plain; skies[0].material = k ? sky : dull }
      const all = { both: [1, 1], ground: [1, 0], sky: [0, 1], neither: [0, 0] }, t = { both: [], ground: [], sky: [], neither: [] }
      const run = (n) => { const a = performance.now(); for (let i = 0; i < n; i++) draw.call(r, scene, cam); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); return (performance.now() - a) / n }
      for (const k in all) { put(...all[k]); run(4) }
      for (let q = 0; q < 24; q++) for (const k in all) { put(...all[k]); run(1); t[k].push(run(8)) }
      put(1, 1)
      const out = { lands: lands.length }
      for (const k in t) { t[k].sort((a, b) => a - b); out[k] = [+t[k][0].toFixed(2), +t[k][6].toFixed(2), +t[k][12].toFixed(2)] }
      return out
    })
    console.log(name, JSON.stringify(rows[name]))
    await page.screenshot({ path: `${out}/${name}.jpg`, type: 'jpeg', quality: 88 })
  }
} finally { await browser.close(); server.close() }
await writeFile(out + '/costs.json', JSON.stringify(rows, null, 1))
console.log('errors', bad); process.exit(bad ? 1 : 0)
