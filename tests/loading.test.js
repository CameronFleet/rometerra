// The count behind the loading screen (loading.js): it only rises, says 100 at Begin and not before, and notices when nothing comes.
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import vm from 'node:vm'
const text = await readFile(new URL('../loading.js', import.meta.url), 'utf8')
vm.runInThisContext(text)
const { Count, builtIn, roman } = globalThis.romeLoading
const files = Object.fromEntries(Array.from({ length: 40 }, (_, i) => ['f' + i + '.js', 1000 + ((i * 7919) % 90000)]))
const list = { files, mb: 6, houses: 6178, greats: 72 }
// (last: 2,600 ms of reading, in which nothing can be shown, are one leap)
function visit({ last, gap, kept, steps = last?.steps || 11053, jump = () => 1 }) {
  const c = new Count(list, last, 0), seen = []
  let t = 40
  const look = () => seen.push(c.at(t))
  look()
  Object.keys(files).forEach((f, i) => { t += gap * jump(i); c.file(f, t, kept); look() })
  c.to('start', t); look()
  const { from, to, ms } = c.creep(t)
  assert.ok(from <= to && to < 0.99 && ms > 0)
  t += 1600
  look(); assert.equal(seen.at(-1), from, 'the creep itself is never counted')
  for (const [stage, ms] of [['plan', 90], ['city', 0]]) { c.to(stage, t); look(); t += ms }
  for (let i = 0; i < steps; i++) { t += 2000 / steps; c.built(i === 50 ? 'houses' : undefined); look() }
  for (const stage of ['ground', 'light']) { c.to(stage, t); look(); t += 400 }
  look()
  const end = c.end(t)
  return { c, seen, end, t }
}
const kinds = {
  'a first visit': { gap: 90 },
  'a first visit on a slow line': { gap: 900 },
  'a line that slows down and picks up': { gap: 90, jump: (i) => (i > 10 && i < 20 ? 30 : 1) },
  'everything kept from last time': { gap: 2, kept: true, last: { after: 5000, steps: 11000 } },
  'more steps than last time': { gap: 90, steps: 9000, last: { after: 5000, steps: 4500 } },
  'fewer steps than last time': { gap: 90, steps: 9000, last: { after: 5000, steps: 20000 } },
}
for (const [name, how] of Object.entries(kinds))
  test(name + ': only rises, and 100 is said at Begin alone', () => {
    const { c, seen, end, t } = visit(how)
    seen.forEach((p, i) => assert.ok(p >= (seen[i - 1] ?? 0) && p <= 0.99, i + ': ' + p))
    assert.ok(seen.at(-1) > 0.8, 'it does not stop far short: ' + seen.at(-1))
    assert.equal(c.at(t), 1)
    assert.equal(end.ms, t)
  })
test('it is even: no part of a usual visit stands still or leaps', () => {
  const { seen } = visit({ gap: 90, last: { after: 5000, steps: 11053 } })
  assert.ok(seen.reduce((m, p, i) => Math.max(m, p - (seen[i - 1] ?? 0)), 0) < 0.3)
})
test('a file counts once, and one that is not on the list not at all', () => {
  const c = new Count(list, null, 0)
  c.file('f3.js', 10); const got = c.got
  c.file('f3.js', 20); c.file('elsewhere.js', 30)
  assert.equal(c.got, got)
})
test('nothing arriving is noticed while it is fetching, and never while the city is built', () => {
  const c = new Count(list, null, 0)
  c.file('f1.js', 500)
  assert.ok(!c.quiet(9000)); assert.ok(c.quiet(13000))
  c.file('f2.js', 13500); assert.ok(!c.quiet(14000))
  c.to('plan', 15000); assert.ok(!c.quiet(90000))
})
test('without a list it still ends', () => {
  const c = new Count(null, null, 0)
  assert.equal(c.at(500), 0); c.to('city', 900); c.built(); assert.ok(c.at(1000) > 0); c.end(2000); assert.equal(c.at(2000), 1)
})
test('what it says is true', () => {
  const { c } = visit({ gap: 2, kept: true })
  const d = new Count(list, null, 0)
  assert.equal(d.words(), 'Fetching Rome. All 6 MB of it.')
  d.file('f1.js', 5, true); for (const f in files) d.file(f, 6, true)
  assert.doesNotMatch(d.words(), /MB/) // (nothing was fetched)
  assert.match(c.words(), /First light/)
  assert.equal(builtIn(8650), 'Rome, built in 9 seconds.'); assert.equal(builtIn(700), 'Rome, built in 1 second.')
  assert.equal(roman(64), 'LXIV'); assert.equal(roman(100), 'C')
})
// ---- the page and the build
const [page, dawn, css, main] = await Promise.all(['index.html', 'dawn.js', 'loading.css', 'main.js'].map((f) => readFile(new URL('../' + f, import.meta.url), 'utf8')))
test('the picture comes before every script of the game, and says how far it is to a screen reader', () => {
  assert.ok(page.indexOf('id="dawn"') < page.indexOf('loading.js') && page.indexOf('dawn.js') < page.indexOf('<script src="city-data.js"'))
  assert.match(page, /id="tally" role="progressbar"[^>]*aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"/)
  assert.match(dawn, /aria-valuenow/)
})
test('only transform and opacity move: those go on while the script is busy', () => {
  for (const [, body] of css.matchAll(/@keyframes \w+\s*\{((?:[^{}]*\{[^{}]*\})*)\}/g)) for (const [, rules] of body.matchAll(/\{([^{}]*)\}/g)) for (const rule of rules.split(';').filter(Boolean)) assert.match(rule.trim(), /^(transform|opacity):/)
})
test('100 is said once the first picture is drawn, and the stages come in their order', () => {
  const at = ["load?.to('plan')", 'await loadBaked()', "load?.to('city')", "load?.to('ground')", "load?.to('light')", 'id="begin"', 'loop(performance.now())\ncanvas', 'load?.done()'].map((s) => (assert.ok(main.includes(s), s), main.indexOf(s)))
  assert.deepEqual(at, [...at].sort((a, b) => a - b))
})
test('the list holds what main.js needs from the start, each file once, and nothing fetched later', async () => {
  const { loadList } = await import('../tools/load-list.js')
  const files = new Map(Object.entries({ 'main.js': "import { a } from './a.js'\nimport './b.js'\nconst x = () => import('./later.js')", 'a.js': "export * from './b.js'\nexport const a = 1", 'b.js': '1', 'later.js': '2' }).map(([k, v]) => [k, Buffer.from(v)]))
  assert.deepEqual(Object.keys(loadList(files, ['main.js'])).sort(), ['a.js', 'b.js', 'main.js'])
})
// ---- a page made of nothing but what the screen needs, for what happens when files come, and when they don't
function stand() {
  let t = 0, tick = null, observer = null
  const say = [], on = {}
  const nav = { onLine: true }
  const g = { rome: { build: 'x', list }, performance: { now: () => t }, localStorage: { getItem: () => null, setItem: (k, v) => (g.kept = v) }, location: { href: 'https://r/' }, navigator: nav, URL, console, setInterval: (f) => ((tick = f), 1), clearInterval: () => (tick = null), addEventListener: (k, f) => (on[k] = f), removeEventListener: (k, f) => on[k] === f && delete on[k], document: { body: { classList: { contains: () => false } } }, PerformanceObserver: class { constructor(f) { observer = f } observe() {} disconnect() { observer = null } } }
  vm.runInNewContext(text, vm.createContext(g))
  const view = { show: (p, words) => say.push([p, words]), trouble: (is) => (view.bad = is), finish: () => (view.finished = true), remove: () => (view.removed = true), creep: (c) => (view.crept = c) }
  const load = g.romeLoading.start(() => view)
  return { g, load, view, say, nav, on, wait: (ms) => { for (const end = t + ms; t < end; ) (t += 1000), tick?.() }, file: (f) => observer?.({ getEntries: () => [{ name: 'https://r/b/x/' + f, responseEnd: t, transferSize: 900 }] }), last: () => say.at(-1) }
}
test('a file that never comes: it says so and offers another try, and never reaches 100', () => {
  const s = stand()
  for (const f of Object.keys(files).slice(0, 39)) s.file(f)
  s.wait(20000)
  assert.ok(s.view.bad); assert.match(s.last()[1], /Nothing has arrived/); assert.ok(s.last()[0] < 1)
  s.file(Object.keys(files)[39]); s.wait(1000)
  assert.ok(!s.view.bad, 'and takes it back when it comes after all'); assert.doesNotMatch(s.last()[1], /Nothing/)
})
test('with the last scripts on their way the bar goes on by itself, and is never set back', () => {
  const s = stand(), all = Object.keys(files)
  for (const f of all) { s.file(f); if (s.view.crept) break }
  const { from, to, ms } = s.view.crept
  assert.ok(to > from && ms > 0 && s.last()[0] <= from + 1e-9)
  // The last one is stuck after all: it says so, from where the bar has got to.
  s.wait(20000)
  assert.ok(s.view.bad); assert.ok(s.last()[0] >= to - 1e-9 && s.last()[0] < 1)
})
test('no connection is said at once', () => {
  const s = stand()
  s.nav.onLine = false; s.on.offline()
  assert.ok(s.view.bad); assert.match(s.last()[1], /no connection/)
})
test('at Begin: 100, the true time, and what it remembers for next time', () => {
  const s = stand()
  for (const f in files) s.file(f)
  s.wait(3000); for (const k of ['plan', 'city', 'ground', 'light']) s.load.to(k), s.load.built()
  s.wait(5000); s.load.done(); s.load.done()
  assert.deepEqual(s.last(), [1, 'Rome, built in 8 seconds.']); assert.ok(s.view.finished)
  assert.deepEqual(JSON.parse(s.g.kept), { after: 5000, steps: 1 })
})
test('once Begin is there nothing listens or watches any more', () => {
  const s = stand()
  assert.deepEqual(Object.keys(s.on).sort(), ['offline', 'online'])
  s.load.done()
  assert.deepEqual(Object.keys(s.on), [])
  const n = s.say.length
  s.wait(20000); s.file('a.js')
  assert.equal(s.say.length, n)
})
test('the title\'s rule that hides everything else does not hide the picture', () => {
  assert.match(css, /body\.opening > #dawn\s*\{\s*display:\s*block\s*!important/)
  assert.match(css, /body\.opening > #sorry\s*\{\s*display:\s*grid\s*!important/) // (nor what is said when it won't load)
})
test('ten thousand steps at once are a few pictures, not ten thousand', () => {
  const s = stand()
  for (const f in files) s.file(f)
  s.load.to('plan'); s.load.to('city')
  const n = s.say.length
  for (let i = 0; i < 10000; i++) s.load.built()
  assert.ok(s.say.length - n < 3, String(s.say.length - n))
})
test('when the block is over the bar is past where it crept to, so it never goes back', () => {
  for (const last of [undefined, { after: 900, steps: 11053 }, { after: 40000, steps: 11053 }]) {
    const c = new Count(list, last, 0)
    let t = 40
    for (const f in files) c.file(f, (t += 90))
    c.to('start', t)
    const { to } = c.creep(t)
    c.to('plan', t + 300)
    assert.ok(c.at(t + 300) >= to, c.at(t + 300) + ' < ' + to)
  }
})
