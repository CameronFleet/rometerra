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
  const AFTER = { plan: 300, city: 3000, ground: 400, light: 500 }, ORDER = ['fetch', 'plan', 'city', 'ground', 'light']
  // [share of the steps, share of the time]: long steps are few, so steps alone would run ahead and then stand still.
  const CURVE = [[0, 0], [1, 1]]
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
      this.steps = last?.steps > 5 ? last.steps : 0
      this.from = now
      this.got = this.done = this.step = this.shown = 0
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
      if (stage === 'plan' || stage === 'ground' || stage === 'light') this.line = stage
    }
    // One step of the city is built; the builder may say what comes next.
    built(what) {
      this.step++
      if (LINES[what]) this.line = what
      // A first visit doesn't know how many steps there are to be: it never claims the last tenth before the city is done.
      const k = this.steps ? Math.min(1, this.step / this.steps) : 1 - 1 / (1 + this.step / 30)
      this.within = Math.max(this.within || 0, Math.min(this.steps ? 1 : 0.9, along(k)))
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
      return (this.ended = { ms: now - this.from, after: now - this.from - (this.fetched || 0), steps: this.step })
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
    const show = () => over || dawn.show(count.at(now()), asked || count.words())
    const heard = (list) => { for (const r of list) if (r.name.startsWith(base)) count.file(r.name.slice(base.length).split('?')[0], r.responseEnd, r.transferSize === 0) ; show() }
    let watch
    try { (watch = new PerformanceObserver((l) => heard(l.getEntries()))).observe({ type: 'resource', buffered: true }) } catch {}
    const trouble = () => {
      if (over || count.stage !== 'fetch') return stop()
      const off = navigator.onLine === false, was = asked
      asked = off ? 'There is no connection. Rome is waiting.' : count.quiet(now()) ? 'Nothing has arrived for a while. It may be your connection.' : ''
      if (asked !== was) dawn.trouble(!!asked), show()
    }
    const clock = setInterval(trouble, 1000), stop = () => clearInterval(clock)
    addEventListener('offline', trouble)
    addEventListener('online', trouble)
    show()
    return (rome.load = {
      count,
      to(stage) { count.to(stage, now()); if (asked) (asked = ''), dawn.trouble(false); show() },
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
