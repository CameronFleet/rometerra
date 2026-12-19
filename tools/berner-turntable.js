// Renders the Bernese mountain dog (berner-model.js) on its own, in WebKit with the game's
// lights: a turntable (walk, sniff, sit; frames -> GIF and mp4 with ffmpeg), a cart dog
// turntable, and a contact sheet of every pose from four sides.
//   node tools/berner-turntable.js <out folder>
import { mkdir, writeFile, rm } from 'node:fs/promises'
import { once } from 'node:events'
import { execFileSync } from 'node:child_process'
process.env.PORT = '0'
process.env.PLAYWRIGHT_BROWSERS_PATH = '0'
const out = process.argv[2] || '.playtest/berner-turntable'
await mkdir(out, { recursive: true })
const { webkit } = await import('playwright')
const { default: server } = await import('../server.js')
if (!server.listening) await once(server, 'listening')
const url = 'http://127.0.0.1:' + server.address().port
const page_ = `<!doctype html><html><head><meta charset="utf-8"><script type="importmap">{ "imports": { "three": "./node_modules/three/build/three.module.js" } }</script>
<style>body{margin:0;background:#afd8df}</style></head><body><script type="module">
import * as T from 'three'
import { bernerPoses, bernerTail, tailMount, milkCart, cartLayout } from './berner-model.js'
import { dogPose, tailWag, wheelAngle, wheelHeight, DOG_BEAT } from './animation.js'
import { kit } from './art.js'
const W = 640, H = 640
const renderer = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true })
renderer.setSize(W, H)
document.body.append(renderer.domElement)
const scene = new T.Scene()
scene.background = new T.Color(0xafd8df)
const sun = new T.DirectionalLight(0xffedce, 2.47)
sun.position.set(-172, 285, 130)
sun.castShadow = true
renderer.shadowMap.enabled = true
Object.assign(sun.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 1, far: 800 })
sun.shadow.mapSize.setScalar(2048)
scene.add(sun, new T.HemisphereLight(0xe1ebff, 0xffccd6, 1.58))
const ground = new T.Mesh(new T.CircleGeometry(4, 48).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ color: 0xe9d3ad, roughness: 1 }))
ground.receiveShadow = true
scene.add(ground)
const mat = new T.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 1, side: T.DoubleSide })
const P = bernerPoses()
const mesh = (g) => { const m = new T.Mesh(g, mat); m.castShadow = true; return m }
const dog = new T.Group(), body = mesh(P.stand), tail = mesh(bernerTail()), cart = mesh(milkCart())
const wheelGeo = (() => { kit.cyl(0, 0, 0, 0.32, 0.08, 0x844128, 10, 1, Math.PI / 2); for (let j = 0; j < 2; j++) kit.box(0, 0, 0, 0.1, 0.06, 0.58, 0xd6b98c, 0, 0, (j * Math.PI) / 2); return kit.batch(new T.Group()).geometry })()
const wheels = [-1, 1].map((s) => { const m = mesh(wheelGeo); m.userData.side = s; return m })
dog.add(body, tail, cart, ...wheels)
scene.add(dog)
const camera = new T.PerspectiveCamera(30, 1, 0.05, 100)
function pose(name, i, t, withCart) {
  body.geometry = name === 'walk' ? P.walk[i] : name === 'sniff' ? P.sniff[i] : name === 'far' ? P.far : P[name]
  const m = tailMount[name === 'far' ? 'stand' : name]
  tail.visible = name !== 'far' && !withCart
  if (m) { tail.position.set(m.x, m.y, m.z); tail.rotation.set(0, 0, 0); tail.rotateY(tailWag(t, name === 'stand' ? 'happy' : name)); tail.rotateX(m.lift || 0) }
  cart.visible = !!withCart
  for (const w of wheels) {
    w.visible = !!withCart
    const roll = (t * 1.1) / 0.55, a = wheelAngle(roll, 0.32)
    w.position.set(w.userData.side * cartLayout.wheelX, wheelHeight(a, 0.32, 10), cartLayout.wheelZ)
    w.rotation.set(a, 0, 0)
  }
}
function shoot(angle, dist, height, aimY, aimZ = 0) {
  camera.position.set(Math.sin(angle) * dist, height, aimZ + Math.cos(angle) * dist)
  camera.lookAt(0, aimY, aimZ)
  renderer.render(scene, camera)
  return renderer.domElement.toDataURL('image/png')
}
window.frame = (k, n, cartMode) => {
  const t = k / 24, angle = 0.6 + (k / n) * Math.PI * 2
  if (cartMode) {
    pose('walk', dogPose(t * 1.1, true), t, true)
    return shoot(angle, 5.6, 2.2, 0.5, -0.6)
  }
  const u = k / n
  if (u < 0.45) pose('walk', Math.floor(k / 3) & 3, t)
  else if (u < 0.7) pose('sniff', Math.floor(k / 4) & 1, t)
  else pose('sit', 0, t)
  return shoot(angle, 3.6, 1.35, 0.42)
}
window.sheet = () => {
  const rows = [['walk', 0], ['walk', 1], ['walk', 2], ['walk', 3], ['stand', 0], ['sniff', 0], ['sit', 0], ['far', 0], ['cart', 0]]
  const views = [['3/4 front', 0.7], ['side', Math.PI / 2], ['front', 0], ['back', Math.PI]]
  const tw = 320, th = 260
  renderer.setSize(tw, th); camera.aspect = tw / th; camera.updateProjectionMatrix()
  const c = document.createElement('canvas'); c.width = tw * views.length; c.height = th * rows.length
  const g = c.getContext('2d'); g.font = 'bold 16px sans-serif'
  rows.forEach(([name, i], r) => views.forEach(([label, a], col) => {
    const isCart = name === 'cart'
    pose(isCart ? 'walk' : name, i, 0.1, isCart)
    shoot(a, isCart ? 5.4 : 3.3, isCart ? 1.8 : 1.15, 0.42, isCart ? -0.6 : 0)
    g.drawImage(renderer.domElement, col * tw, r * th)
    g.fillStyle = '#000a'; g.fillRect(col * tw, r * th, tw, 22); g.fillStyle = '#fff'
    g.fillText((name === 'walk' ? 'walk ' + i : name) + ' · ' + label, col * tw + 6, r * th + 17)
  }))
  return c.toDataURL('image/png')
}
window.ready = true
</script></body></html>`
const browser = await webkit.launch()
try {
  const page = await browser.newPage({ viewport: { width: 700, height: 700 } })
  page.on('pageerror', (e) => console.error('page:', e.message))
  await page.route('**/turntable.html', (r) => r.fulfill({ contentType: 'text/html', body: page_ }))
  await page.goto(url + '/turntable.html')
  await page.waitForFunction(() => window.ready, null, { timeout: 30000 })
  const save = (file, data) => writeFile(file, Buffer.from(data.split(',')[1], 'base64'))
  for (const [name, n, cartMode] of [['berner-turntable', 96, false], ['berner-cart-turntable', 72, true]]) {
    const dir = out + '/' + name + '-frames'
    await rm(dir, { recursive: true, force: true })
    await mkdir(dir, { recursive: true })
    for (let k = 0; k < n; k++) await save(`${dir}/${String(k).padStart(3, '0')}.png`, await page.evaluate(([k, n, c]) => window.frame(k, n, c), [k, n, cartMode]))
    const ff = (args) => execFileSync('ffmpeg', ['-y', '-loglevel', 'error', ...args])
    ff(['-framerate', '12', '-i', `${dir}/%03d.png`, '-vf', 'scale=480:-1:flags=lanczos,split[a][b];[a]palettegen[p];[b][p]paletteuse', `${out}/${name}.gif`])
    ff(['-framerate', '12', '-i', `${dir}/%03d.png`, '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-vf', 'scale=640:-2', `${out}/${name}.mp4`])
    await rm(dir, { recursive: true, force: true })
  }
  await save(out + '/berner-contact-sheet.png', await page.evaluate(() => window.sheet()))
  console.log('turntable done:', out)
} finally {
  await browser.close()
  server.close()
}
