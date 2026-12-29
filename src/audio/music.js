// The score. Two ways to hear it: Ambient (the default), where the music follows the place and the moment, or a song picked in
// the Music tab, which loops until he picks another. What there is to play is in music/music.json, which the page
// gets as music-list.js (files.js); a new batch needs no code here.
//
//   A piece: { id, title, line, where: ['street'], song: { file, seconds }, and for Ambient one of
//     loop: [from, to], layers: [{ id, file }], bar, roll, rollLead   layers of one length that start together; only their loudness moves
//     passes: [files], every, lead                                    the same tune played several ways, one after another
//   song may also be { passes: [0, 1], end: { file, seconds } }     the piece's own passes in that order, then an ending
//     phases: [3 files], loop, bar                                  Cacus: a layer more for each of his phases
//     laps: [3 files], loop, bar, lead, ready, gear, finish          the race: see racing()
//   or once: { file, seconds }, answer                              a short one: see tell()
//     plays, rest: [from, to]                                         so many times, then so many seconds of only the city }
//
// Ambient pieces are unpacked (a minute is some 20 MB), so never more than two at a time: the one that plays and the one that fades.
// Songs are streamed. Nothing is asked for before the first tap, nor while
// the sound or the music is off (audio.js music()). Without the files, or a page left open over a release, it is quiet. All of it goes through the game's one mixer (audio.js) with a loudness of its own.
export const musicOn = (s) => s.music !== false
export const musicVolume = (s) => s.musicVolume ?? s.volume
export const FADE = 3, // from one place's music to the next
  WAIT = 5, // he has to stay that long first: a doorway changes nothing
  FIGHT = 0.5 // a fight does not wait
const phone = () => { try { return matchMedia('(pointer: coarse)').matches } catch { return false } }
const KEEP = phone() ? 44e6 : 72e6 // bytes unpacked: a pass of the street (20 MB), a bout (24) and a race (23); on a phone no more than two of them
const SLOW = 40 // seconds: a file that hasn't come by then isn't coming
const num = (n) => Number.isFinite(n) && n >= 0
// What music.json says, without the entries this build can't play.
export function pieces(json) {
  const list = Array.isArray(json?.pieces) ? json.pieces : Array.isArray(json) ? json : []
  const file = (p) => (typeof p === 'string' ? p : p?.file)
  return list
    .map((q) => (q?.passes ? { ...q, passes: q.passes.map(file).filter(Boolean) } : q?.phases ? { ...q, layers: q.phases.map((l, i) => ({ id: 'phase' + (i + 1), file: file(l) })) } : q))
    .filter((q) => q && typeof q.id === 'string' && typeof q.title === 'string' && (singable(q) || ambient(q) || q.once?.file || q.laps?.length))
}
export const singable = (q) => !!q?.song?.file || !!(q?.song?.end?.file && q.every > 0 && q.song.passes?.length && q.song.passes.every((k) => q.passes?.[k]))
export const songLength = (q) => (q.song.file ? q.song.seconds : q.song.passes.length * q.every + (q.song.end.seconds || 0))
export const ambient = (q) => (q.passes?.length && q.every > 0) || (q.layers?.length && num(q.loop?.[0]) && q.loop[1] > q.loop[0])
// The pieces for a place: all that have its closest word. where: its words, the closest first ('ostia-dusk', then 'ostia'); a word without music is silence.
export function piecesFor(list, where) {
  for (const w of where) {
    const some = list.filter((q) => q.where?.includes(w) && ambient(q))
    if (some.length) return some
  }
  return []
}
// The next pass: the first one first, never the same twice running.
export function nextPass(n, last, random = Math.random) {
  if (last == null || n < 2) return 0
  const k = Math.floor(random() * (n - 1))
  return k < last ? k : k + 1
}
// The first bar line at least `ahead` seconds from now.
export const barLine = (t0, bar, now, ahead) => t0 + Math.max(0, Math.ceil((now + ahead - t0) / bar - 1e-6)) * bar
// Which of the race's three goes with lap n: each a tone higher than the one before. The last lap always has the last.
export const lapMusic = (n, of) => (n >= of && of > 1 ? 2 : of > 3 ? (n <= 2 ? 0 : n >= of - 1 ? 2 : 1) : n <= 1 ? 0 : 1)
const URGENT = ['bout', 'fight', 'race', 'cacus'] // these don't wait
// The crowd: in when they are warm, out when they have cooled. The gap between the two keeps it from flickering.
export const warm = (was, k) => (was ? k > 0.4 : k >= 0.58)

// The recordings lie in one folder all releases share, /music/, each with its hash in its name (build.js); from source it is music/ itself.
export function jukebox({ audio, s, changed = () => {}, load = () => import('../../music-list.js').then((m) => m.default), get = (file) => fetch(new URL('/music/' + file, import.meta.url), { signal: AbortSignal.timeout?.(SLOW * 1000) }), random = Math.random }) {
  let list = null,
    asking = null,
    askAgain = 0,
    picked = '',
    trouble = '',
    song = null, // { el, gain }, or { tape, gain } when it is put together from its passes
    now = null, // the Ambient piece that plays
    old = null, // the one that fades
    wish = null,
    since = 0,
    resting = null, // { ids, until }: the pieces of a place rest together
    heard = [], // what played, the last one last: pieces of the same place take turns
    floor = null, // the place's music and the songs go through it: lower while a short one plays
    R = null, // the race
    failed = {} // piece or short one → { n, until }: what didn't load is asked for again after 1, 2, 4 and 8 minutes, then no more
  const packed = new Map(), // file → promise of its buffer, the one asked for last at the end
    sizes = new Map() // and its bytes, once it is unpacked
  let using = new Set() // what plays or comes next
  const fail = (id) => {
    const n = (failed[id]?.n || 0) + 1
    failed[id] = { n, until: n > 4 ? Infinity : Date.now() + 60000 * 2 ** (n - 1) }
  }
  const lost = (id) => failed[id]?.until > Date.now()
  function ask(t = 0) {
    if (list || asking || t < askAgain) return asking || Promise.resolve(list)
    return (asking = load()
      .then((j) => (list = pieces(j)))
      .catch(() => ((askAgain = t + 60), null))
      .finally(() => ((asking = null), changed())))
  }
  const buffer = (ctx, file) => {
    if (!packed.has(file)) packed.set(file, get(file).then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(Error(r.status)))).then((b) => ctx.decodeAudioData(b)).then((b) => (sizes.set(file, (b.length || 0) * (b.numberOfChannels || 0) * 4), b)))
    else {
      const b = packed.get(file)
      packed.delete(file)
      packed.set(file, b)
    }
    return packed.get(file)
  }
  function tidy() {
    using = new Set([now, old, R, song?.tape].flatMap((q) => (q ? [...q.files] : [])))
    for (const f of shorts) using.add(f)
    // What was heard last stays unpacked, up to KEEP: from the street to a bout and back the same ones play again, and each unpacked afresh
    // would lie about until the browser clears up, which in a page this big it seldom does.
    let all = 0
    for (const f of packed.keys()) all += sizes.get(f) || 0
    for (const f of [...packed.keys()]) {
      if (all <= KEEP) break
      if (using.has(f) || !sizes.has(f)) continue
      all -= sizes.get(f)
      packed.delete(f)
      sizes.delete(f)
    }
  }
  const shorts = new Set() // files of the short ones that play or are about to
  const under = (m) => {
    if (floor?.ctx !== m.ctx) (floor = { ctx: m.ctx, g: gain(m, 1) }), floor.g.connect(m.out)
    return floor.g
  }
  const gain = (m, v) => {
    const g = m.ctx.createGain()
    g.gain.value = v
    return g
  }
  const ramp = (p, ctx, v, secs, at = ctx.currentTime) => {
    p.cancelScheduledValues(at)
    p.setTargetAtTime(v, at, Math.max(0.005, secs / 4))
  }
  function play(m, g, buf, at, from = 0, loop = null) {
    const n = m.ctx.createBufferSource()
    n.buffer = buf
    if (loop) (n.loop = true), ([n.loopStart, n.loopEnd] = loop)
    n.connect(g)
    // Over: it lets go of its music at once (a minute is some 20 MB, and the browser is in no hurry to clear up).
    n.onended = () => {
      n.over = true
      n.disconnect()
      n.buffer = null
      n.after?.()
    }
    n.start(at, from)
    return n
  }
  // Stops these and takes `out` away once they have ended, not before: cut off from the speakers a node is never played to
  // its end, so it never ends, and the browser keeps it and its music for as long as the page is open (38 MB a bout, 24 Dec 2026).
  function finish(nodes, out) {
    const live = nodes.filter((n) => !n.over)
    if (!live.length) return out()
    for (const n of live) {
      n.after = () => live.every((q) => q.over) && out()
      try {
        n.stop()
      } catch {}
    }
  }
  // ---- Ambient
  function begin(m, q, fade) {
    const it = (now = { q, id: q.id, files: new Set(), nodes: [], out: gain(m, 0), layers: {}, on: {}, ready: false, n: 0, last: null, end: 0 })
    it.out.connect(under(m))
    const files = q.passes ? [q.passes[0]] : [...q.layers.map((l) => l.file), ...(q.roll ? [q.roll] : [])]
    for (const f of files) it.files.add(f)
    Promise.all(files.map((f) => buffer(m.ctx, f)))
      .then((bufs) => {
        delete failed[q.id]
        if (now !== it) return
        it.t0 = m.ctx.currentTime + 0.12
        ramp(it.out.gain, m.ctx, 1, fade)
        if (q.passes) {
          it.nodes.push(play(m, it.out, bufs[0], it.t0))
          it.last = 0
          it.n = 1
        } else
          q.layers.forEach((l, i) => {
            const g = (it.layers[l.id] = gain(m, i ? 0 : 1))
            g.connect(it.out)
            it.nodes.push(play(m, g, bufs[i], it.t0, q.loop[0], q.loop))
          })
        if (q.roll) it.roll = bufs.at(-1)
        if (q.plays && !q.passes) it.end = it.t0 + q.plays * (q.loop[1] - q.loop[0])
        it.ready = true
        changed()
      })
      .catch(() => {
        for (const f of files) packed.delete(f)
        fail(q.id)
        if (now === it) now = null
      })
  }
  function drop(it) {
    it.out.gain.cancelScheduledValues(0)
    it.out.gain.value = 0
    finish(it.nodes, () => it.out.disconnect())
  }
  function leave(m, fade) {
    if (old) drop(old)
    old = now
    now = null
    if (old?.q.passes) (old.next = null), (old.files = new Set([old.q.passes[old.last ?? 0]]))
    if (old) (old.gone = m.ctx.currentTime + fade * 1.4), ramp(old.out.gain, m.ctx, 0, fade)
    changed()
  }
  // Keep the passes coming, the layers in step, and the silences.
  function keep(m, it, heat, phase) {
    const { q } = it,
      t = m.ctx.currentTime
    if (!it.ready) return
    if (q.passes) {
      const at = it.t0 + it.n * q.every
      if (q.plays && it.n >= q.plays) return void (t >= at && rest(m, it, 1.2))
      if (!it.next && t > at - 8) {
        const k = nextPass(q.passes.length, it.last, random),
          f = q.passes[k]
        it.next = { k }
        it.files.add(f)
        buffer(m.ctx, f)
          .then((b) => it.next && (it.next.b = b))
          .catch(() => (packed.delete(f), (it.next = null), it === now && rest(m, it, 1.2)))
      }
      if (it.next?.b && t > at - 1) {
        // (Late from the network: then it starts now, and the ones after it count from here.)
        const start = Math.max(at, t + 0.03)
        it.t0 += start - at
        it.nodes = [it.nodes.at(-1), play(m, it.out, it.next.b, start)]
        it.files = new Set([q.passes[it.last], q.passes[it.next.k]])
        it.last = it.next.k
        it.next = null
        it.n++
      } else if (it.n && t > it.t0 + (it.n - 1) * q.every + 3 && !it.next) it.files = new Set([q.passes[it.last]])
      return
    }
    if (it.end && t >= it.end) return void rest(m, it, 0.4)
    for (const [i, l] of q.layers.slice(1).entries()) {
      const want = q.phases ? phase >= i + 2 : warm(it.on[l.id], heat)
      if (want === !!it.on[l.id] || t < (it.set?.[l.id] || 0)) continue
      it.on[l.id] = want
      if (!want) ramp(it.layers[l.id].gain, m.ctx, 0, 4)
      else {
        const bar = q.bar || 0.01,
          at = barLine(it.t0, bar, t, it.roll ? bar + 0.05 : 0.05)
        if (it.roll) it.nodes = [...it.nodes.filter((n) => !n.over), play(m, it.out, it.roll, at - bar, q.rollLead || 0)]
        ramp(it.layers[l.id].gain, m.ctx, 1, q.phases ? 0.5 : 0.08, at)
        ;(it.set ??= {})[l.id] = at + bar // (not out again before it is in)
      }
    }
  }
  function rest(m, it, fade) {
    const [a, b] = it.q.rest || [60, 120]
    resting = { ids: wish, until: m.ctx.currentTime + a + random() * (b - a) }
    leave(m, fade)
  }
  // ---- a short one: 'win', 'lose', 'letter', 'quest' (and its 'answer'). False: there is none, or no music now, so the game makes its old sound.
  function tell(name, part = 'once') {
    const m = audio.music(),
      q = m && list?.find((q) => q.where?.includes(name) && q[part]?.file)
    if (!q || lost(q[part].file)) return false
    const { file, seconds = 4 } = q[part],
      asked = m.ctx.currentTime
    shorts.add(file)
    buffer(m.ctx, file)
      .then((b) => {
        const t = m.ctx.currentTime
        delete failed[file]
        if (t - asked > 1.5 || !audio.music()) return shorts.delete(file) // (too late to mean anything)
        ramp(under(m).gain, m.ctx, 0.32, 0.12)
        ramp(under(m).gain, m.ctx, 1, 1, t + seconds)
        play(m, m.out, b, t + 0.02).after = () => shorts.delete(file)
      })
      .catch(() => (shorts.delete(file), packed.delete(file), fail(file)))
    return true
  }
  // ---- the race. Told every frame how it stands; when nobody has told it for a second, it is over.
  //   go: seconds until the gates open (below 0: since); lap, of; down: he is on the sand (or it is paused); done: he has crossed the line; won; hit: a crash, 1 to 0
  function racing({ go = Infinity, lap = 1, of = 3, down = false, done = false, won = false, hit = 0 } = {}) {
    const m = audio.music()
    if (picked || !m) return void (R && endRace())
    if (!list) return void ask(m.ctx.currentTime)
    const t = m.ctx.currentTime
    if (R?.done && !done) endRace() // (another race)
    if (!R) {
      const q = list.find((q) => q.laps?.length)
      if (!q || done) return
      const f = (R = { q, nodes: [], files: new Set(), k: -1, down: false, out: m.ctx.createBiquadFilter(), laps: q.laps.map((l) => l.file || l) })
      f.out.type = 'lowpass'
      f.out.frequency.value = 20000
      f.vol = gain(m, 1)
      f.out.connect(f.vol).connect(m.out)
      if (now) leave(m, FIGHT)
    }
    const r = R,
      { q } = r,
      lead = q.lead || 0,
      need = (file) => {
        if (!file) return null
        r.files.add(file)
        r.bufs ??= {}
        if (!(file in r.bufs)) (r.bufs[file] = null), buffer(m.ctx, file).then((b) => (r.bufs[file] = b), () => (packed.delete(file), (r.bufs[file] = undefined)))
        return r.bufs[file]
      }
    r.told = performance.now()
    if (down !== r.down) (r.down = down), ramp(r.out.frequency, m.ctx, down ? 500 : 20000, down ? 0.15 : 0.4)
    if (hit > 0.5 !== !!r.hit) (r.hit = hit > 0.5), ramp(r.vol.gain, m.ctx, r.hit ? 0.63 : 1, r.hit ? 0.04 : 0.5) // (4 dB under a crash)
    if (r.done) return
    const k = lapMusic(lap, of),
      file = r.laps[k],
      sound = (...a) => ((r.nodes = r.nodes.filter((n) => !n.over)), r.nodes.push(play(m, ...a)), r.nodes.at(-1)),
      start = (at) => {
        const g = gain(m, 1)
        g.connect(r.out)
        r.cur = { g, file, n: sound(g, r.bufs[file], at, q.loop[0], q.loop) }
        r.k = k
        r.grid = at
        // Only the lap that plays and the one after it stay unpacked (of two laps, the second is the last: lap 2's own is never asked for).
        const next = r.laps[lapMusic(lap + 1, of)]
        for (const f of r.laps) if (f !== file && f !== next) r.files.delete(f), delete r.bufs[f]
      }
    if (done) {
      const b = need(q.finish),
        at = r.grid === undefined ? t : barLine(r.grid, q.bar / 2, t, 0.05)
      r.done = true
      if (r.cur) ramp(r.cur.g.gain, m.ctx, 0, 0.04, at), r.cur.n.stop(at + 0.3)
      if (b) play(m, m.out, b, at, lead)
      return void setTimeout(() => R === r && tell(won ? 'win' : 'lose'), Math.max(0, at - t + 2.6) * 1000)
    }
    const here = need(file)
    if (go > 0) {
      const b = need(q.ready), long = q.readyBeats || 3
      if (b && !r.ready && isFinite(go) && go >= long && go < long + 0.5) (r.ready = sound(m.out, b, t + go - long, lead)), (r.G = t + go)
      if (here && go < 0.25 && r.k < 0) start(t + go)
      return
    }
    if (r.k < 0) return void (here && start(t + 0.02))
    if (k === r.k) return void (t > r.grid + 4 && (need(q.gear), need(q.finish), need(r.laps[lapMusic(lap + 1, of)])))
    if (!here || t < r.grid) return
    const at = barLine(r.grid, q.bar, t, 0.8), gear = need(q.gear), was = r.cur
    if (gear) sound(r.out, gear, at - q.bar, lead)
    ramp(was.g.gain, m.ctx, 0, 0.06, at)
    was.n.stop(at + 0.3)
    start(at)
  }
  function endRace() {
    const { nodes, out, vol } = R
    vol.gain.cancelScheduledValues(0)
    vol.gain.value = 0
    finish(nodes, () => (out.disconnect(), vol.disconnect()))
    R = null
  }
  function still() {
    if (R) endRace()
    for (const it of [now, old]) if (it) drop(it)
    now = old = wish = null
    packed.clear()
    sizes.clear()
  }
  // Every frame. where: the words of the place; talk: somebody speaks or he reads; hush: out altogether (a film); heat: the crowd, 0 to 1; phase: Cacus's, 1 to 3.
  function frame({ where = [], talk = false, hush = false, heat = 0, phase = 0 } = {}) {
    const m = audio.music()
    if (!m) {
      if (now || old || R) still()
      if (song?.el && !song.el.paused) song.el.pause()
      if (song?.tape) halt(song.tape)
      return
    }
    const t = m.ctx.currentTime
    audio.duck(audio.speaking() ? 0.22 : picked || R ? 1 : hush ? 0 : talk ? 0.3 : 1)
    if (old && t > old.gone) drop(old), (old = null)
    tidy()
    if (R && performance.now() - R.told > (R.done ? 6000 : 1000)) endRace()
    if (R) return
    if (picked) {
      if (now) leave(m, 0.5)
      if (song?.tape) !trouble && wind(m, song.tape)
      else if (song?.el.paused && !song.asked && !trouble) sing()
      return
    }
    if (!list) return void ask(t)
    const some = piecesFor(list, where),
      ids = some.map((q) => q.id).join(' '),
      hot = URGENT.includes(where[0])
    if (ids !== wish) (wish = ids), (since = t)
    if (now && !some.includes(now.q)) {
      if (t - since >= (hot || now.q.phases ? 0 : WAIT)) leave(m, hot ? FIGHT : now.q.phases ? 1.5 : FADE) // (Cacus falls: out at once)
      else keep(m, now, heat, phase)
    } else if (now) keep(m, now, heat, phase)
    else if (ids && !old && !(resting?.ids === ids && t < resting.until) && t - since >= (hot ? 0 : 1)) {
      const q = some.filter((q) => !lost(q.id)).sort((a, b) => heard.indexOf(a.id) - heard.indexOf(b.id))[0]
      if (!q) return
      heard = [...heard.filter((id) => id !== q.id), q.id]
      begin(m, q, hot ? FIGHT : FADE)
    }
  }
  // ---- a song he picks
  function hushSong() {
    if (!song) return
    const { el, from, tape, gain: g } = song
    song = null
    if (tape) return halt(tape, () => g.disconnect())
    el.pause()
    el.removeAttribute('src')
    el.load()
    from.disconnect()
    g.disconnect()
  }
  // A song from its passes: each starts `every` after the one before, which rings out over it; then the ending, then once more.
  // While the page is hidden it stands still, and goes on from the beginning of the pass it was in.
  function halt(it, out = () => {}) {
    finish(it.nodes, out)
    if (it.due != null) it.i = (it.i + it.list.length - 1) % it.list.length // (the one that was playing)
    it.nodes = []
    it.due = it.asked = it.b = null
  }
  function wind(m, it) {
    const t = m.ctx.currentTime,
      file = it.list[it.i]
    if (it.due != null && t < it.due - 8) return // (unpacked shortly before its turn)
    it.files = new Set([it.on, file].filter(Boolean))
    if (it.asked !== file) {
      it.asked = file
      it.b = null
      buffer(m.ctx, file).then(
        (b) => it.asked === file && (it.b = b),
        () => (packed.delete(file), song?.tape === it && (halt(it), (trouble = picked), changed())),
      )
    }
    if (!it.b || (it.due != null && t < it.due - 1)) return
    const at = Math.max(it.due ?? 0, t + 0.03),
      first = it.due == null
    it.nodes = [...it.nodes.slice(-1), play(m, song.gain, it.b, at)]
    it.on = file
    it.files = new Set([file])
    it.asked = it.b = null
    it.due = at + (it.i === it.list.length - 1 ? it.end : it.every)
    it.i = (it.i + 1) % it.list.length
    if (first) changed()
  }
  function sing() {
    const it = song
    it.asked = true
    // Neither here nor refused: he is told, and it stops trying.
    const slow = !it.played && setTimeout(() => song === it && !it.played && ((trouble = picked), it.el.pause(), it.el.removeAttribute('src'), it.el.load(), changed()), SLOW * 1000)
    it.el
      .play()
      .then(() => (it.played = true))
      .catch((e) => {
        if (song !== it || e.name === 'AbortError') return
        trouble = picked
      })
      .finally(() => (clearTimeout(slow), (it.asked = false), song === it && changed()))
  }
  function pick(id) {
    hushSong()
    picked = id === picked && !trouble ? '' : id // (tapped again: it stops; after trouble: once more)
    trouble = ''
    wish = null
    const q = picked && list?.find((q) => q.id === picked),
      m = audio.music()
    if (q && m && q.song.end) {
      song = { gain: gain(m, 1), tape: { list: [...q.song.passes.map((k) => q.passes[k]), q.song.end.file], every: q.every, end: q.song.end.seconds || 8, i: 0, due: null, nodes: [], files: new Set() } }
      song.gain.connect(under(m))
    } else if (q && m) {
      const el = new Audio()
      el.preload = 'auto'
      el.loop = true
      el.src = new URL('/music/' + q.song.file, import.meta.url).href
      song = { el, gain: gain(m, 1) }
      song.from = m.ctx.createMediaElementSource(el)
      song.from.connect(song.gain).connect(under(m))
      const it = song
      el.addEventListener('error', () => song === it && ((trouble = picked), changed()))
      sing()
    } else picked = ''
    changed()
  }
  return {
    ask, frame, pick, still, tell, racing,
    get list() { return list },
    get picked() { return picked },
    get trouble() { return trouble },
    get playing() { return picked ? (song && !trouble && (song.tape ? song.tape.due != null : song.played && !song.el.paused) ? picked : '') : now?.ready ? now.id : '' },
    get unpacked() { return [...packed.keys()].filter((f) => using.has(f)) }, // (for now or next)
    get kept() { return [...packed.keys()] },
  }
}
