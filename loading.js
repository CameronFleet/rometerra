// The loading screen: how far the load really is (Count), and dawn over Rome, which stands for it (Dawn). A plain script,
// written into the page by build.js, so it is there before anything else is fetched. Nothing in it can stop the game: if
// it fails, the title comes as it always did.
;(() => {
  // The build says what the scripts weigh (rome.list: { files: { name: bytes as sent }, bytes, houses, greats }). Each file
  // counts once it is here. What comes after is counted by the steps the city is built in (turns.js), at the share of the
  // time each took when measured (CURVE), and by how long it took this phone last time.
  const LINES = {
    fetch: (l) => (l.mb ? `Fetching Rome. All ${l.mb} MB of it.` : 'Fetching Rome.'),
    kept: () => 'Rome is still here from last time.',
    start: () => 'Reading the plan of the city.',
    plan: () => 'Reading the plan of the city.',
    land: () => 'Raising the seven hills.',
    great: (l) => (l.greats ? `Raising ${l.greats} great buildings.` : 'Raising the great buildings.'),
    houses: (l) => (l.houses ? `Finding room for ${l.houses.toLocaleString('en-GB')} houses.` : 'Finding room for the houses.'),
    streets: () => 'Paving the streets.',
    people: () => 'Letting the citizens out.',
    ground: () => 'Sweeping the ground where you’ll stand.',
    light: () => 'First light.',
  }
  // Milliseconds after the last script is here, on the Mac this was measured on: only their proportions are used after the first visit.
  const AFTER = { start: 1600, plan: 90, city: 1800, ground: 390, light: 390 }, ORDER = ['fetch', 'start', 'plan', 'city', 'ground', 'light'],
    STEPS = 11053 // the city's, then; a visit remembers its own
  // [share of the steps, share of the time]: long steps are few, so steps alone would run ahead and then stand still.
  // (Measured 24 Dec 2026, two visits that agreed: ten thousand quick ones first, then the buildings, houses and streets.)
  const CURVE = [[0, 0], [0.02, 0.05], [0.05, 0.07], [0.1, 0.14], [0.6, 0.16], [0.7, 0.25], [0.8, 0.33], [0.9, 0.66], [0.95, 0.8], [0.995, 0.82], [1, 0.92]]
  const along = (k) => {
    for (let i = 1; i < CURVE.length; i++) if (k <= CURVE[i][0]) { const [a, b] = CURVE[i - 1], [c, d] = CURVE[i]; return b + ((d - b) * (k - a)) / (c - a || 1) }
    return 1
  }
  class Count {
    // last: { after, steps } of this browser's last visit, or nothing.
    constructor(list, last, now) {
      this.list = list || {}
      this.files = new Map(Object.entries(this.list.files || {}))
      this.total = [...this.files.values()].reduce((n, b) => n + b, 0)
      this.known = Object.values(AFTER).reduce((n, b) => n + b, 0)
      this.speed = last?.after > 100 && last.after < 300000 ? last.after / this.known : 1.6 // (a phone is slower than the Mac)
      this.steps = last?.steps > 5 ? last.steps : STEPS
      this.from = now
      this.got = this.step = this.city = this.more = this.shown = 0
      this.kept = this.heard = 0
      this.stage = 'fetch'
      this.line = 'fetch'
      this.news = now // when something last arrived
    }
    // A file is here. kept: it came from the browser's own store, not over the line.
    file(name, now, kept) {
      const size = this.files.get(name)
      if (size === undefined) return
      this.files.delete(name)
      this.got += size
      if (kept) this.kept += size
      this.news = now
      if (this.stage === 'fetch' && this.kept > this.total / 2) this.line = 'kept'
    }
    to(stage, now) {
      if (ORDER.indexOf(stage) <= ORDER.indexOf(this.stage)) return
      if (this.stage === 'fetch') this.fetched = now - this.from
      this.stage = stage
      this.within = 0
      if (stage !== 'city') this.line = stage
    }
    // One step of the city is built; the builder may say what comes next.
    built(what) {
      this.step++
      if (LINES[what]) this.line = what
      if (this.stage === 'city') this.within = along(Math.min(1, ++this.city / this.steps))
      else this.within = 1 - 1 / (1 + ++this.more / 15) // (the ground: how many steps depends on where he stands)
    }
    // 0 to 1, never back. 1 is only ever said by end().
    at(now) {
      if (this.ended) return 1
      const after = this.known * this.speed
      let p
      if (this.stage === 'fetch') {
        const f = this.total ? this.got / this.total : 0
        if (!f) return this.shown
        const whole = (now - this.from) / f // the time all of it will take, going by what has come
        p = (f * whole) / (whole + after)
      } else {
        let done = 0
        for (const k of ORDER.slice(1)) {
          if (k === this.stage) { done += AFTER[k] * (this.within || 0); break }
          done += AFTER[k]
        }
        p = (this.fetched + done * this.speed) / (this.fetched + after)
      }
      return (this.shown = Math.max(this.shown, Math.min(0.99, p)))
    }
    end(now) {
      if (this.ended) return this.ended
      this.shown = 1
      return (this.ended = { ms: now - this.from, after: now - this.from - (this.fetched || 0), steps: this.city })
    }
    // How far the bar may creep while the browser runs the scripts, when nothing here can be drawn: at the pace it was measured at,
    // and to nine tenths of that stage at most, so it never says more than is done by much, nor has to go back.
    creep(now) {
      const was = this.at(now), { stage, fetched } = this
      if (stage === 'fetch') (this.stage = 'start'), (this.fetched = now - this.from)
      this.within = 0.9
      const to = this.at(now), ms = 0.9 * AFTER.start * this.speed
      this.within = 0
      this.shown = was
      ;(this.stage = stage), (this.fetched = fetched)
      return { from: was, to, ms }
    }
    // Nothing has come for so long that he should hear of it.
    quiet(now) { return this.stage === 'fetch' && now - this.news > 12000 }
    words() { return LINES[this.line](this.list) }
  }
  const builtIn = (ms) => { const n = Math.max(1, Math.round(ms / 1000)); return `Rome, built in ${n} ${n === 1 ? 'second' : 'seconds'}.` }
  const roman = (n) => [[100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']].reduce((s, [v, c]) => { while (n >= v) (s += c), (n -= v); return s }, '')
  globalThis.romeLoading = { Count, builtIn, roman, LINES, along, start }

  // ---- on the page
  function start(Dawn) {
    const rome = globalThis.rome, now = () => performance.now(), KEY = 'rometerra.loading'
    let last = null
    try { last = JSON.parse(localStorage.getItem(KEY)) } catch {}
    const count = new Count(rome.list, last, 0) // (0: from the moment the page was asked for)
    const dawn = Dawn(), base = new URL('b/' + rome.build + '/', location.href).href
    let over = false, asked = ''
    // Five times a second at most: ten thousand steps can pass in a tenth of one, and an animation begun afresh each time never gets anywhere.
    let shown = -1e9
    const show = (must) => {
      if (over || (must !== true && now() - shown < 200)) return
      shown = now()
      if (creeps) (count.shown = Math.max(count.shown, creeps.from + (creeps.to - creeps.from) * Math.min(1, (shown - creeps.at) / creeps.ms))), (creeps = { ...creeps, to: 0, from: 0 }) // (from where it has crept to)
      dawn.show(count.at(shown), asked || count.words())
    }
    // The last scripts are on their way: the moment they are here the browser runs them all, and nothing can be drawn. So one
    // picture is drawn now with the bar on its way. (Watching is all this does: the scripts come and start as they always did.)
    let creeps = null
    const creep = () => {
      if (creeps || over || asked || count.stage !== 'fetch' || !count.total || count.got < 0.985 * count.total) return
      const c = (creeps = count.creep(now()))
      creeps.at = now()
      dawn.show(c.from, count.words()), dawn.creep(c)
    }
    const heard = (list) => { for (const r of list) if (r.name.startsWith(base)) count.file(r.name.slice(base.length).split('?')[0], r.responseEnd, r.transferSize === 0); if (!creeps) show(count.stage !== 'fetch'); creep() }
    let watch
    try { (watch = new PerformanceObserver((l) => heard(l.getEntries()))).observe({ type: 'resource', buffered: true }) } catch {}
    const trouble = () => {
      if (over || count.stage !== 'fetch') {
        if (asked && !over) (asked = ''), dawn.trouble(false), show(true)
        return stop()
      }
      const off = navigator.onLine === false, was = asked
      asked = off ? 'There is no connection. Rome is waiting.' : rome.asked ? 'Some of it got lost on the way. Fetching it again.' : count.quiet(now()) ? 'Nothing has arrived for a while. It may be your connection.' : ''
      if (asked !== was) dawn.trouble(!!asked), show(true)
    }
    const clock = setInterval(trouble, 1000), stop = () => {
      clearInterval(clock)
      removeEventListener('offline', trouble)
      removeEventListener('online', trouble)
    }
    addEventListener('offline', trouble)
    addEventListener('online', trouble)
    show(true)
    return (rome.load = {
      count,
      to(stage) { count.to(stage, now()); if (asked) (asked = ''), dawn.trouble(false); show(true) },
      built(what) { count.built(what); show() },
      // Begin is there. The picture stays behind it until the city can be seen, or he begins.
      done() {
        if (over) return
        const end = count.end(now())
        over = true
        stop()
        watch?.disconnect()
        try { localStorage.setItem(KEY, JSON.stringify({ after: Math.round(end.after), steps: end.steps })) } catch {}
        dawn.show(1, builtIn(end.ms))
        dawn.finish(end.ms, () => !document.body.classList.contains('unseen') || !document.body.classList.contains('opening'))
      },
      // It can't go on (no WebGL): out of the way of what is said instead.
      drop() { over = true; stop(); watch?.disconnect(); dawn.remove() },
    })
  }
})()
