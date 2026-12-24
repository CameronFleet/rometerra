// The race's sounds, made in code: hooves, the wheels' rumble, the crowd, the whirr of a hub close to stone, and single knocks.
// test: { ctx, t, queue }: a context and a clock of a measuring script's own.
export function raceSound(s, test = null) {
  const now = () => (test ? test.t : ctx.currentTime), later = (f, ms) => (test ? test.queue.push([test.t + ms / 1000, f]) : setTimeout(f, ms))
  const { max } = Math
  let ctx, out, hiss, loops, step = 0, swell = 0
  function wake() {
    const Ctx = window.AudioContext
    if (!Ctx || ctx) return void (ctx?.state !== 'running' && ctx?.resume().catch(() => {}))
    ctx = test ? test.ctx : new Ctx(); out = ctx.createGain(); out.gain.value = 0
    const soft = ctx.createDynamicsCompressor(); out.connect(soft).connect(ctx.destination)
    hiss = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate)
    const a = hiss.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1
    const loop = (type, f, Q) => { const src = ctx.createBufferSource(), w = ctx.createBiquadFilter(), g = ctx.createGain(); src.buffer = hiss; src.loop = true; w.type = type; w.frequency.value = f; w.Q.value = Q; g.gain.value = 0; src.connect(w).connect(g).connect(out); src.start(0, Math.random()); return { w, g } }
    loops = { wheel: loop('lowpass', 170, 0.8), crowd: loop('bandpass', 620, 0.55), roar: loop('bandpass', 1150, 0.8), hub: loop('bandpass', 1900, 7), drag: loop('bandpass', 420, 0.7) }
  }
  const to = (node, v, t = 0.08) => node.setTargetAtTime(v, now(), t)
  function knock(f, d, v, noise = 0.5, pan = 0) {
    if (!ctx || ctx.state !== 'running') return
    const t = now(), g = ctx.createGain(), p = ctx.createStereoPanner?.()
    if (p) (p.pan.value = pan), g.connect(p).connect(out); else g.connect(out)
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d)
    if (noise < 1) { const o = ctx.createOscillator(); o.type = 'triangle'; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * 0.45, t + d); o.connect(g); o.start(t); o.stop(t + d) }
    if (noise > 0) { const n = ctx.createBufferSource(), w = ctx.createBiquadFilter(), k = ctx.createGain(); n.buffer = hiss; w.type = 'bandpass'; w.frequency.value = f * 3.2; w.Q.value = 0.9; k.gain.value = noise; n.connect(w).connect(k).connect(g); n.start(t, Math.random()); n.stop(t + d) }
  }
  return {
    wake, knock,
    stop: () => { ctx?.close().catch(() => {}); ctx = null },
    blow: () => { knock(190, 0.45, 0.32, 1, -0.1); later(() => knock(170, 0.5, 0.26, 1, 0.15), 330) }, // the horses, blowing
    horn: () => { for (const [i, f] of [220, 330].entries()) later(() => { if (!ctx || ctx.state !== 'running') return; const t = now(), o = ctx.createOscillator(), w = ctx.createBiquadFilter(), g = ctx.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime(f * 0.97, t); o.frequency.linearRampToValueAtTime(f, t + 0.06); w.type = 'lowpass'; w.frequency.value = 1300; g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.16, t + 0.05); g.gain.setValueAtTime(0.16, t + 0.28 + i * 0.3); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.45 + i * 0.4); o.connect(w).connect(g).connect(out); o.start(t); o.stop(t + 1) }, i * 170) },
    // A rival's horses behind him: a dry clatter and a snort, high enough for a phone's speaker. near: 0 to 1.
    hooves: (beat, near, pan) => knock([310, 380, 260][beat], 0.06, 0.1 + 0.3 * near, 0.55, pan),
    snort: (near, pan) => { knock(430, 0.2, 0.16 + 0.2 * near, 1, pan); later(() => knock(360, 0.26, 0.12 + 0.16 * near, 1, pan), 170) },
    whoosh: (how) => { if (!ctx || ctx.state !== 'running') return; const t = now(), n = ctx.createBufferSource(), w = ctx.createBiquadFilter(), g = ctx.createGain(); n.buffer = hiss; w.type = 'bandpass'; w.Q.value = 1.4; w.frequency.setValueAtTime(260, t); w.frequency.exponentialRampToValueAtTime(900 + 1500 * how, t + 0.35); w.frequency.exponentialRampToValueAtTime(300, t + 1.1); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.25 + 0.5 * how, t + 0.18); g.gain.exponentialRampToValueAtTime(0.0001, t + 1.1); n.connect(w).connect(g).connect(out); n.start(t); n.stop(t + 1.2); knock(110, 0.3, 0.3 + 0.4 * how, 0.3) }, // flung out of a turn
    roar: (how) => { swell = max(swell, how) }, // the stands on their feet
    // Once a frame. v: speed; stride: how many strides are done; near: 0 to 1, how close to the post; full: the crowd, 0 to 1; state
    frame({ v, stride, near, full, state, quiet }) {
      if (!ctx) return
      to(out.gain, quiet || s.sound === false || document.hidden ? 0 : (0.55 * (s.volume ?? 60)) / 100, 0.05)
      to(loops.wheel.g.gain, state === 'drive' ? 0.05 + 0.5 * (v / 22) : 0); to(loops.wheel.w.frequency, 90 + v * 7)
      to(loops.drag.g.gain, state === 'drag' ? 0.3 : 0)
      swell *= 0.985; to(loops.crowd.g.gain, 0.09 + 0.2 * full, 0.25); to(loops.roar.g.gain, 0.32 * full * full + 0.4 * swell, 0.12)
      to(loops.hub.g.gain, 0.55 * near * near, 0.03); to(loops.hub.w.frequency, 1100 + 1900 * near, 0.03)
      const beat = Math.floor(stride * 4) // a gallop: three quick beats and a rest, two pairs of horses a little apart
      if (beat !== step) { step = beat; const k = beat % 4, under = 1 - 0.62 * full; // (the hooves go under the crowd's roar)
        if (k !== 3 && v > 3) knock([82, 96, 74][k], 0.09, 0.34 * under, 0.6, -0.15), later(() => knock([88, 78, 92][k], 0.07, 0.2 * under, 0.7, 0.2), 38) }
    },
  }
}
