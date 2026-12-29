import test from 'node:test'
import assert from 'node:assert/strict'
import { source } from '../tools/source.js' // (a file as the finished game has it)
import { execFileSync } from 'node:child_process'
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { gunzipSync } from 'node:zlib'
import { fromSteps, toSteps } from '../src/streaming/stream-steps.js'
const root = new URL('..', import.meta.url).pathname
test('corner numbers written as steps come back exactly, and nothing beside them is touched', () => {
  for (const wide of [false, true]) {
    const w = wide ? 4 : 2, top = wide ? 0xffffffff : 0xffff, n = 5000, bytes = new Uint8Array(12 + n * w + 8).map((_, i) => i * 37)
    const all = new (wide ? Uint32Array : Uint16Array)(n).map((_, i) => (i % 7 ? Math.floor(Math.random() * (top + 1)) : i % 2 ? top : 0))
    bytes.set(new Uint8Array(all.buffer), 12)
    const was = bytes.slice()
    toSteps(bytes, 12, n, wide)
    assert.notDeepEqual(bytes, was)
    assert.deepEqual([bytes.slice(0, 12), bytes.slice(-8)], [was.slice(0, 12), was.slice(-8)])
    fromSteps(bytes, 12, n, wide)
    assert.deepEqual(bytes, was)
  }
})
test('a build\'s big buildings unpack, the way the page does it, to exactly what was baked', { skip: !existsSync(root + 'stream-baked/far.bin') && 'nothing baked here' }, async () => {
  const dir = mkdtempSync(join(tmpdir(), 'steps-'))
  try {
    execFileSync(process.execPath, ['build.js'], { env: { ...process.env, OUT: join(dir, 'd') }, cwd: root })
    const at = join(dir, 'd/b', readdirSync(join(dir, 'd/b'))[0], 'stream-baked'), index = JSON.parse(readFileSync(at + '/index.json')), { layout } = await import('../src/streaming/stream-baked.js')
    assert.ok(index.gzip && index.steps)
    const far = new Uint8Array(gunzipSync(readFileSync(at + '/far.bin')))
    for (const p of index.pieces) {
      const [o, c, e] = p.far, wide = c >= 65535
      fromSteps(far, o + layout(c, e, wide, p.uv).index, e, wide)
      const near = new Uint8Array(gunzipSync(readFileSync(at + '/near-' + p.n + '.bin'))), q = layout(p.c, p.e, p.wide, p.uv)
      assert.equal(near.length, q.end)
      fromSteps(near, q.index, p.e, p.wide)
      assert.equal(Buffer.compare(near, readFileSync(root + p.url)), 0, p.url)
    }
    assert.equal(Buffer.compare(far, readFileSync(root + 'stream-baked/far.bin')), 0)
  } finally { rmSync(dir, { recursive: true, force: true }) }
})
test('the largest file is asked for before anything else, and asked for again if it did not come', () => {
  assert.match(source('main.js').toString(), /^import \{ early as _early \} from '\.\/stream-early\.js'/)
  assert.match(readFileSync(root + 'src/streaming/stream-baked.js', 'utf8'), /came \? await unpack\(new Response\(came\)\) : await bytesOf\('stream-baked\/far\.bin'\)/)
})
