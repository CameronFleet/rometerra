// Sunrise over Rome while the game loads, with the true count. It only watches: the title in the page (index.html) and the way
// the game is fetched are the same without it. It comes in once this file is here and its pictures can be drawn, and only while there
// is still something to wait for. Anything wrong with it, and the old title stays or comes back.
// Off: ?sunrise=0 for one visit; SUNRISE=0 node build.js for good.
;(() => {
  const HERE = globalThis.document?.currentScript?.src // this file's own address, in its build's folder: the wide pictures lie beside it
  const LIST = null // build.js: { files: { name: bytes as sent }, mb, houses, greats }
  const ART = null // build.js: its pictures, { nightA: 'data:…' }, so that one request brings all of it (assets/loading/)
  const CSS = `#dawn{position:fixed;inset:0;z-index:3;overflow:hidden;background:#0d1024;contain:strict;--w:max(100vw,102vh);--h:calc(var(--w)*.56);--b:8vh;--climb:.4}
#dawn *{position:absolute}
#dawn .sky,#dawn .cam,#dawn .veil{inset:0}
#dawn .n{background:linear-gradient(#0a0e22,#161c3e 34%,#33305c 52%,#5b3f60 64%,#2a2036 78%)}
#dawn .d{background:linear-gradient(#27396b,#6d6390 22%,#c98078 40%,#ffb066 54%,#ffd890 63%,#e8a26a 76%);opacity:0}
#dawn .stars{inset:0 0 45%;background:radial-gradient(circle at 12% 18%,#fff 0 .8px,#0000 1.4px),radial-gradient(circle at 31% 62%,#ffeecf 0 .7px,#0000 1.3px),radial-gradient(circle at 58% 9%,#fff 0 .7px,#0000 1.2px),radial-gradient(circle at 79% 41%,#dfe6ff 0 1px,#0000 1.6px),radial-gradient(circle at 92% 77%,#fff 0 .6px,#0000 1.2px);background-size:173px 149px,211px 187px,139px 163px,257px 229px,191px 131px;opacity:.75}
#dawn .cam{transform-origin:54% 60%}
#dawn .city{left:50%;bottom:var(--b);width:var(--w);height:var(--h);margin-left:calc(var(--w)*-.485)}
#dawn .sun{left:55%;top:31%;width:0;height:0;transform:translateY(calc(var(--h)*.2));opacity:.25}
#dawn .sun b{width:calc(var(--w)*.075);aspect-ratio:1;translate:-50% -50%;border-radius:50%;background:radial-gradient(#fffbe6 55%,#ffe3a0 66%,#ffc36a00 71%)}
#dawn .sun u{width:calc(var(--w)*.95);aspect-ratio:1;translate:-50% -50%;border-radius:50%;background:radial-gradient(#fff0b8d0,#ffc87890 9%,#ff9a5a55 24%,#ff7a4a22 45%,#ff7a4a00 68%)}
#dawn .rays{width:calc(var(--w)*1.5);aspect-ratio:1;translate:-50% -50%;opacity:0;background:repeating-conic-gradient(from 4deg,#ffe2a000 0 7deg,#ffe2a03c 10deg,#ffe2a000 13deg 19deg,#ffe2a026 22deg,#ffe2a000 25deg 31deg);-webkit-mask:radial-gradient(#000 5%,#0000 62%);mask:radial-gradient(#000 5%,#0000 62%)}
#dawn .lay,#dawn .lay>*{inset:0;width:100%;height:100%}
#dawn .lay>*+*{opacity:0}
#dawn.bare .cam{opacity:0}
#dawn canvas{left:0;top:0;width:100%;height:100%}
#dawn.desk :is(.sky,.veil,.mist,.rays){background:none!important;-webkit-mask:none!important;mask:none!important}
#dawn .lay.off{opacity:0}
#dawn .under{inset:92% 0 -60vh;background:#1b1520}
#dawn .mist{left:-30%;width:160%;height:26%;background:radial-gradient(closest-side at 22% 60%,#8d86b080,#8d86b000),radial-gradient(closest-side at 55% 45%,#8d86b070,#8d86b000),radial-gradient(closest-side at 83% 65%,#8d86b080,#8d86b000);animation:drift 26s ease-in-out infinite alternate}
#dawn .mist.g{background:radial-gradient(closest-side at 20% 55%,#ffd59a99,#ffd59a00),radial-gradient(closest-side at 50% 60%,#ffd59a88,#ffd59a00),radial-gradient(closest-side at 80% 50%,#ffd59a99,#ffd59a00);opacity:0;animation-duration:19s}
#dawn .flock{left:44%;top:58%}
#dawn .bird{opacity:0}
#dawn .go .bird{animation:fly 5.5s cubic-bezier(.3,.1,.6,1) var(--t) both}
#dawn .bird i{width:calc(var(--s)*9px);height:calc(var(--s)*5px);background:#2a1a24;animation:flap .34s ease-in-out infinite alternate}
#dawn .bird i:first-child{right:0;clip-path:polygon(100% 100%,0 0,72% 38%);transform-origin:100% 100%}
#dawn .bird i:last-child{left:0;clip-path:polygon(0 100%,100% 0,28% 38%);transform-origin:0 100%}
#dawn .veil{background:linear-gradient(#0b0d1ecc,#0b0d1e00 34%,#14101400 77%,#1611149e 86%,#161412 92%)}
#dawn .veil.low{background:linear-gradient(#14101400 58%,#161114cc 80%,#161412)}
#dawn .flash{inset:-10%;background:radial-gradient(circle at 54% 42%,#fff6d8,#ffd993 34%,#ffb565 80%);opacity:0}
#welcome.sunrise{background:none}
#welcome.sunrise .arrival{position:relative}
#welcome .was{position:absolute;inset:0;z-index:-1;pointer-events:none}
#welcome.sunrise #slow{visibility:hidden}
#tally{position:absolute;left:50%;bottom:0;translate:-50%;pointer-events:none;width:min(78vw,330px,100%);font:400 15px/1.35 Georgia,serif;color:#f3e6c8;text-align:center;text-shadow:0 1px 6px #000}
#tally .num{display:flex;justify-content:center;align-items:baseline;gap:12px;font:400 34px/1 Cinzel,Georgia,serif;color:#ffdf9e;letter-spacing:2px}
#tally .num span{font:15px/1 Georgia,serif;letter-spacing:.5px;color:#f3e6c8;min-width:2.6em;text-align:left}
#tally .road{position:relative;height:3px;margin:13px 0 12px;border-radius:2px;background:#f3e6c833;overflow:hidden}
#tally .road i{position:absolute;inset:0;border-radius:2px;background:linear-gradient(90deg,#a8552a,#ffd88a);transform:translateX(-100%)}
#tally p{margin:0 auto;min-height:2.7em;font-size:15px;color:inherit}
@keyframes drift{to{transform:translateX(9%)}}
@keyframes flap{to{transform:scaleY(-.55)}}
@keyframes fly{0%{transform:none;opacity:0}10%{opacity:1}85%{opacity:.9}to{transform:translate(var(--x),var(--y)) scale(.45);opacity:0}}
@media (orientation:landscape){#dawn{--climb:.235;--w:max(104vw,150vh);--b:min(0px,calc(100vh - var(--h) - 2vh))}}
#welcome.arrived .arrival{animation:arrive .7s ease-out both}
@keyframes arrive{from{opacity:0}}
#dawn.leaves{pointer-events:none}
@media (prefers-reduced-motion:reduce){#dawn *,#tally *,#welcome.arrived .arrival{animation:none!important;transition:none!important}#dawn .flock,#dawn .rays{display:none}}
#welcome .mast{position:relative}
#built{position:absolute;left:50%;top:100%;translate:-50%;width:max-content;max-width:90vw;margin:14px 0 0;font:15px/1.35 Georgia,serif;color:#fff3d1;text-shadow:0 1px 6px #000}
#tally::before{content:'';position:absolute;inset:-34px -40px -26px;z-index:-1;background:radial-gradient(closest-side,#120d0bd9,#120d0b99 55%,#120d0b00)}
#tally .num{text-shadow:0 0 3px #120d0b,0 2px 10px #120d0b}
body.opening > #dawn{display:block!important}
#tally .num :is(b,span){position:relative;font-weight:400;line-height:1.2}
#tally .num.creeps :is(b,span){color:transparent;text-shadow:none;clip-path:inset(0 -2em)}
#tally .num i{position:absolute;top:0;font-style:normal;white-space:nowrap;text-shadow:0 0 3px #120d0b}
#tally .num b i{right:0;text-align:right;color:#ffdf9e}
#tally .num span i{left:0;color:#f3e6c8}
#welcome.sunrise.arrived{background:linear-gradient(#120d0b00 48%,#120d0bb8 64%,#120d0be0 84%,#161412)}
#dawn #lR{top:-2.6%}`
  const PICTURE = '<div class="sky n"></div><div class="sky d"></div><div class="stars"></div><div class="cam"><div class="city"><div class="sun"><div class="rays"></div><u></u><b></b></div><div class="lay" id="lR"></div><div class="mist" style="top:26%"></div><div class="lay off" id="lA"></div><div class="lay" id="lH"></div><div class="lay off" id="lE"></div><div class="lay off" id="lB"></div><div class="mist" style="top:47%;animation-delay:-9s"></div><div class="mist g" style="top:42%"></div><div class="lay off" id="lC"></div><div class="flock"></div><div class="mist" style="top:68%;animation-delay:-17s"></div><div class="mist g" style="top:66%;animation-delay:-7s"></div><div class="under"></div><div class="lay" id="lD"></div></div></div><div class="veil low"></div><div class="veil"></div><div class="flash"></div>'
  const LINES = {
    fetch: (l) => (l.mb ? `Fetching Rome. All ${l.mb} MB of it.` : 'Fetching Rome.'),
    kept: () => 'Rome is still here from last time.',
    start: () => 'Reading the plan of the city.',
    land: () => 'Raising the seven hills.',
    great: (l) => (l.greats ? `Raising ${l.greats} great buildings.` : 'Raising the great buildings.'),
    houses: (l) => (l.houses ? `Finding room for ${l.houses.toLocaleString('en-GB')} houses.` : 'Finding room for the houses.'),
    streets: () => 'Paving the streets.',
    light: () => 'First light.',
  }
  // Milliseconds from the last script's coming until Begin, on the Mac this was measured on; after the first visit a browser goes by its own.
  // (light: the shaders and shapes of the first picture, first-look.js.)
  const AFTER = { start: 1700, city: 2392, light: 208 }, ORDER = ['fetch', 'start', 'city', 'light'], STEPS = 11500
  // [share of the steps (turns.js counts them), share of the time]: long steps are few, so steps alone would run ahead and then stand still.
  const CURVE = [[0, 0], [0.02, 0.05], [0.05, 0.07], [0.1, 0.14], [0.6, 0.16], [0.7, 0.25], [0.8, 0.33], [0.9, 0.66], [0.95, 0.8], [0.995, 0.82], [1, 0.92]]
  const along = (k) => {
    for (let i = 1; i < CURVE.length; i++) if (k <= CURVE[i][0]) { const [a, b] = CURVE[i - 1], [c, d] = CURVE[i]; return b + ((d - b) * (k - a)) / (c - a || 1) }
    return 1
  }
  const SAYS = [[0.05, 'land'], [0.8, 'great'], [0.95, 'houses'], [0.995, 'streets'], [9, 'light']] // (roughly: up to which share of the steps)
  // Nothing of the city is shown before all of it is there: every layer ends in a straight edge that the ones before it cover, and the
  // mist lies between them. open() is called once, when the last of the names has come, in whatever order they do.
  const gate = (names, open) => { const out = new Set(names); return (name) => out.delete(name) && !out.size && open() }
  // On a computer the picture is drawn into canvases no bigger than it is, and only the rows that can be seen: [from, to] of its height.
  // As plain layers, two pictures of the whole window each, it took more than half a gigabyte on a wide sharp screen, and Chrome left
  // out squares of it (Cameron, 26 Dec 2026: the town cut off in a straight line, no temples).
  const ROWS = { R: [0.2, 0.6], A: [0.27, 0.48], H: [0.38, 1], E: [0.37, 0.66], B: [0.11, 0.88], C: [0.5, 1], D: [0.68, 1] }
  const BIG = 1000 // from this width of window on, the same pictures are fetched larger, when the small ones are up
  class Count {
    // last: { after, steps } of this browser's last visit, or nothing.
    constructor(list, last) {
      this.list = list
      this.files = new Map(Object.entries(list.files))
      this.total = [...this.files.values()].reduce((n, b) => n + b, 0)
      this.known = AFTER.start + AFTER.city + AFTER.light
      this.speed = last?.after > 100 && last.after < 300000 ? last.after / this.known : 1.6 // (a phone is slower than the Mac)
      this.steps = last?.steps > STEPS / 2 ? last.steps : STEPS // (less was a visit counted by half)
      this.got = this.kept = this.done = this.within = this.shown = this.fetched = 0
      this.stage = 'fetch'
    }
    // A file is here. kept: it came from the browser's own store, not over the line.
    file(name, now, kept) {
      const size = this.files.get(name)
      if (size === undefined) return
      this.files.delete(name)
      this.got += size
      if (kept) this.kept += size
    }
    to(stage, now) {
      if (ORDER.indexOf(stage) <= ORDER.indexOf(this.stage)) return
      if (this.stage === 'fetch') this.fetched = now
      this.stage = stage
      this.within = 0
    }
    // So many steps of the city are built.
    built(steps) {
      this.done = steps
      if (this.stage === 'light') return
      this.within = along(Math.min(1, steps / this.steps)) / 0.92 // (the curve leaves the last 0.08 to the light)
    }
    // 0 to 1, never back. 1 is only ever said by end().
    at(now) {
      if (this.ended) return 1
      const after = this.known * this.speed
      let p
      if (this.stage === 'fetch') {
        const f = this.total ? this.got / this.total : 0
        if (!f) return this.shown
        const whole = now / f // the time all of it will take, going by what has come
        p = now / (whole + after)
      } else p = (this.fetched + this.gone() * this.speed) / (this.fetched + after)
      return (this.shown = Math.max(this.shown, Math.min(0.99, p)))
    }
    // What is done since the last script came, in milliseconds of the Mac it was measured on.
    gone() {
      const n = ORDER.indexOf(this.stage)
      return n < 1 ? 0 : ORDER.slice(1, n).reduce((sum, k) => sum + AFTER[k], 0) + AFTER[this.stage] * this.within
    }
    // Milliseconds until Begin, about, from here on.
    left() {
      return (this.known - this.gone()) * this.speed
    }
    // What the game says of itself (rome.on: the scripts run; steps: turns.js; made: how much of the first picture is ready, 0 to 1).
    look(rome, now) {
      if (this.stage === 'fetch' && this.got >= 0.999 * this.total) this.to('start', now)
      if (rome.on && this.stage !== 'light') this.to('city', now), this.built(rome.steps || 0)
      if (rome.made !== undefined) this.to('light', now), (this.within = Math.min(1, rome.made))
    }
    end(now) {
      this.shown = 1
      return (this.ended ??= { ms: now, after: now - this.fetched, steps: this.done })
    }
    // How far the bar may creep while the browser runs the scripts, when nothing here can be drawn: at the pace it was measured at,
    // and to nine tenths of that stage at most, so it never says more than is done by much, nor has to go back.
    creep(now) {
      const from = this.at(now), { stage, fetched } = this
      if (stage === 'fetch') (this.stage = 'start'), (this.fetched = now)
      this.within = 0.9
      const to = this.at(now)
      this.within = 0
      this.shown = from
      ;(this.stage = stage), (this.fetched = fetched)
      return { from, to, ms: 0.9 * AFTER.start * this.speed, at: now }
    }
    words() {
      const k = this.done / this.steps
      return LINES[this.stage === 'fetch' ? (this.kept > this.total / 2 ? 'kept' : 'fetch') : this.stage === 'start' || this.stage === 'light' ? this.stage : SAYS.find(([to]) => k < to)[1]](this.list)
    }
  }
  const builtIn = (ms) => { const n = Math.max(1, Math.round(ms / 1000)); return `Rome, built in ${n} ${n === 1 ? 'second' : 'seconds'}.` }
  const roman = (n) => [[100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']].reduce((s, [v, c]) => { while (n >= v) (s += c), (n -= v); return s }, '')
  globalThis.romeSunrise = { Count, builtIn, roman, LINES, gate, ROWS, BIG }

  const $ = (s) => document.querySelector(s), rome = globalThis.rome, now = () => performance.now(), KEY = 'rometerra.loading'
  const home = () => new URL('b/' + rome.build + '/', location.href).href
  // How far the game is, for a world that has it inside (verse.progress, 0 to 1, never back): each time it has gone up by a hundredth.
  // The files are a fixed share of it, so whoever has them all from before starts there. 1 is the moment the world may come in (verse.join).
  // It goes on whatever becomes of the screen below.
  if (LIST && rome && globalThis.verse?.progress) {
    const FILES = 0.3, far = new Count(LIST), from = home()
    const files = new PerformanceObserver((l) => { for (const r of l.getEntries()) if (r.name.startsWith(from)) far.file(r.name.slice(from.length).split('?')[0], r.responseEnd, r.transferSize === 0) })
    files.observe({ type: 'resource', buffered: true })
    let told = 0
    const tick = setInterval(() => {
      far.look(rome, now())
      const k = verse.game ? 1 : Math.min(0.99, FILES * (far.total ? far.got / far.total : 0) + (1 - FILES) * (far.gone() / far.known))
      if (k < 1 && k - told < 0.01) return
      told = rome.progress = Math.max(told, k)
      verse.progress(told)
      if (told === 1) clearInterval(tick), files.disconnect()
    }, 200)
  }
  // (Inside another page's world nobody sees this page while it loads: its fourteen pictures would only lie there, 100 MB unpacked.)
  if (!LIST || !ART || !rome || globalThis.verse || /[?&]sunrise=0(&|$)/.test(location.search) || navigator.connection?.saveData) return
  let picture = null, over = false, clock = 0, watch = null, eyes = null
  // It goes, and leaves the page as it found it.
  const away = () => {
    over = true
    clearInterval(clock)
    watch?.disconnect()
    eyes?.disconnect()
    picture?.remove()
    picture = null
  }
  // Nothing here is worth an error in the game.
  const safe = (f) => (...a) => {
    try { return f(...a) } catch (e) {
      console.warn('The sunrise stays away:', e?.message)
      try { away() } catch {}
    }
  }
  const wanted = () => !over && !rome.asked && $('#welcome #coming') && !$('#begin, #sorry') && document.body.classList.contains('opening')
  let last = null
  try { last = JSON.parse(localStorage.getItem(KEY)) } catch {}
  const count = new Count(LIST, last), base = home()
  let asked = '', shown = -1e9, creeps = null
  const show = (must) => {
    if (over || (must !== true && now() - shown < 200)) return
    shown = now()
    if (creeps) (count.shown = Math.max(count.shown, creeps.from + (creeps.to - creeps.from) * Math.min(1, (shown - creeps.at) / creeps.ms))), (creeps = { ...creeps, to: 0, from: 0 }) // (from where it has crept to)
    picture?.show(count.at(shown), asked || count.words())
  }
  // The last scripts are on their way: the moment they are here the browser runs them all, and nothing can be drawn. So one
  // picture is drawn now with the bar on its way.
  const creep = () => {
    if (!picture || creeps || asked || count.stage !== 'fetch' || count.got < 0.985 * count.total) return
    creeps = count.creep(now())
    picture.show(creeps.from, count.words())
    picture.creep(creeps)
  }
  const heard = safe((list) => {
    for (const r of list) if (r.name.startsWith(base)) count.file(r.name.slice(base.length).split('?')[0], r.responseEnd, r.transferSize === 0)
    if (!creeps) show()
    creep()
  })
  // Five times a second: the game says nothing to this screen; it looks (rome.on: the scripts run; rome.steps: turns.js).
  const look = safe(() => {
    if (over) return
    const t = now()
    count.look(rome, t)
    const was = asked
    asked = $('#slow')?.textContent || (count.stage !== 'fetch' ? '' : navigator.onLine === false ? 'There is no connection. Rome is waiting.' : '')
    if (!creeps || asked !== was || count.stage === 'city' || count.stage === 'light') show(asked !== was)
  })
  // Begin has been written into the title, or something else that has to be said.
  const changed = safe(() => {
    if (over) return
    if ($('#sorry') || (!$('#begin') && !$('#coming'))) return away()
    if (!$('#begin')) return
    if (rome.on) count.built(rome.steps || 0) // (the last look may have been long ago)
    const end = count.end(now())
    over = true
    clearInterval(clock)
    watch?.disconnect()
    eyes?.disconnect()
    try { localStorage.setItem(KEY, JSON.stringify({ after: Math.round(end.after), steps: end.steps })) } catch {}
    picture?.show(1, builtIn(end.ms))
    picture?.finish(end.ms)
  })
  safe(() => {
    if (!/[?&]stats=1(&|$)/.test(location.search)) performance.setResourceTimingBufferSize?.(251) // (it comes on top of the 250 a browser keeps: rome.again() goes by those)
    ;(watch = new PerformanceObserver((l) => heard(l.getEntries()))).observe({ type: 'resource', buffered: true })
    eyes = new MutationObserver(changed)
    eyes.observe($('#welcome'), { childList: true, subtree: true })
    eyes.observe(document.body, { childList: true })
    clock = setInterval(look, 200)
  })()
  if (over) return
  const art = {}
  for (const k of 'RAHEBCD')
    for (const m of ['night', 'dawn']) {
      const i = (art[m + k] = document.createElement('img'))
      i.alt = ''
      i.onerror = () => over || away() // (a browser that can't show it: the old title comes back)
      i.onload = () => (i.naturalWidth ? picture?.came?.(m + k) : i.onerror())
      i.setAttribute('src', ART[m + k])
      i.decode?.().catch(() => {}) // (unpacked early, if it likes: iPhones may refuse this for pictures they can show)
    }
  // At once, while the pictures are still being unpacked: with all scripts kept from last time, there is hardly a moment
  // between two of them, and then none for seconds.
  safe(() => {
    if (!wanted()) return away()
    look()
    if (count.left() < 1000) { // too late to be worth it: the old title stays, and what was remembered is not trusted a second time
      try { localStorage.removeItem(KEY) } catch {}
      return away()
    }
    picture = draw(art)
    look()
    show(true)
  })()

  // The picture that stands for the load. show(p): 0 to 1, never backwards. Only transform and opacity change, by transitions
  // that run on without the script, which is busy building the city.
  function draw(art) {
    const still = matchMedia('(prefers-reduced-motion:reduce)').matches
    let welcome = $('#welcome'), strips = [], gone = false
    const before = getComputedStyle(welcome).backgroundImage, coming = $('#coming'), seal = welcome.querySelector('.mast img')
    const style = document.createElement('style'), T = document.createElement('div')
    let root = document.createElement('div')
    const put = (e, id, html) => ((e.id = id), (e.innerHTML = html), e)
    style.textContent = CSS
    put(root, 'dawn', PICTURE).setAttribute('aria-hidden', 'true')
    put(T, 'tally', '<div class="num"><b></b><span></span></div><div class="road"><i></i></div><p></p>')
    for (const [k, v] of Object.entries({ role: 'progressbar', 'aria-label': 'Loading Rome', 'aria-valuemin': 0, 'aria-valuemax': 100, 'aria-valuenow': 0 })) T.setAttribute(k, v)
    const $d = (s) => root.querySelector(s), all = (s) => [...root.querySelectorAll(s)]
    const ease = 'cubic-bezier(.2,.6,.4,1)', smooth = (a, b, p) => { const k = Math.min(1, Math.max(0, (p - a) / (b - a))); return k * k * (3 - 2 * k) }
    const names = Object.keys(art), desk = matchMedia('(min-width:1000px),(hover:hover) and (pointer:fine)').matches, stop = new AbortController()
    root.className = desk ? 'bare desk' : 'bare'
    const canvas = (w, h, paint) => { const c = document.createElement('canvas'); (c.width = w), (c.height = h); paint?.(c.getContext('2d'), w, h); return c }
    const holds = {} // on a computer: name -> what holds its canvas, and fades
    for (const k of 'RAHEBCD') for (const m of ['night', 'dawn']) $d('#l' + k).append(desk ? (holds[m + k] = document.createElement('div')) : art[m + k])
    const lies = (c, k) => { const [a, b] = ROWS[k]; c.style.cssText = `top:${a * 100}%;height:${(b - a) * 100}%`; return c }
    const up = gate(names, () => {
      root.classList.remove('bare')
      if (desk) larger(), addEventListener('resize', larger)
    })
    const came = safe((name) => {
      if (gone) return
      if (!desk) return up(name)
      // (Drawn at once, unpacked or not: the next moment the browser may be running the scripts, and then for seconds nothing can be.)
      const i = art[name], k = name.at(-1), [a, b] = ROWS[k], w = i.naturalWidth, h = i.naturalHeight, y = Math.round(a * h)
      if (!holds[name].firstChild) holds[name].append(lies(canvas(w, Math.round(b * h) - y, (c) => c.drawImage(i, 0, -y)), k))
      up(name)
    })
    // The same pictures larger. If one doesn't come, the small one stays.
    async function larger() {
      if (innerWidth < BIG || larger.on) return
      larger.on = true
      const asked = [...'CHRAEDB'].flatMap((k) => ['night', 'dawn'].map((m) => [m, k, fetch(new URL(`assets/loading/wide/${m}-${k}.webp`, HERE), { signal: stop.signal }).then((r) => r.blob())]))
      for (const [, , file] of asked) file.catch(() => {})
      for (const [m, k, file] of asked) { // (one at a time, so that the bar goes on moving)
        try {
          const all = await createImageBitmap(await file)
          if (gone) return all.close()
          const y = Math.round(ROWS[k][0] * all.height), c = canvas(all.width, Math.round(ROWS[k][1] * all.height) - y, (q) => q.drawImage(all, 0, -y))
          all.close()
          const small = holds[m + k].firstChild
          holds[m + k].append(lies(c, k)) // (over the small one, which goes when this has surely been drawn)
          setTimeout(() => small?.remove(), 500)
        } catch { if (gone) return }
      }
    }
    if (desk) soft()
    // What is only colour running into colour: a few points of it, drawn out over the window.
    function soft() {
      const fade = (e, stops) => e.append(canvas(2, 512, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); for (const [at, colour] of stops) g.addColorStop(at, colour); c.fillStyle = g; c.fillRect(0, 0, w, h) }))
      fade($d('.n'), [[0, '#0a0e22'], [0.34, '#161c3e'], [0.52, '#33305c'], [0.64, '#5b3f60'], [0.78, '#2a2036']])
      fade($d('.d'), [[0, '#27396b'], [0.22, '#6d6390'], [0.4, '#c98078'], [0.54, '#ffb066'], [0.63, '#ffd890'], [0.76, '#e8a26a']])
      fade($d('.veil:not(.low)'), [[0, '#0b0d1ecc'], [0.34, '#0b0d1e00'], [0.3401, '#14101400'], [0.77, '#14101400'], [0.86, '#1611149e'], [0.92, '#161412']])
      fade($d('.low'), [[0, '#14101400'], [0.58, '#14101400'], [0.8, '#161114cc'], [1, '#161412']])
      for (const e of all('.mist')) {
        const g = e.classList.contains('g'), rgb = g ? '#ffd59a' : '#8d86b0'
        e.append(canvas(480, 64, (c, w, h) => {
          for (const [x, y, a] of g ? [[0.2, 0.55, '99'], [0.5, 0.6, '88'], [0.8, 0.5, '99']] : [[0.22, 0.6, '80'], [0.55, 0.45, '70'], [0.83, 0.65, '80']]) {
            c.setTransform(Math.min(x, 1 - x) * w, 0, 0, Math.min(y, 1 - y) * h, x * w, y * h)
            const q = c.createRadialGradient(0, 0, 0, 0, 0, 1); q.addColorStop(0, rgb + a); q.addColorStop(1, rgb + '00')
            c.fillStyle = q; c.fillRect(-1, -1, 2, 2)
          }
        }))
      }
      $d('.rays').append(canvas(768, 768, (c, w) => {
        const g = c.createConicGradient(((4 - 90) * Math.PI) / 180, w / 2, w / 2), q = c.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w * 0.7071)
        for (let from = 0; from < 360; from += 31) for (const [d, a] of [[0, '00'], [7, '00'], [10, '3c'], [13, '00'], [19, '00'], [22, '26'], [25, '00']]) if (from + d <= 360) g.addColorStop((from + d) / 360, '#ffe2a0' + a)
        c.fillStyle = g; c.fillRect(0, 0, w, w)
        q.addColorStop(0.05, '#000'); q.addColorStop(0.62, '#0000')
        c.globalCompositeOperation = 'destination-in'; c.fillStyle = q; c.fillRect(0, 0, w, w)
      }))
    }
    // The title's own shade, as a layer that can fade.
    const shade = () => { const e = document.createElement('div'); e.className = 'was'; e.style.background = before; welcome.prepend(e); return e }
    // Nothing of it stays: no picture, no layer, and nothing that still holds one. (An animation that has ended and keeps its last
    // picture holds what it moved.)
    const remove = () => {
      if (gone) return
      gone = true
      welcome.classList.remove('sunrise', 'arrived')
      for (const e of welcome.querySelectorAll('.was')) e.remove()
      stop.abort()
      removeEventListener('resize', larger)
      for (const i of Object.values(art)) i.removeAttribute('src')
      for (const c of all('canvas')) c.width = 0
      const held = [...strips.splice(0), ...(root.getAnimations?.({ subtree: true }) ?? []), ...(coming.getAnimations?.() ?? [])]
      root.remove()
      T.remove()
      for (const a of held) a.cancel()
      if (!document.body.classList.contains('opening') || !$('#begin')) $('#built')?.remove(), style.remove()
    }
    let r = 5
    const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647
    $d('.flock').innerHTML = Array.from({ length: 13 }, (_, i) => `<div class="bird" style="left:${rnd() * 70 - 30}px;top:${rnd() * 26}px;--s:${(0.8 + rnd() * 0.9).toFixed(2)};--t:${(rnd() * 1.1).toFixed(2)}s;--x:${Math.round(90 + rnd() * 210) * (i % 5 ? 1 : -1)}px;--y:${Math.round(-190 - rnd() * 190)}px"><i style="animation-delay:-${(i * 0.07).toFixed(2)}s"></i><i style="animation-delay:-${(i * 0.07).toFixed(2)}s"></i></div>`).join('')
    // when each rises, how far from below (share of its height), when the light reaches it, how it drifts as the lens climbs
    const LAY = { R: [-1, 0, 0, 0.25, 0.75, 0], A: [0.04, 0.26, 24, 0.4, 0.8, 0.6], H: [-1, 0, 0, 0.45, 0.88, 0.9], C: [0.24, 0.5, 34, 0.62, 0.97, 2.4], E: [0.46, 0.7, 30, 0.6, 0.93, 1.1], B: [0.66, 0.9, 46, 0.7, 0.96, 1.5], D: [-1, 0, 0, 0.72, 1, 6] }
    const set = (e, o, ms, how = ease) => { for (const k in o) if (e.style[k] !== o[k]) { e.style.transition = `transform ${ms}ms ${how},opacity ${ms}ms linear`; e.style[k] = o[k] } }
    let last = -1, said
    const whole = (p) => Math.floor(p * 100 + 1e-6)
    // The picture at p, reached in ms.
    function picture(p, ms, how) {
      for (const L in LAY) {
        const [a, b, from, l0, l1, drift] = LAY[L], k = smooth(a, b, p), e = $d('#l' + L)
        set(e, { transform: `translateY(${((1 - k) * from + p * drift).toFixed(2)}%)`, opacity: String(Math.min(1, k * 2.5)) }, ms, how)
        set(e.children[1], { opacity: smooth(l0, l1, p).toFixed(3) }, ms, how)
      }
      set($d('.sky.d'), { opacity: smooth(0.1, 0.85, p).toFixed(3) }, ms, how)
      set($d('.low'), { opacity: (1 - smooth(0.7, 1, p)).toFixed(3) }, ms, how)
      set($d('.stars'), { opacity: (0.75 * (1 - smooth(0.1, 0.5, p))).toFixed(3) }, ms, how)
      set($d('.sun'), { transform: `translateY(calc(var(--h)*(.2 - var(--climb)*${p.toFixed(4)})))`, opacity: (0.25 + 0.75 * smooth(0, 0.5, p)).toFixed(3) }, ms, how)
      set($d('.rays'), { opacity: smooth(0.55, 1, p).toFixed(3) }, ms, how)
      for (const m of all('.mist')) set(m, { opacity: (m.classList.contains('g') ? smooth(0.4, 0.9, p) * 0.9 : 1 - smooth(0.35, 0.85, p)).toFixed(3) }, ms, how)
      set($d('.cam'), { transform: `scale(${(1 + 0.07 * p).toFixed(4)})` }, ms, how)
      if (!still && p > 0.6) $d('.flock').classList.add('go')
    }
    // All in place, unseen; at night, for eased in the sun would first sink from where the page had it. Then the one fades into the other.
    try {
      const old = shade()
      document.head.append(style)
      welcome.classList.add('sunrise')
      welcome.querySelector('.arrival').append(T)
      welcome.before(root)
      picture(still ? 1 : 0, 0)
      root.offsetWidth
      const how = { duration: still ? 300 : 700, easing: 'ease-out', fill: 'both' }
      // The page's own small bar lies where the words come: it goes first, and only then the count comes in.
      for (const [e, delay] of [[root, 0], [T, 200]]) e.animate([{ opacity: 0 }, { opacity: 1 }], { ...how, delay, fill: 'backwards' })
      for (const [e, duration] of [[old, how.duration], [coming, 200]]) e.animate([{ opacity: 1 }, { opacity: 0 }], { ...how, duration })
    } catch (e) { remove(); throw e }
    return {
      came,
      show(p, words, ms = 900) {
        p = Math.max(last, Math.min(1, p))
        if (p === last && words === said) return
        last = p
        said = words
        T.querySelector('.num').classList.remove('creeps')
        for (const a of strips.splice(0)) a.cancel()
        for (const i of T.querySelectorAll('.num i')) i.remove()
        picture(still ? 1 : p, still ? 0 : ms)
        const n = whole(p)
        T.querySelector('b').textContent = roman(n) || 'N'; T.querySelector('span').textContent = n + '%'
        set(T.querySelector('.road i'), { transform: `translateX(${(p * 100 - 100).toFixed(2)}%)` }, Math.min(ms, 300))
        T.setAttribute('aria-valuenow', n)
        T.setAttribute('aria-valuetext', n + '%. ' + (words || ''))
        if (words) T.querySelector('p').textContent = words
      },
      // On its way for `ms` without the script: the picture, the line, and the number as a strip of all it will be, moved along.
      creep({ from, to, ms }) {
        const a = whole(from), b = whole(to), n = b - a
        if (still || n < 1) return
        picture(to, ms, 'linear')
        set(T.querySelector('.road i'), { transform: `translateX(${(to * 100 - 100).toFixed(2)}%)` }, ms, 'linear')
        const share = (k) => Math.min(1, Math.max(0, ((a + k) / 100 - from) / (to - from))) // when it turns to its k-th number
        const steps = []
        for (let k = 0; k <= n; k++) {
          const transform = `translateY(${-k * 1.2}em)`
          steps.push({ transform, offset: k ? share(k) : 0 }, { transform, offset: k < n ? Math.max(k ? share(k) : 0, share(k + 1) - 0.0001) : 1 })
        }
        for (const [e, say] of [[T.querySelector('b'), (v) => roman(v) || 'N'], [T.querySelector('span'), (v) => v + '%']]) {
          const strip = document.createElement('i')
          strip.innerHTML = Array.from({ length: n + 1 }, (_, k) => say(a + k)).join('<br>')
          e.append(strip)
          strips.push(strip.animate(steps, { duration: ms, fill: 'both' }))
        }
        T.querySelector('.num').classList.add('creeps')
      },
      remove,
      // Begin is there (main.js has written it). The picture stays behind it until the city can be seen: then the light
      // breaks over the roofs, and the game's own picture is what is left when it goes. After a short load, a plain fade.
      finish(ms) {
        root.classList.add('leaves')
        welcome.classList.add('arrived')
        welcome.querySelector('.mast img')?.replaceWith(seal) // (main.js has written the title anew: without this the seal is fetched again, and the name jumps)
        // (Said over the picture; it takes no room, so the title doesn't move.)
        const built = document.createElement('p')
        built.id = 'built'
        built.role = 'status'
        built.textContent = said
        welcome.querySelector('.mast').append(built)
        const go = (e, k, o) => e && e.animate(k, { fill: 'both', ...o }), from = performance.now(), begun = () => !document.body.classList.contains('opening')
        const leave = () => {
          go(built, [{ opacity: 1 }, { opacity: 0 }], { duration: 700, delay: still || ms < 2500 ? 1200 : 700 }).onfinish = () => built.remove()
          const plain = still || begun() || ms < 2500, long = plain ? 350 : 700
          go(shade(), [{ opacity: 0 }, { opacity: 1 }], { duration: long, delay: plain ? 0 : 400 })
          if (plain) {
            go(root, [{ opacity: 1 }, { opacity: 0 }], { duration: long })
            return setTimeout(remove, 400)
          }
          go($d('.flash'), [{ opacity: 0 }, { opacity: 0.92, offset: 0.42 }, { opacity: 0.92, offset: 0.5 }, { opacity: 0 }], { duration: 2200, easing: 'ease-in-out' })
          go($d('.sun u'), [{ transform: 'none' }, { transform: 'scale(2.6)' }], { duration: 1000, easing: 'ease-in' })
          go($d('.cam'), [{ transform: 'scale(1.07)' }, { transform: 'scale(1.32)' }], { duration: 1150, easing: 'ease-in' })
          for (const q of ['.cam', '.sky.n', '.sky.d', '.veil:not(.low)']) go($d(q), [{ opacity: 1 }, { opacity: 0 }], { duration: 160, delay: 960 })
          go(root, [{ backgroundColor: '#0d1024' }, { backgroundColor: '#0d102400' }], { duration: 1, delay: 1000 })
          setTimeout(remove, 2300)
        }
        const seen = () => begun() || (!document.body.classList.contains('unseen') && (ms < 2500 || performance.now() - from > 900))
        const wait = safe(() => gone || (seen() ? leave() : setTimeout(wait, 60)))
        $('#begin').addEventListener('click', () => setTimeout(() => begun() && remove()))
        wait()
      },
    }
  }
})()
