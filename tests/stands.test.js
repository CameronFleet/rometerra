import { sourcePath } from '../tools/source.js'
// He is in a building, its porch, its court or its colonnade: the building stays standing, and no more than the near part opens.
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { greats } from '../src/landmarks/great.js'
import { posts, solids, reach, firstWall, sightBlockers, POST } from '../src/graphics/boom.js'
const read = (f) => readFileSync(new URL('../' + sourcePath(f), import.meta.url), 'utf8')
const view = read('view.js'), stone = read('landmark-view.js')

// The shader's own sum, in the lens's own directions (the lens at 0, looking along -z).
const [, full, edge, feet] = stone.match(/full: ([\d.]+), edge: ([\d.]+), feet: (-[\d.]+)/).map(Number)
const smooth = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k) }
const goneAt = ([x, y, z], him) => {
  const way = z / him[2]
  if (way >= 1 || y - him[1] <= feet) return 0
  return (1 - smooth(full, edge, Math.hypot(x / way - him[0], y / way - him[1]))) * smooth(0.5, 1.2, Math.hypot(x - him[0], y - him[1], z - him[2]))
}

test('What opens is what is before him, no more: beyond him, below his feet and to the sides it all stays', () => {
  const him = [0, 0, -20]
  assert.equal(goneAt([0, 0, -10], him), 1)
  assert.equal(goneAt([0, 0, -21], him), 0, 'the wall behind him')
  assert.equal(goneAt([0, 0, -19.6], him), 0, 'the wall he leans on')
  assert.equal(goneAt([0, -1.3, -15], him), 0, 'the floor before his feet')
  assert.equal(goneAt([2, 0, -10], him), 0, 'a column to the side')
  // Of a wall right across the picture (34 degrees high, on a phone and on a laptop) no more than a fifth goes on a phone.
  for (const [aspect, most] of [[393 / 659, 0.36], [1440 / 900, 0.15]]) for (const far of [15, 25]) {
    const h = Math.tan((17 * Math.PI) / 180) * far / 2, w = h * aspect
    let n = 0, gone = 0
    for (let x = -w; x <= w; x += w / 40) for (let y = -h; y <= h; y += h / 40) n++, (gone += goneAt([x, y, -far / 2], [0, 0, -far]))
    assert.ok(gone / n < most, `${(gone / n).toFixed(2)} of the picture at ${far} m, ${aspect.toFixed(2)}`)
  }
})
test('The edge of it is soft', () => {
  let was = goneAt([0, 0, -10], [0, 0, -20])
  for (let x = 0; x < 3; x += 0.05) { const now = goneAt([x, 0, -10], [0, 0, -20]); assert.ok(was - now >= 0 && was - now < 0.2); was = now }
})
test('No great building fades while he is on its ground; it opens instead', () => {
  assert.match(view, /const his = o\.opens && isIn\(o\.landmark, p\)/)
  assert.match(view, /ghost\(o, his \? 1 : want, dt, initial\)/)
  assert.match(view, /const want = veil \? LEFT : seeing \|\| \(inside && !his\) \? 1 :/)
  assert.match(read('great-view.js'), /q\.entry = \{ opens: q\.opens,/)
  assert.match(stone, /const entry = \{\n\s+opens, g,/)
})
test('Columns are told from walls', () => {
  assert.deepEqual(posts([[0, 0, 1, 1, 0, 6], [4, 0, 1, 1, 0, 6], [4, 0, 1.4, 1.4, 6, 8.5], [10, 0, 8, 1, 0, 6], [20, 0, 1, 1, 0, 1]]), [true, true, true, false, false])
  assert.deepEqual(posts([[0, 0, 1, 1, 0, 6], [1.1, 0, 1, 1, 0, 6], [2.2, 0, 1, 1, 0, 6]]), [false, false, false], 'a wall in pieces')
  for (const id of ['octavia', 'works', 'forumaugustus', 'forumtrajan', 'peace', 'roma', 'theatre', 'pantheon']) {
    const o = greats.find((q) => q.id === id)
    assert.ok(posts(o.boxes).filter(Boolean).length >= 12, id)
  }
})
test('The arm passes a column by, as he walks along; the column is still seen to be before him', () => {
  const row = solids(Array.from({ length: 9 }, (_, i) => ({ x: i * 4, z: 5, w: 1, d: 1, h: 6, post: true, ref: { i } })))
  for (let x = 0; x < 32; x += 0.1) for (const back of [5, 9]) {
    const him = { x, y: 1.55, z: 0 }, eye = { x, y: 4, z: back }
    assert.equal(reach(row, him, eye), 1)
    assert.equal(firstWall(row, him, eye), 1)
  }
  assert.equal(sightBlockers(row, { x: 4, y: 3, z: 9 }, [{ x: 4, y: 1.4, z: 0 }]).size, 1)
  assert.ok(POST.wide < 2)
})
test('Walking into a great building does not turn his picture round, and the lenses change over smoothly', () => {
  assert.match(view, /if \(!room\.landmark\?\.great\) \[yaw, pitch, zoom\] = arrival\(room\)/)
  const glide = new Function('T', view.match(/const A = new T\.Vector3\(\)[\s\S]*?\n  }\n/)[0] + 'return glide')
  return import('three').then((T) => {
    const run = glide(T), long = Number(view.match(/GLIDE = ([\d.]+)/)[1])
    for (const [a, b] of [[[0, 9, 34], [2, 1.5, 6]], [[20, 8, 20], [-5, 2, 4]], [[0, 9, 34], [0, 2, -7]]]) {
      const from = new T.Vector3(...a), to = new T.Vector3(...b), at = from.clone(), was = new T.Vector3()
      let least = 99, most = 0
      for (let t = 0; t <= 1.0001; t += 1 / 60 / long) {
        was.copy(at)
        run(from, to, smooth(0, 1, t), at)
        least = Math.min(least, at.length())
        most = Math.max(most, at.distanceTo(was) / was.length())
      }
      assert.ok(at.distanceTo(to) < 0.05)
      assert.ok(least > Math.min(from.length(), to.length()) - 0.01, 'never nearer to him than either')
      assert.ok(most < 0.12, `${most.toFixed(3)} of the distance in one frame`)
    }
  })
})
test('Its opening has a name of its own (a great building has `gives` already: what it holds is let go)', () => {
  assert.doesNotMatch(read('great-view.js'), /gives: \{ value/)
})
test('Near great buildings the lens neither jumps in or out nor swings round him or over his head at once, in a doorway either', () => {
  const [, slide] = view.match(/SLIDE = ([\d.]+)/), [, swing] = view.match(/SWING = ([\d.]+)/)
  assert.ok(+slide <= 3 && +swing <= 3)
  // (26 Dec: in a story played in the street it slides everywhere, not only beside the great ones.)
  assert.match(view, /along = court && lastCourt, stays = \(along \|\| \(PLAN && !!story\?\.here\)\) && inside === indoors\n/)
  assert.match(view, /T\.MathUtils\.clamp\(length2, before \* Math\.exp\(along \? -pace : -1\.6 \* pace\), before \* Math\.exp\(pace\)\)/)
})
test('In a shop the lens stays under the roof, however far he zooms out', () => {
  assert.match(view, /if \(room\?\.type === 'shop'\) eye\.y = Math\.min\(eye\.y, feetAt\(p\.x, p\.z\) \+ 3\.6\)/)
})
