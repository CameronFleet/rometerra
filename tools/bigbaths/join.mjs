// joins the pngs of bb-look one under the other: node bb-join.mjs out a b c (all as made by bb-look: no filter)
import { readFileSync, writeFileSync } from 'node:fs'; import { inflateSync, deflateSync, crc32 } from 'node:zlib'
const [out, ...f] = process.argv.slice(2), ims = f.map((p) => { const b = readFileSync(p), w = b.readUInt32BE(16), h = b.readUInt32BE(20), n = b.readUInt32BE(33); return { w, h, d: inflateSync(b.subarray(41, 41 + n)) } }), W = Math.max(...ims.map((i) => i.w)), H = ims.reduce((a, i) => a + i.h, 0), raw = Buffer.alloc((W * 3 + 1) * H, 0); let y = 0
for (const i of ims) { for (let j = 0; j < i.h; j++) i.d.copy(raw, (y + j) * (W * 3 + 1), j * (i.w * 3 + 1), (j + 1) * (i.w * 3 + 1)); y += i.h }
const chunk = (t, d) => { const a = Buffer.alloc(12 + d.length); a.writeUInt32BE(d.length, 0); a.write(t, 4); d.copy(a, 8); a.writeUInt32BE(crc32(a.subarray(4, 8 + d.length)), 8 + d.length); return a }, h = Buffer.alloc(13); h.writeUInt32BE(W, 0); h.writeUInt32BE(H, 4); h[8] = 8; h[9] = 2
writeFileSync(out, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', h), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]))
