// What the great buildings' full versions may hold together, by calculation: he walks from the Porta Capena through the whole Forum,
// up the Palatine and back. The three nearest always have their outsides within a few seconds, whatever was there before them; the
// allowance holds, but for what the buildings he may be about to enter ask for; and nothing comes and goes where he only walks up and down.
import test from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { readFile } from 'node:fs/promises'
if (process.env.GREAT_ROOM) {
  const ctx = new Proxy({}, { get: (t, k) => (k === 'measureText' ? () => ({ width: 10 }) : /create.*Gradient/.test(k) ? () => ({ addColorStop() {} }) : k === 'getImageData' ? (x, y, w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }) : k in t ? t[k] : () => {}), set: (t, k, v) => ((t[k] = v), true) })
  globalThis.document = { createElement: () => ({ getContext: () => ctx, style: {}, width: 1, height: 1 }), fonts: { load: async () => {}, add() {} } }
  const read = new Map()
  globalThis.fetch = async (url) => ({ ok: true, text: async () => read.get('' + url) || (read.set('' + url, await readFile(url, 'utf8')), read.get('' + url)) })
  const T = await import('three'), { greats, great, within, without } = await import('../great.js'), { route, sites, nearest } = await import('../world.js'), { elevation } = await import('../geography.js'), view = await import('../great-view.js')
  view.buildGreats(new T.Scene(), [], [], () => ({}))
  const bare = [], comings = []
  let most = 0, over = 0, gave = 0, had = new Set()
  const step = async (p) => {
    view.updateGreats({ x: p.x + 4, y: elevation(p.x, p.z) + 8, z: p.z + 6 }, p, 0.05)
    await new Promise((r) => setTimeout(r, 0))
  }
  const lacks = (p) => {
    const s = view.greatState(), all = greats.map((o, i) => { const [u, v] = within(o, p.x, p.z); return { o, b: s.buildings[i], d: Math.hypot(Math.max(0, Math.abs(u) - o.w / 2), Math.max(0, Math.abs(v - o.mid) - o.d / 2)) } })
    all.sort((a, b) => a.d - b.d)
    return all.slice(0, 3).filter(({ o, b, d }) => d < 200 && Object.keys(o.draw).some((k) => !o.inners.includes(k) && !o.fine?.includes(k) && !b.near.includes(k))).map((q) => q.o.id)
  }
  const look = (count) => {
    const s = view.greatState(), now = new Set(s.buildings.filter((b) => b.near.length).map((b) => b.id))
    most = Math.max(most, s.held)
    gave += s.gives
    over = Math.max(over, s.held - s.close - s.limit) // what those he is not about to enter hold beyond the allowance
    if (count) for (const id of new Set([...now, ...had])) if (now.has(id) !== had.has(id)) comings.push(id)
    had = now
  }
  if (process.env.GREAT_ROOM === 'edges') {
    // Over the edge of every walled building's plot and back, five metres each way, the camera behind him and turning: whatever stands around, seen or not, changes once at most.
    const lens = new T.PerspectiveCamera(50, 0.6, 0.1, 900), turns = [], full = new Map()
    let places = 0, turn = 0
    const go = async (p, mark) => {
      const y = elevation(p.x, p.z)
      lens.position.set(p.x + 12 * Math.sin(turn), y + 9, p.z + 12 * Math.cos(turn))
      lens.lookAt(p.x, y + 1.5, p.z)
      lens.updateMatrixWorld()
      view.updateGreats(lens.position, p, 0.05, 0, false, lens)
      await new Promise((r) => setImmediate(r))
      for (const [i, b] of view.greatState().buildings.entries()) {
        const m = b.mix[greats[i].outer] || 0, on = m > 0.95 ? 1 : m < 0.05 ? 0 : null
        if (on === null) continue
        if (mark && full.has(b.id) && full.get(b.id) !== on) mark.push(b.id)
        full.set(b.id, on)
      }
    }
    for (const o of greats.filter((o) => !o.arch && !o.airy)) for (const [u, v, du, dv] of [[0, o.mid + o.d / 2, 0, 1], [0, o.mid - o.d / 2, 0, 1], [o.w / 2, o.mid, 1, 0], [-o.w / 2, o.mid, 1, 0]]) {
      places++
      for (const from of [0, Math.PI / 2, Math.PI]) {
        const at = (n) => without(o, u + du * n, v + dv * n), mark = []
        for (let n = 0; n < 160; n++) (turn = o.yaw + from), await go(at(0))
        for (let n = 0; n < 240; n++) (turn = o.yaw + from + 0.3 * Math.sin(n / 40)), await go(at(5 * Math.sin(n / 12)), mark)
        const twice = [...new Set(mark.filter((id, i) => mark.indexOf(id) !== i))]
        if (twice.length) turns.push([o.id, Math.round(at(0).x), Math.round(at(0).z), ...twice])
      }
    }
    console.log('ROOM ' + JSON.stringify({ places, turns }))
    process.exit(0)
  }
  // Four seconds of 0.05 s at each stop, 12 m apart (he runs 5 or 6 m a second); then what still lacks its outside is noted.
  const by = [sites.curia, sites.saturn, sites.vesta, sites.palatine, sites.curia, nearest(without(great.colosseum, 0, great.colosseum.d / 2 + 6)), { x: 0, z: 3 }].map((q) => nearest(q.arrive || q))
  let p = nearest(without(great.circus, 0, great.circus.d / 2 + 6)), stops = 0
  const spots = []
  for (const to of by) {
    const way = route(p, to) || []
    for (let i = 0; i < way.length; i += 9) {
      p = way[i]
      for (let n = 0; n < 80; n++) await step(p), look()
      const l = lacks(p)
      if (l.length) bare.push([Math.round(p.x), Math.round(p.z), ...l])
      if (stops++ % 12 === 0) spots.push(p)
    }
    p = to
  }
  const ends = []
  for (const q of spots) { // up and down over ten metres, after a while to settle
    for (let n = 0; n < 500; n++) await step(q)
    look(), (comings.length = 0)
    for (let n = 0; n < 480; n++) await step({ x: q.x + 5 * Math.sin(n / 19), z: q.z }), look(true)
    const twice = [...new Set(comings.filter((id, i) => comings.indexOf(id) !== i))] // (once is only a border he has crossed)
    if (twice.length) ends.push([Math.round(q.x), Math.round(q.z), ...twice])
  }
  console.log('ROOM ' + JSON.stringify({ stops, bare, ends, gave, over: +(over / 1048576).toFixed(1), most: +(most / 1048576).toFixed(1), limit: view.greatState().limit / 1048576 }))
  process.exit(0)
}
const walk = (limit, how = '1') => JSON.parse(execFileSync(process.execPath, [new URL(import.meta.url).pathname], { env: { ...process.env, ROME_MAP: '2', GREAT_ROOM: how, NODE_TEST_CONTEXT: '', ...(limit && { GREAT_HELD: '' + limit }) }, maxBuffer: 1e8 }).toString().match(/ROOM (.*)/)[1])
const check = ({ stops, bare, ends, over }) => {
  assert.ok(stops > 80, stops + ' stops')
  assert.deepEqual(bare, [], 'in their distant version close by')
  assert.deepEqual(ends, [], 'coming and going on one spot')
  assert.ok(over <= 0, over + ' MB beyond the allowance')
}
test('the nearest great buildings are always there in full, within the allowance, and none comes and goes', () => {
  const q = walk()
  check(q)
  assert.ok(q.most < q.limit + 4, q.most + ' MB held of ' + q.limit) // (the allowance is great-view.js HELD; 4 MB more for what the building he is about to enter asks for)
  assert.equal(q.gave, 0, 'some had to go to their distant version: the allowance is too small for all there are') // (memory is better used than buildings gone coarse)
})
test('the same when there is far too little for all: the farthest give way', () => {
  const q = walk(24)
  check(q)
  assert.ok(q.gave > 0, 'nobody had to')
})
test('walking to and fro over the edge of a great building’s plot changes nothing around him twice', () => {
  const { places, turns } = walk(0, 'edges')
  assert.ok(places > 60, places + ' edges')
  assert.deepEqual(turns, [], 'coming and going')
})
