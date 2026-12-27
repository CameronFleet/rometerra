// The sunrise (sunrise.js) while the game loads: its count only rises and says 100 at Begin alone; and without it, or with
// anything wrong with it, the title and the start are as they were.
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import vm from 'node:vm'
const [text, page, turns, main] = await Promise.all(['sunrise.js', 'index.html', 'turns.js', 'main.js'].map((f) => readFile(new URL('../' + f, import.meta.url), 'utf8')))
const files = Object.fromEntries(Array.from({ length: 40 }, (_, i) => ['f' + i + '.js', 1000 + ((i * 7919) % 90000)])), list = { files, mb: 6, houses: 6178, greats: 72 }
// Just enough of a page. pictures: they come, or 'error', or 'empty'; decode: what a browser's does; broken: something in drawing goes wrong.
function stand({ search = '', withList = true, pictures = true, decode = () => Promise.resolve(), broken = false, first = () => {} } = {}) {
  let t = 0, tick = null, observer = null, seen = null
  const there = new Set(['#welcome', '#welcome #coming', '#coming']), log = []
  const document = { createElement: () => { const i = { naturalWidth: pictures === 'empty' ? 0 : 9, setAttribute: (k, v) => (v === 'data:x' || log.push('odd: ' + v), setTimeout(() => (pictures === 'error' ? i.onerror() : i.onload()))), decode }; return i }, body: { classList: { contains: (c) => c === 'opening' } }, querySelector: (q) => (q.split(', ').some((k) => there.has(k)) ? { textContent: '' } : null) }
  const g = {
    rome: { build: 'x' }, document, URL, URLSearchParams, console: { warn: (...a) => log.push(a.join(' ')) }, navigator: { onLine: true }, location: { href: 'https://r/', search },
    performance: { now: () => t, setResourceTimingBufferSize() {} }, localStorage: { getItem: () => null, setItem: (k, v) => (g.kept = v), removeItem: () => (g.kept = 'nothing') },
    setInterval: (f) => ((tick = f), 1), clearInterval: () => (tick = null), setTimeout, matchMedia: () => ({ matches: false }), getComputedStyle: () => { throw Error('no such thing') },
    PerformanceObserver: class { constructor(f) { observer = f } observe() {} disconnect() { observer = null } }, MutationObserver: class { constructor(f) { seen = f } observe() {} disconnect() { seen = null } },
  }
  const did = (g.did = [])
  g.easel = { show: (p) => did.push(p), creep() {}, finish: () => did.push('finish'), remove: () => did.push('gone') }
  first({ g, there })
  const code = broken ? text : text.replace('picture = draw(art)', 'picture = easel')
  assert.ok(broken || code !== text)
  vm.runInNewContext(withList ? code.replace('const LIST = null', 'const LIST = ' + JSON.stringify(list)).replace('const ART = null', "const ART = new Proxy({}, { get: () => 'data:x' })") : code, vm.createContext(g))
  return { g, there, log, on: () => !!tick, wait: (ms) => { for (const end = t + ms; t < end; ) (t += 200), tick?.() }, file: (f) => observer?.({ getEntries: () => [{ name: 'https://r/b/x/' + f, responseEnd: t, transferSize: 900 }] }), change: () => seen?.() }
}
const { Count, builtIn, roman } = stand().g.romeSunrise
function visit({ last, gap, kept, steps = last?.steps || 11500, jump = () => 1 }) {
  const c = new Count(list, last), seen = []
  let t = 40
  const look = () => seen.push(c.at(t))
  look()
  Object.keys(files).forEach((f, i) => { t += gap * jump(i); c.file(f, t, kept); look() })
  c.to('start', t); look()
  const { from, to, ms } = c.creep(t)
  assert.ok(from <= to && to < 0.99 && ms > 0)
  look(); assert.equal(seen.at(-1), from, 'the creep itself is never counted')
  t += 1600; c.to('city', t); look()
  for (let i = 0; i < steps; i += 40) { t += 100000 / steps; c.built(i); look() }
  return { c, seen, end: c.end(t), t }
}
const kinds = {
  'a first visit': { gap: 90 },
  'a first visit on a slow line': { gap: 900 },
  'a line that slows down and picks up': { gap: 90, jump: (i) => (i > 10 && i < 20 ? 30 : 1) },
  'everything kept from last time': { gap: 2, kept: true, last: { after: 5000, steps: 11000 } },
  'more steps than last time': { gap: 90, steps: 9000, last: { after: 5000, steps: 6000 } },
  'fewer steps than last time': { gap: 90, steps: 9000, last: { after: 5000, steps: 11000 } },
}
for (const [name, how] of Object.entries(kinds))
  test(name + ': only rises, and 100 is said at Begin alone', () => {
    const { c, seen, end, t } = visit(how)
    seen.forEach((p, i) => assert.ok(p >= (seen[i - 1] ?? 0) && p <= 0.99, i + ': ' + p))
    assert.ok(seen.at(-1) > 0.7, 'it does not stop far short: ' + seen.at(-1))
    assert.equal(c.at(t), 1)
    assert.equal(end.ms, t)
  })
test('a file counts once, one that is not on the list not at all; and what it says is true', () => {
  const c = new Count(list, null)
  assert.equal(c.words(), 'Fetching Rome. All 6 MB of it.')
  c.file('f3.js', 10); const got = c.got
  c.file('f3.js', 20); c.file('elsewhere.js', 30)
  assert.equal(c.got, got)
  for (const f in files) c.file(f, 6, true)
  assert.doesNotMatch(c.words(), /MB/) // (nothing was fetched)
  assert.equal(builtIn(8650), 'Rome, built in 9 seconds.'); assert.equal(builtIn(700), 'Rome, built in 1 second.')
  assert.equal(roman(64), 'LXIV'); assert.equal(roman(100), 'C')
})
const tidy = () => new Promise((r) => setTimeout(r, 5))
test('off, or without the build’s list: it does nothing at all', async () => {
  for (const how of [{ search: '?sunrise=0' }, { search: '?hour=11&sunrise=0' }, { withList: false }]) { const s = stand(how); await tidy(); assert.ok(!s.on()); assert.deepEqual(s.log, []) }
  assert.ok(stand({ search: '?hour=11' }).on())
})
test('its pictures missing, or a fault in the drawing: the old title stays, and nothing is thrown', async () => {
  for (const pictures of ['error', 'empty']) { const s = stand({ pictures }); await tidy(); assert.ok(!s.on()); assert.equal(s.g.did.at(-1), 'gone'); assert.deepEqual(s.log, []) }
  const f = stand({ broken: true }); await tidy()
  assert.match(f.log[0], /stays away: no such thing/); assert.ok(!f.on())
})
test('with Begin there, or a start that is being tried again, it no longer comes in', async () => {
  for (const first of [(s) => { s.there.add('#begin'); s.there.delete('#coming') }, (s) => { s.g.rome.asked = true }]) { const s = stand({ first }); await tidy(); assert.deepEqual(s.g.did, []); assert.ok(!s.on()) }
  const s = stand(); await tidy(); assert.ok(s.g.did.length && s.on())
})
test('a browser that will not unpack the pictures early still shows them', async () => {
  for (const decode of [() => Promise.reject(Error('EncodingError')), () => new Promise(() => {}), undefined]) { const s = stand({ decode }); await tidy(); assert.ok(s.on() && !s.g.did.includes('gone')); assert.deepEqual(s.log, []) }
})
test('late: it comes while a second or more is left, however many steps are done; and one bad visit does not keep it away for good', async () => {
  const at = async (steps, last) => { const s = stand({ first: ({ g }) => { g.rome.on = true; g.rome.steps = steps; if (last) g.localStorage.getItem = () => JSON.stringify(last) } }); await tidy(); return s }
  assert.ok((await at(9000)).on(), 'most steps, but not most of the time')
  const late = await at(11450); assert.ok(!late.on()); assert.deepEqual(late.g.did, []); assert.equal(late.g.kept, 'nothing')
  assert.ok((await at(3000, { after: 6900, steps: 300 })).on(), 'steps that were counted by half are not believed')
  assert.ok(!(await at(3000, { after: 900, steps: 11000 })).on(), 'a fast machine')
  // What 91399c40 could leave behind: half its steps were soon done, so it stayed away, and never put the number right.
  const low = await at(3000, { after: 6900, steps: 4000 }); assert.ok(low.on())
  low.g.rome.steps = 11500; low.there.add('#begin'); low.change(); assert.equal(JSON.parse(low.g.kept).steps, 11500)
})
test('at Begin it stops, and remembers how long this browser took', () => {
  const s = stand()
  for (const f in files) s.file(f)
  s.wait(1000); s.g.rome.on = true; s.g.rome.steps = 4000; s.wait(2000); s.g.rome.steps = 11000 // (since the last look)
  s.there.add('#begin'); s.change()
  assert.ok(!s.on()); assert.equal(JSON.parse(s.g.kept).steps, 11000); assert.deepEqual(s.g.did.slice(-2), [1, 'finish'])
})
test('inside the Threejsverse it says how far it is: files a fixed share, then the city and the first picture, only ever up, 1 when the world may come in', () => {
  const told = [], s = stand({ search: '?sunrise=0', first: ({ g }) => { g.verse = { progress: (k) => told.push(k) } } })
  for (const f in files) s.file(f)
  s.wait(300); assert.ok(told.at(-1) >= 0.3 && told.at(-1) < 0.35, 'all files are here')
  s.g.rome.on = true; s.g.rome.steps = 6000; s.wait(300); const half = told.at(-1); assert.ok(half > 0.3)
  s.g.rome.steps = 11500; s.wait(300); const city = told.at(-1); assert.ok(city > half && city < 0.99)
  s.g.rome.made = 1; s.wait(300); assert.equal(told.at(-1), 0.99)
  s.g.verse.game = {}; s.wait(300); assert.equal(told.at(-1), 1)
  told.forEach((k, i) => assert.ok(!i || k > told[i - 1])); assert.deepEqual(s.log, [])
})
test('the page: the title first, then the sunrise, which nothing waits for and whose faults start nothing again', () => {
  assert.ok(page.indexOf('id="coming"') < page.indexOf('<script async fetchpriority="high" src="sunrise.js"></script>') && page.indexOf('<script async fetchpriority="high" src="sunrise.js"></script>') < page.indexOf('<script src="city-data.js"'))
  const [, line] = page.match(/addEventListener\('error', (\(e\) => e\.error instanceof SyntaxError.*)\)\n/), tries = (e) => { let n = 0; new Function('rome', 'location', 'URL', 'return ' + line)({ again: () => n++ }, { href: 'https://r/' }, URL)({ error: new SyntaxError('x'), message: 'x', ...e }); return n }
  assert.equal(tries({ filename: 'https://r/b/x/sunrise.js' }), 0); assert.equal(tries({ filename: 'https://r/b/x/main.js' }), 1); assert.equal(tries({ filename: '', message: 'import' }), 1)
  assert.doesNotMatch(main, /sunrise/)
  assert.match(turns, /if \(q\.value !== 'pause' && globalThis\.rome\) rome\.steps = \(rome\.steps \|\| 0\) \+ 1/)
})
test('only transform and opacity move: those go on while the script is busy', () => {
  for (const [, body] of text.matchAll(/@keyframes \w+\s*\{((?:[^{}]*\{[^{}]*\})*)\}/g)) for (const [, rules] of body.matchAll(/\{([^{}]*)\}/g)) for (const rule of rules.split(';').filter(Boolean)) assert.match(rule.trim(), /^(transform|opacity):/)
})
// The city as a whole: Chrome once showed the town cut off in a straight line, mist with a hard edge and no temples (Cameron, 26 Dec 2026).
const css = text.match(/const CSS = `([^]*?)`\n/)[1], { gate, ROWS, BIG } = stand().g.romeSunrise, KEYS = [...'RAHEBCD']
test('nothing of the city is seen before all its pictures are there, whatever order they come in', () => {
  const orders = (l) => (l.length < 2 ? [l] : l.flatMap((x, i) => orders([...l.slice(0, i), ...l.slice(i + 1)]).map((r) => [x, ...r])))
  let n = 0
  for (const order of orders(KEYS)) for (const moods of [['night', 'dawn'], ['dawn', 'night']]) for (const pairs of [true, false]) {
    const names = pairs ? order.flatMap((k) => moods.map((m) => m + k)) : moods.flatMap((m) => order.map((k) => m + k))
    let open = 0
    const came = gate(names, () => open++)
    names.forEach((name, i) => { assert.equal(open, 0, names.slice(0, i).join(' ')); came(name); came(name) })
    assert.equal(open, 1); n++
  }
  assert.equal(n, 5040 * 4)
  // The mist and the sun lie in the same box, which is what stays away: only the open sky is there from the start.
  assert.match(css, /#dawn\.bare \.cam\{opacity:0\}/); assert.match(text, /root\.className = desk \? 'bare desk' : 'bare'/)
  const [, cam, after] = text.match(/<div class="cam">(.*?)<\/div><\/div><div class="veil low">(.*?)'\n/)
  for (const part of ['class="sun"', 'class="mist"', ...KEYS.map((k) => `id="l${k}"`)]) assert.ok(cam.includes(part) && !after.includes(part), part)
})
test('on a computer it stays far below what makes Chrome leave out squares', () => {
  const across = 2880, high = across * 0.56, points = KEYS.reduce((n, k) => n + 2 * across * high * (ROWS[k][1] - ROWS[k][0]), 0), mb = (points * 4) / 1048576
  assert.ok(mb < 120, Math.round(mb) + ' MB for the pictures')
  // Nothing as large as the window is left to be painted in squares: these are canvases of a few points.
  assert.match(css, /#dawn\.desk :is\(\.sky,\.veil,\.mist,\.rays\)\{background:none!important/)
})
test('the city reaches both sides of the window, at every width', () => {
  const [, wide, tall] = css.match(/orientation:landscape\)\{#dawn\{[^}]*--w:max\((\d+)vw,(\d+)vh\)/).map(Number), left = +css.match(/margin-left:calc\(var\(--w\)\*-(\.\d+)\)/)[1]
  for (let vw = 1000; vw <= 3840; vw += 20) for (let vh = 500; vh <= 1600; vh += 50) if (vw > vh) { const w = Math.max((wide * vw) / 100, (tall * vh) / 100), from = vw / 2 - left * w; assert.ok(from <= 0 && from + w >= vw, vw + ' x ' + vh + ': ' + Math.round(from) + ' to ' + Math.round(from + w)) }
})
test('the larger pictures: all there, no more than the small ones where the window is narrow, and only once those are up', async () => {
  const { stat } = await import('node:fs/promises'), { publicFiles } = await import('../files.js')
  let all = 0
  for (const m of ['night', 'dawn']) for (const k of KEYS) { const f = `assets/loading/wide/${m}-${k}.webp`; assert.ok(publicFiles.has(f), f); all += (await stat(new URL('../' + f, import.meta.url))).size }
  assert.ok(all < 700000, Math.round(all / 1000) + ' KB')
  assert.ok(BIG >= 1000)
  assert.equal(text.match(/assets\/loading\/wide/g).length, 1); assert.match(text, /if \(innerWidth < BIG \|\| larger\.on\) return/); assert.match(text, /classList\.remove\('bare'\)\n\s*if \(desk\) larger\(\)/)
})
test('the page’s small bar is gone before the count comes in over it', () => {
  const [, delay] = text.match(/\[T, (\d+)\]\]\) e\.animate\(\[\{ opacity: 0 \}/), [, gone] = text.match(/\[coming, (\d+)\]\]\) e\.animate\(\[\{ opacity: 1 \}/)
  assert.ok(+gone > 0 && +delay >= +gone)
})
