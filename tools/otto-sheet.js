// Contact sheet: Otto (otto-model.js) beside a plain Berner (berner-model.js), pose by pose,
// in WebKit with the game's lights. Also an Otto turntable (GIF + mp4).
//   node tools/otto-sheet.js <out folder>
import { mkdir, writeFile, rm } from 'node:fs/promises'
import { once } from 'node:events'
import { execFileSync } from 'node:child_process'
process.env.PORT = '0'
process.env.PLAYWRIGHT_BROWSERS_PATH = '0'
const out = process.argv[2] || '.playtest/otto-sheet'
await mkdir(out, { recursive: true })
const { webkit } = await import('playwright')
const { default: server } = await import('../server.js')
if (!server.listening) await once(server, 'listening')
const url = 'http://127.0.0.1:' + server.address().port
const html = `<!doctype html><html><head><meta charset="utf-8"><script type="importmap">{ "imports": { "three": "./node_modules/three/build/three.module.js" } }</script>
<style>body{margin:0;background:#afd8df}</style></head><body><script type="module">
import * as T from 'three'
import { bernerPoses, bernerTail, tailMount } from './berner-model.js'
import { ottoPoses, ottoTail, ottoTailMount, ottoMouth, stick } from './otto-model.js'
import { tailWag } from './animation.js'
const renderer = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true })
renderer.shadowMap.enabled = true
document.body.append(renderer.domElement)
const scene = new T.Scene()
scene.background = new T.Color(0xafd8df)
const sun = new T.DirectionalLight(0xffedce, 2.47)
sun.position.set(-172, 285, 130)
sun.castShadow = true
Object.assign(sun.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 1, far: 800 })
sun.shadow.mapSize.setScalar(2048)
scene.add(sun, new T.HemisphereLight(0xe1ebff, 0xffccd6, 1.58))
const ground = new T.Mesh(new T.CircleGeometry(5, 48).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ color: 0xe9d3ad, roughness: 1 }))
ground.receiveShadow = true
scene.add(ground)
const mat = new T.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 1, side: T.DoubleSide })
const mesh = (g) => { const m = new T.Mesh(g, mat); m.castShadow = true; return m }
const dogs = {
  berner: { P: bernerPoses(), tail: mesh(bernerTail()), mount: tailMount },
  otto: { P: ottoPoses(), tail: mesh(ottoTail()), mount: ottoTailMount, mouth: ottoMouth },
}
for (const d of Object.values(dogs)) { d.g = new T.Group(); d.body = mesh(d.P.stand); d.g.add(d.body, d.tail); scene.add(d.g) }
const held = mesh(stick())
dogs.otto.g.add(held)
const camera = new T.PerspectiveCamera(30, 1, 0.05, 100)
function pose(d, name, i, t, carry) {
  d.body.geometry = name === 'walk' ? d.P.walk[i] : name === 'far' ? d.P.far : name === 'sniff' ? d.P.sniff[0] : d.P[name]
  const m = d.mount[name === 'far' ? 'stand' : name]
  d.tail.visible = name !== 'far'
  d.tail.position.set(m.x, m.y, m.z); d.tail.rotation.set(0, 0, 0); d.tail.rotateY(tailWag(t, name === 'stand' ? 'happy' : name)); d.tail.rotateX(m.lift || 0)
  if (d.mouth) { held.visible = !!carry; const q = d.mouth[name === 'far' ? 'stand' : name]; held.position.set(q.x, q.y, q.z) }
}
function shoot(angle, dist, height, aimY, aimX = 0) {
  camera.position.set(aimX + Math.sin(angle) * dist, height, Math.cos(angle) * dist)
  camera.lookAt(aimX, aimY, 0)
  renderer.render(scene, camera)
}
window.sheet = () => {
  const rows = [['walk', 0], ['walk', 2], ['stand', 0], ['sit', 0], ['sniff', 0], ['far', 0]]
  const views = [['3/4 front', 0.7], ['side', Math.PI / 2], ['front', 0.12]]
  const tw = 560, th = 300
  renderer.setSize(tw / 2, th); camera.aspect = tw / 2 / th; camera.updateProjectionMatrix()
  const c = document.createElement('canvas'); c.width = tw * views.length; c.height = th * rows.length + 40
  const g = c.getContext('2d'); g.fillStyle = '#2b1c16'; g.fillRect(0, 0, c.width, 40)
  g.font = 'bold 22px Georgia, serif'; g.fillStyle = '#fff6e2'
  g.fillText('Berner (left) and Otto, Ottonius Lanatus Maximus, the Bernedoodle (right)', 12, 28)
  g.font = 'bold 15px sans-serif'
  rows.forEach(([name, i], r) => views.forEach(([label, a], col) => {
    pose(dogs.berner, name, i, 0.1)
    pose(dogs.otto, name, i, 0.1, name === 'stand')
    for (const [k, who] of [[0, 'berner'], [1, 'otto']]) {
      dogs.berner.g.visible = who === 'berner'
      dogs.otto.g.visible = who === 'otto'
      shoot(a, 3.4, 1.2, 0.42)
      g.drawImage(renderer.domElement, col * tw + (k * tw) / 2, 40 + r * th)
    }
    g.fillStyle = '#000a'; g.fillRect(col * tw, 40 + r * th, tw, 21); g.fillStyle = '#fff'
    g.fillText((name === 'walk' ? 'walk ' + i : name === 'stand' ? 'stand (Otto with his stick)' : name) + ' · ' + label, col * tw + 6, 40 + r * th + 16)
  }))
  return c.toDataURL('image/png')
}
window.frame = (k, n) => {
  renderer.setSize(640, 640); camera.aspect = 1; camera.updateProjectionMatrix()
  dogs.berner.g.visible = false; dogs.otto.g.visible = true
  const t = k / 24, u = k / n
  if (u < 0.4) pose(dogs.otto, 'walk', Math.floor(k / 3) & 3, t)
  else if (u < 0.6) pose(dogs.otto, 'stand', 0, t, true)
  else pose(dogs.otto, 'sit', 0, t)
  shoot(0.6 + u * Math.PI * 2, 3.6, 1.35, 0.45)
  return renderer.domElement.toDataURL('image/png')
}
window.ready = true
</script></body></html>`
const browser = await webkit.launch()
try {
  const page = await browser.newPage({ viewport: { width: 1700, height: 1000 } })
  page.on('pageerror', (e) => console.error('page:', e.message))
  await page.route('**/otto-sheet.html', (r) => r.fulfill({ contentType: 'text/html', body: html }))
  await page.goto(url + '/otto-sheet.html')
  await page.waitForFunction(() => window.ready, null, { timeout: 30000 })
  const save = (file, data) => writeFile(file, Buffer.from(data.split(',')[1], 'base64'))
  await save(out + '/otto-vs-berner-contact-sheet.png', await page.evaluate(() => window.sheet()))
  const dir = out + '/otto-frames'
  await rm(dir, { recursive: true, force: true })
  await mkdir(dir, { recursive: true })
  for (let k = 0; k < 96; k++) await save(`${dir}/${String(k).padStart(3, '0')}.png`, await page.evaluate(([k, n]) => window.frame(k, n), [k, 96]))
  const ff = (args) => execFileSync('ffmpeg', ['-y', '-loglevel', 'error', ...args])
  ff(['-framerate', '12', '-i', `${dir}/%03d.png`, '-vf', 'scale=480:-1:flags=lanczos,split[a][b];[a]palettegen[p];[b][p]paletteuse', `${out}/otto-turntable.gif`])
  ff(['-framerate', '12', '-i', `${dir}/%03d.png`, '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-vf', 'scale=640:-2', `${out}/otto-turntable.mp4`])
  await rm(dir, { recursive: true, force: true })
  console.log('otto sheet done:', out)
} finally {
  await browser.close()
  server.close()
}
