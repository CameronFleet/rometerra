// The ground of Ostia (W2), drawn from the plan in ostia.js: sandy earth worn along the ways, the beach and its dunes,
// marsh pools and salt pans, the paved streets, and the river and the sea. Painted once and kept as pictures; the
// meshes are made on each visit.
import * as T from 'three'
import { soil, TILE, noise } from '../terrain/ground.js'
import { basalt } from '../terrain/paving.js'
import { DEPTH } from './ostia-mesh.js'
import { CX, RIVER, LEVEL, SHORE, ROADS, SOLIDS, WALL, DUNES, POOLS, PANS, VINES, PROPS } from './ostia.js'

// The picture of the ground: from (CX + X0, Z0), W by H metres.
const X0 = -330, Z0 = -240, W = 780, H = 680, WIDTH = 1280
const HEATH = '#b5a36c' // dry coastal scrub: what the picture fades to at its edges
const px = WIDTH / W
let kept = null // { ground, soil, stone, bump }: canvases and textures, a few megabytes, painted on the first visit
const rgba = (r, g, b, a) => `rgba(${r},${g},${b},${a})`
function mottle(c, size, tone, power, seed) {
  // Soft patches: a small picture of noise, blown up.
  const w = Math.ceil(W / size), h = Math.ceil(H / size)
  const el = document.createElement('canvas')
  el.width = w
  el.height = h
  const q = el.getContext('2d'), img = q.createImageData(w, h)
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      const v = noise(i + seed, j + seed * 3, 2.2) * 0.65 + noise(i + seed, j, 1) * 0.35, k = (j * w + i) * 4
      img.data[k] = tone[0]
      img.data[k + 1] = tone[1]
      img.data[k + 2] = tone[2]
      img.data[k + 3] = Math.max(0, Math.min(1, (v - 0.42) * 3)) * power * 255
    }
  q.putImageData(img, 0, 0)
  c.imageSmoothingEnabled = true
  c.imageSmoothingQuality = 'high'
  c.drawImage(el, X0, Z0, w * size, h * size)
}
function paint() {
  const el = document.createElement('canvas')
  el.width = WIDTH
  el.height = Math.round(H * px)
  const c = el.getContext('2d')
  c.scale(px, px)
  c.translate(-X0, -Z0) // from here on in metres from (CX, 0)
  c.lineJoin = c.lineCap = 'round'
  const line = (pts) => {
    c.beginPath()
    pts.forEach(([x, z], i) => (i ? c.lineTo(x, z) : c.moveTo(x, z)))
  }
  const soft = (pts, widths, colour, a) => {
    line(pts)
    for (const w of widths) {
      c.lineWidth = w
      c.strokeStyle = rgba(...colour, a)
      c.stroke()
    }
  }
  c.fillStyle = HEATH
  c.fillRect(X0, Z0, W, H)
  mottle(c, 11, [140, 142, 82], 0.75, 5)
  mottle(c, 5, [203, 178, 118], 0.6, 31)
  // Under the pines: needles.
  for (const o of PROPS) if (o.k === 'pine') dab(o.x - CX, o.z, 8, [150, 104, 62], 0.4)
  function dab(x, z, r, colour, a, rz = r, yaw = 0) {
    c.save()
    c.translate(x, z)
    c.rotate(-yaw)
    c.scale(1, rz / r)
    const g = c.createRadialGradient(0, 0, 0, 0, 0, r)
    g.addColorStop(0, rgba(...colour, a))
    g.addColorStop(0.55, rgba(...colour, a * 0.75))
    g.addColorStop(1, rgba(...colour, 0))
    c.fillStyle = g
    c.fillRect(-r, -r, 2 * r, 2 * r)
    c.restore()
  }
  // The marsh: wet and green-brown round the pools.
  for (const [x, z, a, b, yaw] of POOLS) dab(x, z, a * 2.1, [112, 118, 62], 0.85, b * 2.2, yaw)
  for (const [x, z, w, d] of PANS) dab(x, z, w * 1.15, [206, 186, 148], 0.8, d * 1.2)
  // The town: trodden sandy earth inside the walls, spilling out of the gates.
  const ring = WALL.filter(Boolean)
  const town = [...ring, [-146, -108], [184, -108]]
  c.fillStyle = rgba(214, 173, 122, 1)
  line(town)
  c.closePath()
  c.fill()
  c.save()
  c.clip()
  mottle(c, 17, [191, 140, 92], 0.7, 77)
  mottle(c, 6, [228, 196, 146], 0.7, 13)
  c.restore()
  soft([...town, town[0]], [16, 12, 8], [204, 166, 114], 0.3)
  c.fillStyle = rgba(222, 187, 138, 1)
  c.fillRect(-150, -112, 338, 23)
  // The beach.
  const west = SHORE.filter((p) => p[0] < -146)
  soft(west, [96, 84, 72, 62, 52], [232, 205, 150], 0.36)
  soft(west, [40, 34], [241, 219, 168], 0.6)
  soft(west, [15, 12, 9], [168, 130, 84], 0.4)
  // The tide line: weed, shells and splinters.
  for (let i = 0; i < west.length - 1; i++) {
    const [ax, az] = west[i], [bx, bz] = west[i + 1], l = Math.hypot(bx - ax, bz - az), n = Math.round(l * 1.1)
    for (let j = 0; j < n; j++) {
      const t = (j + noise(i, j, 1)) / n
      const o = 4.6 + Math.sin((az + (bz - az) * t) * 0.22) + noise(i * 9 + j, 4, 1.3) * 1.5
      dab(ax + (bx - ax) * t - ((bz - az) / l) * o, az + (bz - az) * t + ((bx - ax) / l) * o, 0.7 + noise(j, i, 1) * 0.9, j % 4 ? [92, 78, 44] : [240, 230, 206], 0.8, 0.55, noise(i, j * 3, 1) * 3)
    }
  }
  soft(SHORE.filter((p) => p[0] > 180), [22, 15, 10], [150, 126, 80], 0.4) // the river's muddy bank
  for (const [x, z, a, b, , yaw] of DUNES) dab(x, z, a * 1.5, [244, 222, 172], 0.9, b * 1.5, yaw)
  // Turned earth between the vines.
  for (const [x, z, yaw, w, d] of VINES) {
    c.save()
    c.translate(x, z)
    c.rotate(-yaw)
    c.fillStyle = rgba(166, 116, 72, 0.75)
    c.fillRect(-w / 2 - 1, -d / 2 - 1, w + 2, d + 2)
    c.restore()
  }
  // Ways: worn pale down the middle, darker where nobody walks beside the houses.
  for (const q of ROADS) {
    const wide = q.w
    soft(q.at, [wide + 7, wide + 4, wide + 1.5], [226, 192, 140], 0.3)
    soft(q.at, [wide - 1, wide * 0.6], [236, 207, 158], 0.42)
    if (!q.paved)
      for (const s of [-0.85, 0.85]) {
        const off = q.at.map(([x, z], i) => {
          const a = q.at[Math.max(0, i - 1)], b = q.at[Math.min(q.at.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1])
          return [x - ((b[1] - a[1]) / l) * s, z + ((b[0] - a[0]) / l) * s]
        })
        soft(off, [0.75], [168, 124, 80], 0.4)
      }
  }
  // Feet pass the doors; dirt and shade gather along the walls.
  for (const o of SOLIDS) {
    const r = o.r ? Math.max(o.r, o.rz) : 0
    if (o.soft) continue
    c.save()
    c.translate(o.x - CX, o.z)
    c.rotate(-Math.atan2(o.s, o.c))
    for (const [grow, a] of [[1.7, 0.1], [0.95, 0.15], [0.35, 0.24]]) {
      c.fillStyle = rgba(96, 58, 36, a)
      c.beginPath()
      if (r) c.ellipse(0, 0, o.r + grow * 0.7, o.rz + grow * 0.7, 0, 0, 7)
      else c.roundRect(-o.w / 2 - grow, -o.d / 2 - grow, o.w + 2 * grow, o.d + 2 * grow, grow)
      c.fill()
    }
    c.restore()
  }
  // To one colour at the edges, which carries on to the horizon; the beach runs on to the south.
  const fade = (x0, z0, x1, z1, box) => {
    const g = c.createLinearGradient(x0, z0, x1, z1)
    g.addColorStop(0, HEATH)
    g.addColorStop(0.15, HEATH)
    g.addColorStop(1, 'rgba(181,163,108,0)')
    c.fillStyle = g
    c.fillRect(...box)
  }
  fade(0, Z0, 0, Z0 + 10, [X0, Z0, W, 10])
  fade(X0 + W, 0, X0 + W - 60, 0, [X0 + W - 60, Z0, 60, H])
  fade(0, Z0 + H, 0, Z0 + H - 90, [-185, Z0 + H - 90, W, 90])
  return el
}
const picture = (el, wrap, colour = true) => {
  const t = new T.CanvasTexture(el)
  if (colour) t.colorSpace = T.SRGBColorSpace
  if (wrap) t.wrapS = t.wrapT = T.RepeatWrapping
  t.anisotropy = 4
  return t
}
function pictures() {
  if (kept) return kept
  const [stone, bump] = basalt(384, 6)
  return (kept = { ground: picture(paint()), soil: soil(), stone: picture(stone, true), bump: picture(bump, true, false) })
}
// Earth: the picture, and the grit of the city's soil over it.
class Earth extends T.MeshStandardMaterial {
  onBeforeCompile(shader, renderer) {
    T.Material.prototype.onBeforeCompile.call(this, shader, renderer)
    shader.uniforms.grit = this.userData.grit
    shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vPlace;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvPlace=(modelMatrix*vec4(position,1.)).xz;')
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform sampler2D grit;varying vec2 vPlace;')
      .replace('#include <map_fragment>', `#include <map_fragment>\nvec3 g1=texture2D(grit,vPlace/${TILE.toFixed(1)}).rgb;vec3 g2=texture2D(grit,vPlace/53.).rgb;diffuseColor.rgb*=g1*g2*1.34;`)
  }
}
// Paved streets: dust blown in from the sides, and two worn wheel tracks.
class Street extends T.MeshStandardMaterial {
  onBeforeCompile(shader, renderer) {
    T.Material.prototype.onBeforeCompile.call(this, shader, renderer)
    shader.uniforms.grit = this.userData.grit
    shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 across;varying vec2 vAcross;varying vec2 vPlace;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvAcross=across;vPlace=(modelMatrix*vec4(position,1.)).xz;')
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform sampler2D grit;varying vec2 vAcross;varying vec2 vPlace;')
      .replace('#include <map_fragment>', `#include <map_fragment>
        {float m=abs(vAcross.x),n=sin(vPlace.x*.37+sin(vPlace.y*.23)*2.)*sin(vPlace.y*.31+sin(vPlace.x*.19)*2.)*.5+sin(vPlace.x*1.7+vPlace.y*1.3)*.16;
        float rut=(1.-smoothstep(.06,.26,abs(m-.95-.22*sin(vPlace.x*.09+vPlace.y*.11))))*smoothstep(-.35,.3,sin(vPlace.x*.21+vPlace.y*.17+n*2.));
        float dust=clamp(smoothstep(1.5,-.1,vAcross.y-m+n*.9)*.8+max(0.,n-.12)*.55,0.,.85);
        vec3 g=texture2D(grit,vPlace/14.).rgb;
        diffuseColor.rgb*=mix(1.,.72,rut);
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.62,.44,.25)*g,dust*(1.-.5*rut));}`)
  }
}
const water = `
float wave(vec2 p){return sin(p.x*1.1+sin(p.y*.7)*1.3)*sin(p.y*1.3+sin(p.x*.6)*1.7);}
`
class Water extends T.MeshStandardMaterial {
  onBeforeCompile(shader, renderer) {
    T.Material.prototype.onBeforeCompile.call(this, shader, renderer)
    Object.assign(shader.uniforms, this.userData.uniforms)
    shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vPlace;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvPlace=(modelMatrix*vec4(position,1.)).xz;')
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform sampler2D deep;uniform float now;varying vec2 vPlace;' + water)
      .replace(
        '#include <map_fragment>',
        `
        vec2 q=vPlace-vec2(${(CX + DEPTH.x0).toFixed(1)},${DEPTH.z0.toFixed(1)});
        float d=texture2D(deep,(q/${DEPTH.step.toFixed(1)}+.5)/vec2(${DEPTH.w}.,${DEPTH.h}.)).r*40.;
        float river=smoothstep(-205.,-120.,vPlace.x-${CX.toFixed(1)});
        float north=vPlace.y-(${RIVER.top.toFixed(1)});
        if(vPlace.x>${(CX - 172).toFixed(1)})d=min(d,max(0.,north));
        vec2 drift=mix(vec2(.5,.12),vec2(-1.1,.04),river)*now;
        float big=wave((vPlace+drift)*.11)+.5*wave((vPlace.yx-drift*1.4)*.23);
        float small=wave((vPlace+drift*1.6)*.83)+wave((vPlace.yx+drift*.8)*1.37);
        vec3 shallow=mix(vec3(.36,.6,.5),vec3(.4,.47,.29),river),open=mix(vec3(.035,.27,.36),vec3(.13,.31,.27),river);
        vec3 c=mix(shallow,open,smoothstep(0.,mix(26.,12.,river),d));
        c*=1.+.09*big+.05*small;
        // Surf: two lines coming in on the beach, a thin edge along the river.
        float line=d+1.1*big;
        float roll=fract(line*.14+now*.13);
        float surf=(1.-river)*smoothstep(.8,.97,roll)*(1.-smoothstep(3.,17.,d))*smoothstep(-1.4,.4,small+big);
        float edge=(1.-smoothstep(.25,mix(1.5,.6,river),d+.35*sin(now*1.1+vPlace.y*.23+vPlace.x*.2)));
        c=mix(c,vec3(.93,.95,.86),clamp(surf*.75+edge*mix(.8,.35,river),0.,1.));
        diffuseColor.rgb=c;`,
      )
      .replace(
        '#include <normal_fragment_maps>',
        `#include <normal_fragment_maps>
        {float e=.35,calm=.1/(1.+.012*length(vViewPosition));vec2 a=(vPlace+drift*1.6)*.83,b=(vPlace+drift*2.2)*2.1;
        vec2 tilt=vec2(wave(a+vec2(e,0.))-wave(a-vec2(e,0.)),wave(a+vec2(0.,e))-wave(a-vec2(0.,e)))+.6*vec2(wave(b+vec2(e,0.))-wave(b-vec2(e,0.)),wave(b+vec2(0.,e))-wave(b-vec2(0.,e)));
        normal=normalize((viewMatrix*vec4(normalize(vec3(-tilt.x*calm,1.,-tilt.y*calm)),0.)).xyz);}`,
      )
  }
}
function mesh(root, pos, index, material, uv, normal) {
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.BufferAttribute(Float32Array.from(pos), 3))
  if (uv) g.setAttribute('uv', new T.BufferAttribute(Float32Array.from(uv), 2))
  if (normal) g.setAttribute('normal', new T.BufferAttribute(Float32Array.from(normal), 3))
  // Every face looks up (or outwards): turn those that were listed the other way round.
  for (let i = 0; i < index.length; i += 3) {
    const [a, b, c] = [index[i] * 3, index[i + 1] * 3, index[i + 2] * 3]
    if ((pos[b + 2] - pos[a + 2]) * (pos[c] - pos[a]) - (pos[b] - pos[a]) * (pos[c + 2] - pos[a + 2]) < 0) [index[i + 1], index[i + 2]] = [index[i + 2], index[i + 1]]
  }
  g.setIndex(index)
  if (!normal) g.computeVertexNormals()
  const m = new T.Mesh(g, material)
  m.receiveShadow = true
  root.add(m)
  return m
}
export function ground(root, depth) {
  const { ground: map, soil: grit, stone, bump } = pictures()
  const free = []
  // ---- Land: flat to a metre from the water, then down under it.
  const pos = [], index = []
  const at = (x, y, z) => pos.push(CX + x, y, z) / 3 - 1
  const inland = SHORE.map(([x, z], i) => {
    const a = SHORE[Math.max(0, i - 1)], b = SHORE[Math.min(SHORE.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1])
    return [(b[1] - a[1]) / l, -(b[0] - a[0]) / l].map((v) => -v) // away from the water
  })
  const quay = (i) => Math.abs(SHORE[i][1] - RIVER.bank) < 0.01 && SHORE[i][0] <= 186 && SHORE[i][0] >= -146
  const rows = [[1.2, 0], [0, -0.5], [-1.2, -1], [-9, -3]].map(([off, y]) =>
    SHORE.map(([x, z], i) => (quay(i) ? at(x, y, z + (y ? 0.9 : 0.4)) : at(x + inland[i][0] * off, y, z + inland[i][1] * off))),
  )
  for (let r = 0; r < 3; r++) for (let i = 0; i < SHORE.length - 1; i++) index.push(rows[r][i], rows[r][i + 1], rows[r + 1][i], rows[r][i + 1], rows[r + 1][i + 1], rows[r + 1][i])
  const rim = SHORE.map((_, i) => [pos[rows[0][i] * 3] - CX, pos[rows[0][i] * 3 + 2]])
  const land = (edge) => {
    const ids = edge.map(([x, z]) => at(x, 0, z))
    for (const f of T.ShapeUtils.triangulateShape(edge.map((p) => new T.Vector2(...p)), [])) index.push(ids[f[0]], ids[f[1]], ids[f[2]])
  }
  land([[760, -114], ...rim, [-236, 640], [760, 640]])
  land([[760, RIVER.top], [-150, RIVER.top], [-172, -236], [-188, -252], [-200, -290], [-214, -640], [760, -640]])
  { // the far bank's slope
    const e = [[760, RIVER.top], [-150, RIVER.top], [-172, -236], [-188, -252], [-200, -290], [-214, -640]]
    const a = e.map(([x, z]) => at(x, 0, z)), b = e.map(([x, z], i) => at(x - (i > 1 ? 5 : 0), -2.2, z + (i < 4 ? 5 : 0)))
    for (let i = 0; i < e.length - 1; i++) index.push(a[i], b[i], a[i + 1], b[i], b[i + 1], a[i + 1])
  }
  // Dunes, and low banks round the salt pans.
  for (const [x, z, a, b, h, yaw] of DUNES) {
    const R = 5, S = 18, top = at(x, h, z), c = Math.cos(yaw), s = Math.sin(yaw)
    let last = null
    for (let r = 1; r <= R; r++) {
      const ring = []
      for (let i = 0; i < S; i++) {
        const q = (i / S) * Math.PI * 2, k = r / R, wob = 1 + 0.1 * Math.sin(q * 3 + x), u = Math.cos(q) * a * k * wob * 1.12, v = Math.sin(q) * b * k * wob * 1.12
        ring.push(at(x + u * c + v * s, r === R ? -0.04 : h * Math.cos((k * Math.PI) / 2) ** 1.6 * (1 + 0.12 * Math.sin(q * 2 + z)), z - u * s + v * c))
      }
      for (let i = 0; i < S; i++) {
        const j = (i + 1) % S
        if (last) index.push(last[i], ring[j], ring[i], last[i], last[j], ring[j])
        else index.push(top, ring[j], ring[i])
      }
      last = ring
    }
  }
  const uv = []
  for (let i = 0; i < pos.length; i += 3) uv.push((pos[i] - CX - X0) / W, 1 - (pos[i + 2] - Z0) / H)
  const earth = new Earth({ map, roughness: 1, side: T.DoubleSide })
  earth.userData.grit = { value: grit }
  mesh(root, pos, index, earth, uv)
  // ---- Paved streets, one pattern over them all, so that crossings match.
  const p2 = [], i2 = [], u2 = [], a2 = []
  const paved = ROADS.filter((q) => q.paved)
  const crossing = (q, x, z) => paved.some((o) => o !== q && o.at.slice(1).some(([bx, bz], i) => {
    const [ax, az] = o.at[i], ux = bx - ax, uz = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * ux + (z - az) * uz) / (ux * ux + uz * uz)))
    return Math.hypot(x - ax - ux * t, z - az - uz * t) < o.w / 2 + 0.4
  }))
  // Cut short enough that the dust at the sides can stop where another street comes in.
  const fine = (at) => at.flatMap((b, i) => {
    if (!i) return [b]
    const a = at[i - 1], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 1.6))
    return Array.from({ length: n }, (_, j) => [a[0] + ((b[0] - a[0]) * (j + 1)) / n, a[1] + ((b[1] - a[1]) * (j + 1)) / n])
  })
  paved.map((q) => ({ ...q, at: fine(q.at), own: q })).forEach((q, k) => {
    const y = 0.022 + (k % 4) * 0.004, first = p2.length / 3
    q.at.forEach(([x, z], i) => {
      const dir = (a, b) => {
        const l = Math.hypot(b[0] - a[0], b[1] - a[1])
        return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]
      }
      const d0 = i ? dir(q.at[i - 1], q.at[i]) : dir(q.at[0], q.at[1]), d1 = i < q.at.length - 1 ? dir(q.at[i], q.at[i + 1]) : d0
      const mx = d0[0] + d1[0], mz = d0[1] + d1[1], l = Math.hypot(mx, mz), nx = -mz / l, nz = mx / l
      const w = q.w / 2 / Math.max(0.5, nx * -d0[1] + nz * d0[0])
      for (const s of [-1, 1]) {
        const X = CX + x + nx * w * s, Z = z + nz * w * s
        p2.push(X, y, Z)
        u2.push(X / 3.4, -Z / 3.4)
        a2.push((s * q.w) / 2, q.w / 2 + (crossing(q.own, X - CX, Z) ? 2.6 : 0))
      }
      if (i) index2(first + i * 2)
    })
  })
  function index2(j) {
    i2.push(j - 2, j - 1, j, j, j - 1, j + 1)
  }
  const street = new Street({ map: stone, normalMap: bump, normalScale: new T.Vector2(0.9, 0.9), color: 0xfff1dc, roughness: 0.9, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: 0, polygonOffsetUnits: -4 })
  street.userData.grit = { value: grit }
  mesh(root, p2, i2, street, u2, p2.map((_, i) => (i % 3 === 1 ? 1 : 0))).geometry.setAttribute('across', new T.BufferAttribute(Float32Array.from(a2), 2))
  // Trodden earth, beyond the painted picture: the same pale way, soft at its sides.
  for (const q of ROADS.filter((v) => !v.paved && v.at.at(-1)[1] > Z0 + H - 90)) {
    const pt = [], it = [], ct = []
    const line = fine(q.at.filter(([, z]) => z >= 282))
    line.forEach(([x, z], i) => {
      const [a, b] = [line[Math.max(0, i - 1)], line[Math.min(line.length - 1, i + 1)]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / l, nz = (b[0] - a[0]) / l
      const on = Math.min(1, i / 40) // it takes over from the picture as that fades
      for (const [o, s] of [[-0.85, 0], [-0.42, 0.8], [0.42, 0.8], [0.85, 0]]) {
        pt.push(CX + x + nx * o * q.w, 0.03, z + nz * o * q.w)
        ct.push(0.78, 0.6, 0.35, s * on)
      }
      if (i) for (let k = 0; k < 3; k++) { const j = i * 4 + k; it.push(j - 4, j - 3, j, j, j - 3, j + 1) }
    })
    const way = mesh(root, pt, it, new T.MeshStandardMaterial({ vertexColors: true, transparent: true, depthWrite: false, roughness: 1, side: T.DoubleSide }))
    way.geometry.setAttribute('color', new T.BufferAttribute(Float32Array.from(ct), 4))
  }
  // ---- Marsh pools and salt pans.
  const p3 = [], i3 = [], c3 = []
  const point = (x, y, z, c) => (c3.push(...c), p3.push(CX + x, y, z) / 3 - 1)
  for (const [x, z, a, b, yaw] of POOLS) {
    const S = 20, c = Math.cos(yaw), s = Math.sin(yaw), mid = point(x, 0.03, z, [0.09, 0.2, 0.17]), ring = []
    for (let i = 0; i < S; i++) {
      const q = (i / S) * Math.PI * 2, wob = 1 + 0.09 * Math.sin(q * 3 + x) + 0.05 * Math.sin(q * 5 + z), u = Math.cos(q) * a * wob, v = Math.sin(q) * b * wob
      ring.push(point(x + u * c + v * s, 0.03, z - u * s + v * c, [0.27, 0.33, 0.2]))
    }
    for (let i = 0; i < S; i++) i3.push(mid, ring[(i + 1) % S], ring[i])
  }
  PANS.forEach(([x, z, w, d], k) => {
    const c = [[0.3, 0.42, 0.44], [0.5, 0.4, 0.29], [0.36, 0.45, 0.44], [0.66, 0.58, 0.46]][k % 4]
    const q = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, v]) => point(x + (u * w) / 2, 0.05, z + (v * d) / 2, c))
    i3.push(q[0], q[2], q[1], q[0], q[3], q[2])
    // Banks of earth between them.
    for (const [u, v, a, b] of [[0, -1, w + 1.6, 0.8], [0, 1, w + 1.6, 0.8], [-1, 0, 0.8, d + 1.6], [1, 0, 0.8, d + 1.6]]) {
      const X = x + (u * (w + 0.8)) / 2, Z = z + (v * (d + 0.8)) / 2, e = [0.52, 0.36, 0.2]
      const lo = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([s, t]) => point(X + (s * a) / 2 + s * 0.3, 0, Z + (t * b) / 2 + t * 0.3, e.map((v) => v * 0.8)))
      const hi = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([s, t]) => point(X + (s * a) / 2 - s * 0.1, 0.34, Z + (t * b) / 2 - t * 0.1, e))
      i3.push(hi[0], hi[2], hi[1], hi[0], hi[3], hi[2])
      for (let i = 0; i < 4; i++) i3.push(lo[i], hi[i], lo[(i + 1) % 4], hi[i], hi[(i + 1) % 4], lo[(i + 1) % 4])
    }
  })
  const pools = mesh(root, p3, i3, new T.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.55, side: T.DoubleSide }))
  pools.geometry.setAttribute('color', new T.BufferAttribute(Float32Array.from(c3), 3))
  // ---- River and sea.
  const deep = new T.DataTexture(depth, DEPTH.w, DEPTH.h, T.RedFormat)
  deep.minFilter = deep.magFilter = T.LinearFilter
  deep.unpackAlignment = 1
  deep.needsUpdate = true
  free.push(deep, grit)
  const sea = new Water({ roughness: 0.42, color: 0xffffff })
  const now = { value: 0 }
  sea.userData.uniforms = { deep: { value: deep }, now }
  const plane = new T.PlaneGeometry(1600, 1500)
  plane.rotateX(-Math.PI / 2)
  const m = new T.Mesh(plane, sea)
  m.position.set(CX - 100, LEVEL, 40)
  m.receiveShadow = true
  root.add(m)
  return {
    update: (t) => (now.value = t),
    dispose: () => free.forEach((x) => x.dispose()),
  }
}
