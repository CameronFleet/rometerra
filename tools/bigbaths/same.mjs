// node bb-same.mjs <game>: OFF=1 the five switched off. One line for each mesh of the city: what and where; so that two runs can be compared.
import { createHash } from 'node:crypto'; import { writeFileSync } from 'node:fs'
process.env.ROME_MAP = '2'; const R = process.argv[2]
const ctx = new Proxy({}, { get: (t, k) => (k === 'measureText' ? () => ({ width: 10 }) : /create.*Gradient/.test(k) ? () => ({ addColorStop() {} }) : k === 'getImageData' ? (x, y, w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }) : k in t ? t[k] : () => {}), set: (t, k, v) => ((t[k] = v), true) })
globalThis.document = { createElement: () => ({ getContext: () => ctx, style: {}, width: 1, height: 1 }), body: { classList: { contains: () => false } }, fonts: { load: async () => {}, add() {} } }
if (process.env.OFF) { const { on } = await import(R + '/kit-bigbaths.js'); for (const k in on) on[k] = false }
const { createRequire } = await import('node:module'), T0 = await import(createRequire(R + '/x.js').resolve('three')), T = T0.Scene ? T0 : T0.default
const { city } = await import(R + '/art.js'), scene = new T.Scene(); city(scene); scene.updateMatrixWorld(true)
const lines = []; scene.traverse((m) => { if (!m.isMesh || m.isBatchedMesh || m.userData.kit) return; const h = createHash('md5'); for (const k of ['position', 'color', 'normal']) { const a = m.geometry.attributes[k]; if (a) { const d = (a.data || a).array; h.update(Buffer.from(d.buffer, d.byteOffset, d.byteLength)) } } if (m.instanceMatrix) h.update(Buffer.from(m.instanceMatrix.array.buffer)); h.update(m.matrixWorld.elements.map((q) => q.toFixed(4)).join()); lines.push(m.name + ' ' + h.digest('hex')) })
const { planSign } = await import(R + '/stream-plan.js'); console.log(lines.length, 'meshes', planSign?.()); writeFileSync(process.argv[3], lines.sort().join('\n'))
