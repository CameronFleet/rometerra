// node bb-look.mjs <game> <piece> <level> <out.png> [cam ...]: a small picture drawn by hand (no browser, no Blender). cam: x,y,z,tx,ty,tz,fov
import { writeFileSync } from 'node:fs'; import { deflateSync, crc32 } from 'node:zlib'; import { createRequire } from 'node:module'
const [root, piece, lv, out, ...cams] = process.argv.slice(2), R = root + '/tools/street/'
const T0 = await import(createRequire(root + '/x.js').resolve('three')), T = T0.Matrix4 ? T0 : T0.default, { bench } = await import(R + 'kit/parts.js')
const { default: m } = await import(R + 'models/kit-bigbaths.js'), W = 460, H = 460, N = cams.length, img = new Uint8Array(W * N * H * 3), tris = []
for (const pc of piece.split('+')) { const b = bench(T, 7, lv === 'near'); b.level = { far: 0, mid: 1, near: 2 }[lv]; m.pieces[pc].draw(b); for (let i = 0; i < b.pos.length; i += 9) tris.push([b.pos.slice(i, i + 9), b.col.slice(i, i + 3), b.col.slice(i + 3, i + 6), b.col.slice(i + 6, i + 9), b.self[i / 3]]) }
const gm = (v) => Math.max(0, Math.min(255, 255 * Math.pow(Math.max(0, v), 1 / 2.2))), S = new T.Vector3(0.45, 0.75, 0.5).normalize()
for (let k = 0; k < N; k++) {
  const [x, y, z, tx, ty, tz, fov = 45] = cams[k].split(',').map(Number), e = new T.Vector3(x, y, z), f = new T.Vector3(tx, ty, tz).sub(e).normalize(), r = f.clone().cross(new T.Vector3(0, 1, 0)).normalize(), u = r.clone().cross(f), F = H / 2 / Math.tan((fov * Math.PI) / 360), zb = new Float32Array(W * H).fill(0)
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const q = (j * W * N + i + k * W) * 3, d = f.y - (j - H / 2) / F * u.y; if (d < 0) { const t = -y / d; img[q] = 176, img[q + 1] = 156, img[q + 2] = 122, zb[j * W + i] = 1 / Math.max(0.1, t) } else img[q] = 150, img[q + 1] = 195, img[q + 2] = 225 }
  for (const [p, c0, c1, c2, glow] of tris) {
    const v = [0, 3, 6].map((i) => { const a = new T.Vector3(p[i], p[i + 1], p[i + 2]).sub(e); return [a.dot(r), a.dot(u), a.dot(f)] })
    if (v.some((q) => q[2] < 0.3)) continue
    const s = v.map((q) => [W / 2 + (q[0] / q[2]) * F, H / 2 - (q[1] / q[2]) * F, 1 / q[2]]), A = (s[1][0] - s[0][0]) * (s[2][1] - s[0][1]) - (s[1][1] - s[0][1]) * (s[2][0] - s[0][0]); if (Math.abs(A) < 1e-6) continue
    const n = new T.Vector3(p[3] - p[0], p[4] - p[1], p[5] - p[2]).cross(new T.Vector3(p[6] - p[0], p[7] - p[1], p[8] - p[2])).normalize(); const face = n.dot(new T.Vector3(p[0], p[1], p[2]).sub(e)); if (face > 0) n.negate()
    const l = 0.5 + 0.12 * n.y + 0.62 * Math.max(0, n.dot(S)) + 0.35 * glow
    for (let j = Math.max(0, Math.ceil(Math.min(s[0][1], s[1][1], s[2][1]))); j <= Math.min(H - 1, Math.max(s[0][1], s[1][1], s[2][1])); j++) for (let i = Math.max(0, Math.ceil(Math.min(s[0][0], s[1][0], s[2][0]))); i <= Math.min(W - 1, Math.max(s[0][0], s[1][0], s[2][0])); i++) {
      const w2 = ((s[1][0] - s[0][0]) * (j - s[0][1]) - (s[1][1] - s[0][1]) * (i - s[0][0])) / A, w1 = ((i - s[0][0]) * (s[2][1] - s[0][1]) - (j - s[0][1]) * (s[2][0] - s[0][0])) / A, w0 = 1 - w1 - w2; if (w0 < 0 || w1 < 0 || w2 < 0) continue
      const d = w0 * s[0][2] + w1 * s[1][2] + w2 * s[2][2]; if (d <= zb[j * W + i]) continue; zb[j * W + i] = d
      const q = (j * W * N + i + k * W) * 3; for (let h = 0; h < 3; h++) img[q + h] = gm((c0[h] * w0 + c1[h] * w1 + c2[h] * w2) * l)
    }
  }
}
const w = W * N, raw = Buffer.alloc((w * 3 + 1) * H); for (let j = 0; j < H; j++) Buffer.from(img.buffer, j * w * 3, w * 3).copy(raw, j * (w * 3 + 1) + 1)
const chunk = (t, d) => { const a = Buffer.alloc(8 + d.length + 4); a.writeUInt32BE(d.length, 0); a.write(t, 4); d.copy(a, 8); a.writeUInt32BE(crc32(a.subarray(4, 8 + d.length)), 8 + d.length); return a }, h = Buffer.alloc(13); h.writeUInt32BE(w, 0); h.writeUInt32BE(H, 4); h[8] = 8; h[9] = 2
writeFileSync(out, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', h), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0))])); console.log(piece, lv, tris.length)
