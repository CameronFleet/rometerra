// M3 phase 2: what a page really holds, measured from outside three.js.
//  - glMeter: patches WebGL2 before the game loads and counts every live buffer, texture,
//    renderbuffer, program and framebuffer (bytes for the first three), so a leak shows even when
//    renderer.info says zero. Textures are counted at 4 bytes a texel unless the format says
//    otherwise, plus a third when mipmaps are generated.
//  - processes: the browser's own processes (page and GPU), by physical footprint: the figure iOS
//    also uses when it decides to kill a tab.
import { execFileSync } from 'node:child_process'

export const glMeter = () => {
  const G = WebGL2RenderingContext.prototype
  const live = { buffer: new Map(), texture: new Map(), renderbuffer: new Map(), program: new Set(), framebuffer: new Set(), vao: new Set() }
  const bound = { buffer: new Map(), texture: new Map(), unit: 0, renderbuffer: null }
  const wrap = (name, fn) => {
    const old = G[name]
    G[name] = function (...a) {
      const r = old.apply(this, a)
      fn.call(this, a, r)
      return r
    }
  }
  // Buffers. A VAO keeps its own element binding, so read that one back from the context.
  wrap('createBuffer', (a, r) => live.buffer.set(r, 0))
  wrap('deleteBuffer', ([b]) => live.buffer.delete(b))
  wrap('bindBuffer', ([t, b]) => bound.buffer.set(t, b))
  wrap('bufferData', function ([t, d]) {
    const b = bound.buffer.get(t)
    if (b) live.buffer.set(b, typeof d === 'number' ? d : d?.byteLength || 0)
  })
  // Textures: { faces/levels -> bytes }
  wrap('createTexture', (a, r) => live.texture.set(r, 0))
  wrap('deleteTexture', ([b]) => live.texture.delete(b))
  wrap('activeTexture', ([u]) => (bound.unit = u))
  wrap('bindTexture', ([t, b]) => bound.texture.set(bound.unit + ':' + t, b))
  const at = (t) => bound.texture.get(bound.unit + ':' + (t >= 0x8515 && t <= 0x851a ? 0x8513 : t))
  const texel = { 0x8229: 1, 0x1903: 1, 0x81a5: 2, 0x81a6: 4, 0x8cac: 4, 0x88f0: 4, 0x881a: 8, 0x8814: 16, 0x822d: 2, 0x822e: 4 }
  const add = (t, n) => {
    const b = at(t)
    if (b) live.texture.set(b, (live.texture.get(b) || 0) + n)
  }
  wrap('texImage2D', (a) => {
    const [t, , inner] = a
    const [w, h] = a.length === 6 ? [a[5]?.width || 0, a[5]?.height || 0] : [a[3], a[4]]
    add(t, w * h * (texel[inner] || 4))
  })
  wrap('texStorage2D', ([t, levels, inner, w, h]) => add(t, w * h * (texel[inner] || 4) * (levels > 1 ? 4 / 3 : 1)))
  wrap('texStorage3D', ([t, levels, inner, w, h, d]) => add(t, w * h * d * (texel[inner] || 4)))
  wrap('createRenderbuffer', (a, r) => live.renderbuffer.set(r, 0))
  wrap('deleteRenderbuffer', ([b]) => live.renderbuffer.delete(b))
  wrap('bindRenderbuffer', ([, b]) => (bound.renderbuffer = b))
  wrap('renderbufferStorage', ([, f, w, h]) => bound.renderbuffer && live.renderbuffer.set(bound.renderbuffer, w * h * 4))
  wrap('renderbufferStorageMultisample', ([, n, f, w, h]) => bound.renderbuffer && live.renderbuffer.set(bound.renderbuffer, w * h * 4 * n))
  for (const [k, n] of [['program', 'Program'], ['framebuffer', 'Framebuffer'], ['vao', 'VertexArray']]) {
    wrap('create' + n, (a, r) => live[k].add(r))
    wrap('delete' + n, ([b]) => live[k].delete(b))
  }
  const sum = (m) => [...m.values()].reduce((a, b) => a + b, 0)
  window.__gl = () => ({
    buffers: live.buffer.size,
    bufferMB: +(sum(live.buffer) / 1048576).toFixed(2),
    textures: live.texture.size,
    textureMB: +(sum(live.texture) / 1048576).toFixed(2),
    renderbuffers: live.renderbuffer.size,
    renderbufferMB: +(sum(live.renderbuffer) / 1048576).toFixed(2),
    programs: live.program.size,
    framebuffers: live.framebuffer.size,
    vaos: live.vao.size,
  })
}

// Bytes of JS-side vertex data reachable from a scene (counted once per array).
export const sceneBytes = (view) => {
  const seen = new Set()
  let bytes = 0
  const see = (a) => {
    const arr = a?.isInterleavedBufferAttribute ? a.data.array : a?.array
    if (!arr || seen.has(arr.buffer)) return
    seen.add(arr.buffer)
    bytes += arr.buffer.byteLength
  }
  view.scene.traverse((o) => {
    if (o.geometry) {
      for (const a of Object.values(o.geometry.attributes)) see(a)
      see(o.geometry.index)
    }
    see(o.instanceMatrix)
    see(o.instanceColor)
  })
  return +(bytes / 1048576).toFixed(1)
}

const list = () =>
  execFileSync('ps', ['axo', 'pid=,command='], { encoding: 'utf8', maxBuffer: 1 << 26 })
    .split('\n')
    .map((l) => l.trim().match(/^(\d+)\s+(.*)$/))
    .filter((m) => m && m[2].includes('/rome-game/node_modules/') && /WebKit\.(WebContent|GPU)/.test(m[2]))
    .map((m) => ({ pid: +m[1], kind: /WebContent/.test(m[2]) ? 'page' : 'gpu' }))
export const before = () => new Set(list().map((p) => p.pid))
// The page and GPU processes started since `old`. Taken once, as the page opens: other tests on this Mac start
// browsers of their own while this one runs.
export const started = (old) => list().filter((p) => !old.has(p.pid))
// Physical footprint in MB of those processes.
export function processes(own) {
  const out = { page: 0, gpu: 0, n: 0 }
  for (const { pid, kind } of own) {
    try {
      const text = execFileSync('footprint', ['-p', String(pid)], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] })
      const m = text.match(/Footprint:\s*([\d.]+)\s*(KB|MB|GB)/i)
      if (m) out[kind] += +m[1] * { KB: 1 / 1024, MB: 1, GB: 1024 }[m[2].toUpperCase()]
      out.n++
    } catch {}
  }
  out.page = Math.round(out.page)
  out.gpu = Math.round(out.gpu)
  return out
}
