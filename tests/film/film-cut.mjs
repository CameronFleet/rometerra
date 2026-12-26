// node tests/film/film-cut.mjs <run folder> <out.mp4>: the short film of a run (storyrun.mjs): walking and waiting 8x, work 2x, fights and games as they
// are, every line for as long as it takes to read, the page of the finished quest for 3 seconds. No sound.
import { readFileSync, statSync, mkdirSync, rmSync } from 'node:fs'
import { spawn } from 'node:child_process'
import { dirname, join } from 'node:path'
const [dir, out] = process.argv.slice(2), FPS = 25
const { rows, filmed, origin, w, h } = JSON.parse(readFileSync(join(dir, 'marks.json')))
const lead = (origin - filmed) / 1000 + (+process.env.SHIFT || 0) // the page's clock starts this much later than the film
const SPEED = { walk: 8, work: 2, fight: 1, game: 1, talk: 1, end: 1 }
// Every line of a talk is a piece of its own. While it is being written it is not another line.
const parts = []
for (const [ms, kind, line = ''] of rows) {
  const q = parts.at(-1), t = ms / 1000 + lead
  if (q?.kind === kind && (kind !== 'talk' || line.startsWith(q.line))) (q.to = t), (q.line = line)
  else { if (q) q.to = t; parts.push({ kind, line, from: t, to: t }) }
}
// (A flicker between two pieces of one kind belongs to them.)
for (let i = parts.length - 2; i > 0; i--) if (parts[i].to - parts[i].from < .35 && parts[i].kind !== 'talk' && parts[i - 1].kind === parts[i + 1].kind && parts[i - 1].kind !== 'talk') (parts[i - 1].to = parts[i + 1].to), parts.splice(i, 2)
const first = parts.findIndex(q => q.kind !== 'walk'), cuts = []
const length = () => cuts.reduce((n, c) => n + (c.to - c.from) / c.speed, 0)
// (Longer than two and a half minutes: less of each fight.)
for (const share of [1, .65, .45]) {
 cuts.length = 0
 parts.forEach((q, i) => {
  let { from, to } = q
  if (i < first) from = Math.max(from, parts[first].from - 6) // (the start of the story, not the loading)
  if (q.kind === 'talk') to = Math.min(to, from + 1 + q.line.length * .042)
  if (q.kind === 'end') to = Math.min(to, from + 3.4)
  // A long fight or race: how it begins and how it ends; the middle goes fast.
  const [head, tail] = (q.kind === 'game' ? [24, 16] : [14, 10]).map(n => n * share)
  if ((q.kind === 'fight' || q.kind === 'game') && to - from > head + tail + 8) cuts.push({ from, to: from + head, speed: 1, kind: q.kind }, { from: from + head, to: to - tail, speed: 8, kind: q.kind }, { from: to - tail, to, speed: 1, kind: q.kind })
  else if (to > from) cuts.push({ from, to, speed: SPEED[q.kind], kind: q.kind })
 })
 if (length() < 152) break
}
const total = {}, fast = []
let at = 0
const wanted = []
for (const c of cuts) {
  const long = (c.to - c.from) / c.speed
  total[c.kind] = (total[c.kind] || 0) + long
  if (c.speed === 8 && long > .25) fast.at(-1)?.[1] > at - .1 ? (fast.at(-1)[1] = at + long) : fast.push([at, at + long])
  for (let k = Math.ceil(at * FPS); k < (at + long) * FPS; k++) wanted.push(Math.round((c.from + (k / FPS - at) * c.speed) * FPS))
  at += long
}
if (process.env.DRY) { console.log(at.toFixed(1), total, cuts.length); process.exit() }
mkdirSync(dirname(out), { recursive: true })
const W = w + w % 2, H = h + h % 2, size = W * H * 3 / 2, badge = join(dirname(new URL(import.meta.url).pathname), 'film-8x.png')
const inn = spawn('nice', ['ffmpeg', '-v', 'error', '-threads', '3', '-i', join(dir, 'raw.webm'), '-vf', `fps=${FPS},scale=${W}:${H},format=yuv420p`, '-f', 'rawvideo', '-'], { stdio: ['ignore', 'pipe', 'inherit'] })
const enc = spawn('nice', ['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'yuv420p', '-s', `${W}x${H}`, '-r', FPS, '-i', '-', '-i', badge,
  '-filter_complex', `[0][1]overlay=x=W-w-14:y=134:enable='${fast.map(q => `between(t,${q[0].toFixed(2)},${q[1].toFixed(2)})`).join('+') || 0}'`,
  '-c:v', 'libx264', '-preset', 'medium', '-crf', '23', '-threads', '3', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', out], { stdio: ['pipe', 'inherit', 'inherit'] })
let n = 0, k = 0, held = []
let have = 0
const send = async frame => { while (k < wanted.length && wanted[k] <= n) { k++; if (!enc.stdin.write(frame)) await new Promise(r => enc.stdin.once('drain', r)) } n++ }
for await (const chunk of inn.stdout) {
  held.push(chunk); have += chunk.length
  if (have < size) continue
  let all = Buffer.concat(held), o = 0
  for (; o + size <= all.length; o += size) await send(Buffer.from(all.subarray(o, o + size)))
  held = [all.subarray(o)]; have = all.length - o
}
enc.stdin.end()
const code = await new Promise(r => enc.on('close', r))
const mb = code ? 0 : statSync(out).size / 1e6
console.log(code ? 'FAILED' : 'film', out, at.toFixed(0) + ' s', mb.toFixed(1) + ' MB', Object.entries(total).map(([q, s]) => q + ' ' + s.toFixed(0)).join(', '), k < wanted.length ? `SHORT: ${wanted.length - k} pictures missing` : '')
if (!code && k >= wanted.length && process.env.TIDY) rmSync(join(dir, 'raw.webm'))
process.exit(code)
