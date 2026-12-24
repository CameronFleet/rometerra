// The noise of the arena, made in code from the game's own mixer (audio.js tap()): a crowd whose murmur follows the bar and
// answers what he does, the trumpets, the gate, drums after the turn, steel, wood, and each man's call before he swings.
//   const noise = sandSound(audio); noise.level(0..1, dt) each frame; noise.cheer(0..1); noise.boo(); noise.gasp(); ... noise.stop()
const { random, min, max } = Math
export function sandSound(audio) {
  let bed = null, drum = null, beat = 0, hush = 0,
    under = 0 // the crowd stays under a man's call until then
  const live = () => audio.tap?.()
  function env(a, at, attack, hold, fall, peak) {
    const g = a.ctx.createGain()
    g.gain.setValueAtTime(0.0001, at)
    g.gain.linearRampToValueAtTime(peak, at + attack)
    g.gain.setValueAtTime(peak, at + attack + hold)
    g.gain.exponentialRampToValueAtTime(0.0001, at + attack + hold + fall)
    g.connect(a.master)
    return g
  }
  function band(a, f, q, to) {
    const b = a.ctx.createBiquadFilter()
    b.type = 'bandpass'
    b.frequency.value = f
    b.Q.value = q
    b.connect(to)
    return b
  }
  function hiss(a, at, secs, to, from = random() * 2) {
    const n = a.ctx.createBufferSource()
    n.buffer = a.noise
    n.loop = true
    n.connect(to)
    n.start(at, from)
    n.stop(at + secs)
    return n
  }
  function tone(a, at, secs, f, to, type = 'sawtooth', end = f) {
    const o = a.ctx.createOscillator()
    o.type = type
    o.frequency.setValueAtTime(f, at)
    o.frequency.exponentialRampToValueAtTime(end, at + secs)
    o.connect(to)
    o.start(at)
    o.stop(at + secs)
    return o
  }
  // So many throats on one vowel. shape: the vowel's two bands; bend: where the pitch goes.
  function voices(n, { f = [170, 320], shape = [720, 1150], bend = 1, attack = 0.12, hold = 0.35, fall = 0.8, v = 0.05, spread = 0.18 }) {
    const a = live()
    if (!a) return
    const t = a.ctx.currentTime + 0.01, secs = attack + hold + fall + spread
    const out = a.ctx.createGain()
    out.gain.value = 1
    const g = env(a, t, attack, hold + spread, fall, v)
    const low = band(a, shape[0], 3, g), high = band(a, shape[1], 4, g)
    out.connect(low)
    out.connect(high)
    for (let i = 0; i < n; i++) {
      const p = f[0] + random() * (f[1] - f[0]), at = t + random() * spread
      tone(a, at, secs, p, out, 'sawtooth', p * bend * (0.96 + random() * 0.08))
    }
    const air = env(a, t, attack, hold, fall, v * 0.9)
    hiss(a, t, secs, band(a, shape[1] * 1.15, 0.7, air))
  }
  const it = {
    // The murmur: louder, higher and rougher as they warm to him.
    level(k, dt, quiet = 0) {
      audio.heat = k // the score's crowd comes and goes with them (music.js)
      const a = live()
      if (!a) return it.stop()
      if (!bed) {
        const g = a.ctx.createGain()
        g.gain.value = 0.0001
        g.connect(a.master)
        const low = band(a, 420, 0.5, g), high = band(a, 900, 0.9, g)
        const n = a.ctx.createBufferSource(), m = a.ctx.createBufferSource()
        for (const [src, to, rate] of [[n, low, 0.83], [m, high, 1]]) (src.buffer = a.noise), (src.loop = true), (src.playbackRate.value = rate), src.connect(to), src.start(0, random() * 2)
        bed = { g, low, high, n, m, wave: 0, ctx: a.ctx }
      }
      hush += (quiet - hush) * min(1, dt * 5)
      bed.wave += dt * (0.7 + k)
      const t = a.ctx.currentTime, swell = 0.82 + 0.18 * Math.sin(bed.wave * 1.7) * Math.sin(bed.wave * 0.61)
      bed.g.gain.setTargetAtTime(max(0.0001, (0.035 + 0.13 * k * k + 0.05 * k) * swell * (1 - hush) * (t < under ? 0.4 : 1)), t, 0.12)
      bed.low.frequency.setTargetAtTime(380 + 260 * k, t, 0.3)
      bed.high.frequency.setTargetAtTime(800 + 700 * k, t, 0.3)
      // Drums, once it is serious.
      if (drum && t >= beat) {
        beat = max(t, beat) + drum
        it.thump(0.16, 78)
      }
    },
    cheer(k = 0.5) {
      voices(6 + Math.round(10 * k), { v: 0.028 + 0.038 * k, hold: 0.2 + 0.9 * k, fall: 0.6 + 0.9 * k, bend: 1.06 })
    },
    gasp() {
      voices(7, { f: [200, 360], shape: [520, 880], attack: 0.05, hold: 0.08, fall: 0.35, v: 0.055, bend: 1.12, spread: 0.06 })
    },
    boo() {
      voices(9, { f: [95, 150], shape: [330, 640], attack: 0.18, hold: 0.55, fall: 0.6, v: 0.075, bend: 0.86 })
    },
    laugh() {
      for (let i = 0; i < 4; i++) setTimeout(() => voices(5, { f: [190, 330], attack: 0.02, hold: 0.03, fall: 0.13, v: 0.04 - i * 0.006, bend: 0.9, spread: 0.05 }), i * 150)
    },
    // Two horns a fifth apart: three short and a long one.
    trumpets(short = false) {
      const a = live()
      if (!a) return
      const t = a.ctx.currentTime + 0.05
      for (const [at, d, f] of short ? [[0, 0.16, 294], [0.2, 0.7, 392]] : [[0, 0.16, 294], [0.2, 0.16, 294], [0.4, 0.16, 294], [0.62, 0.9, 392], [1.55, 0.2, 440], [1.78, 1.1, 587]])
        for (const [by, v] of [[1, 0.07], [0.667, 0.045], [2, 0.012]]) {
          const g = env(a, t + at, 0.03, d * 0.7, d * 0.5, v), low = a.ctx.createBiquadFilter()
          low.type = 'lowpass'
          low.frequency.value = 1700
          low.connect(g)
          tone(a, t + at, d * 1.3, f * by, low)
          tone(a, t + at, d * 1.3, f * by * 1.006, low)
        }
    },
    gate() {
      const a = live()
      if (!a) return
      const t = a.ctx.currentTime + 0.01
      for (let i = 0; i < 7; i++) hiss(a, t + i * 0.075, 0.06, band(a, 1900 + 300 * (i % 2), 5, env(a, t + i * 0.075, 0.004, 0.01, 0.05, 0.11)))
      const at = t + 0.56
      for (const [f, v] of [[92, 0.3], [183, 0.12], [317, 0.07], [463, 0.05], [871, 0.02]]) tone(a, at, 1.3, f, env(a, at, 0.004, 0.02, 1.2, v), 'triangle', f * 0.97)
      hiss(a, at, 0.3, band(a, 260, 0.7, env(a, at, 0.004, 0.03, 0.25, 0.5)))
    },
    thump(v = 0.3, f = 96) {
      const a = live()
      if (!a) return
      const t = a.ctx.currentTime
      tone(a, t, 0.3, f, env(a, t, 0.004, 0.02, 0.26, v), 'sine', f * 0.45)
    },
    // Steel on flesh and mail; harder when the man was off balance.
    blow(hard) {
      const a = live()
      if (!a) return
      const t = a.ctx.currentTime
      it.thump(hard ? 0.42 : 0.22, hard ? 120 : 150)
      hiss(a, t, 0.16, band(a, hard ? 700 : 1100, 0.9, env(a, t, 0.002, 0.01, 0.13, hard ? 0.5 : 0.3)))
      if (hard) for (const f of [1870, 2790]) tone(a, t, 0.4, f, env(a, t, 0.002, 0.01, 0.36, 0.03), 'sine')
    },
    // A board, not a man.
    shield() {
      const a = live()
      if (!a) return
      const t = a.ctx.currentTime, k = 0.94 + random() * 0.12
      for (const [f, v, d] of [[168 * k, 0.34, 0.16], [395 * k, 0.13, 0.1], [2350 * k, 0.03, 0.3]]) tone(a, t, d + 0.05, f, env(a, t, 0.002, 0.008, d, v), 'triangle', f * 0.9)
      hiss(a, t, 0.07, band(a, 1500, 1.2, env(a, t, 0.002, 0.008, 0.06, 0.26)))
    },
    // A net going over.
    swish() {
      const a = live()
      if (!a) return
      const t = a.ctx.currentTime
      for (let i = 0; i < 4; i++) hiss(a, t + i * 0.11, 0.2, band(a, 700 + 260 * i, 1.4, env(a, t + i * 0.11, 0.04, 0.03, 0.13, 0.16 - i * 0.025)))
    },
    // A big blow wound up: leather and breath, climbing as long as he holds it. A charge lower, a leap higher.
    coil(secs = 1.6, path = 'spin') {
      const a = live()
      if (!a) return
      const k = { run: 0.75, leap: 1.35, chop: 1.1 }[path] || 1, t = a.ctx.currentTime, g = env(a, t, secs * 0.85, 0.04, 0.12, 0.34), b = band(a, 170 * k, 2.2, g)
      b.frequency.linearRampToValueAtTime(620 * k, t + secs)
      hiss(a, t, secs + 0.15, b)
      tone(a, t, secs, 58 * k, env(a, t, secs * 0.9, 0.02, 0.1, 0.11), 'triangle', 116 * k)
    },
    // A foot dug into the sand.
    scuff() {
      const a = live()
      if (!a) return
      const t = a.ctx.currentTime
      hiss(a, t, 0.2, band(a, 1700, 0.8, env(a, t, 0.03, 0.03, 0.12, 0.2)))
      hiss(a, t, 0.12, band(a, 380, 3, env(a, t, 0.01, 0.02, 0.09, 0.26)))
    },
    // And let go. spin: a long blade once round; cut and chop: a short one; run: feet and a rush of air; leap: up, a breath, and down; slam: a board into the sand.
    go(path = 'spin') {
      const a = live()
      if (!a) return
      const t = a.ctx.currentTime, air = (at, f, to, up, fall, q, v) => {
        const b = band(a, f, q, env(a, t + at, up, 0.04, fall, v))
        b.frequency.setValueAtTime(f, t + at)
        b.frequency.exponentialRampToValueAtTime(to, t + at + up + 0.05)
        b.frequency.exponentialRampToValueAtTime(f * 0.7, t + at + up + 0.05 + fall)
        hiss(a, t + at, up + fall + 0.1, b)
      }
      if (path === 'run') { for (let i = 0; i < 5; i++) tone(a, t + i * 0.066, 0.12, 105, env(a, t + i * 0.066, 0.004, 0.015, 0.09, 0.16 + i * 0.035), 'sine', 55); air(0, 190, 760, 0.3, 0.16, 0.8, 0.5) }
      else if (path === 'leap') air(0, 380, 900, 0.1, 0.16, 1.1, 0.34), air(0.3, 520, 2100, 0.14, 0.2, 1.1, 0.6)
      else if (path === 'slam') air(0, 260, 700, 0.14, 0.12, 0.9, 0.4), tone(a, t + 0.23, 0.45, 82, env(a, t + 0.23, 0.004, 0.03, 0.38, 0.5), 'sine', 34)
      else if (path === 'cut' || path === 'chop') air(0, path === 'cut' ? 560 : 330, path === 'cut' ? 1900 : 1150, 0.09, 0.17, 1.1, 0.6)
      else air(0, 420, 1500, 0.15, 0.4, 1.1, 0.6), air(0, 240, 620, 0.16, 0.5, 0.8, 0.5)
    },
    // His call, a little before the red: the Gaul long and low, the Samnite one short push, the Thracian always twice.
    call(style) {
      const a = live()
      if (!a) return
      const t = a.ctx.currentTime
      under = t + 0.75
      const say = (at, d, f, end, v) => {
        const g = env(a, t + at, 0.03, d * 0.4, d * 0.6, v * 2.4)
        for (const [q, w] of [[620, 4], [1080, 5]]) tone(a, t + at, d * 1.1, f, band(a, q, w, g), 'sawtooth', end)
      }
      if (style === 'gaul') say(0, 0.26, 128, 150, 0.2), say(0.28, 0.42, 148, 98, 0.24)
      else if (style === 'samnite') say(0, 0.3, 104, 84, 0.3)
      else if (style === 'net') say(0, 0.4, 176, 262, 0.2) // the net man sings it
      else say(0, 0.13, 208, 240, 0.2), say(0.19, 0.15, 222, 180, 0.22)
    },
    drums(every) {
      drum = every || null
      beat = 0
    },
    stop() {
      if (!bed) return
      const old = bed
      bed = null
      drum = null
      try {
        old.g.gain.setTargetAtTime(0.0001, old.ctx.currentTime, 0.25)
        old.n.stop(old.ctx.currentTime + 1.5)
        old.m.stop(old.ctx.currentTime + 1.5)
      } catch {}
    },
  }
  return it
}
