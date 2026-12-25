// What the people on the seats feel (tools/street/kit/crowd.js draws them): they leap up, they jeer, they turn their heads after what goes on, and
// those near it are the loudest. With nothing on, somebody here or there claps or calls to a friend. No three.js here.
//   const mood = crowdMood(); mood.jump(0..1); mood.jeer(0..1); mood.frame(dt, crowd, { at: [x, z] in the lot's metres or null, gaze, hot, reach, quiet, still })
const { min, max, sin, PI, random, floor } = Math
const swell = (t, up, stay, down) => (t < 0 ? 0 : t < up ? t / up : t < up + stay ? 1 : max(0, 1 - (t - up - stay) / down))
export function crowdMood(dice = random) {
  let leapt = 99, high = 0, jeered = 99, loud = 0, wait = 3 + dice() * 8, t = 99, here = null, x = 0, z = 0, gaze = 0
  return {
    jump(k = 1) { if (leapt > 1.4 || k > high) (leapt = 0), (high = k) },
    jeer(k = 1) { (jeered = 0), (loud = k) },
    // hot: how much louder those within `reach` metres of `at` are; quiet: there is no show
    frame(dt, crowd, { at = null, gaze: want = at ? 1 : 0, hot = 0, reach = 40, quiet = false, still = false } = {}) {
      if (still) return void (crowd.leap(0), crowd.boo(0), crowd.stir(0, 0, 1, 0), crowd.look(at?.[0] || 0, at?.[1] || 0, at ? want : 0)) // (nobody stirs for a player who asked for less movement)
      leapt += dt; jeered += dt
      crowd.leap(high * swell(leapt, 0.28, 1.1, 0.9)); crowd.boo(loud * swell(jeered, 0.3, 1.5, 0.8))
      if (at) { const k = gaze < 0.05 ? 1 : min(1, dt * 5); x += (at[0] - x) * k; z += (at[1] - z) * k }
      gaze += ((at ? want : 0) - gaze) * min(1, dt * 2)
      crowd.look(x, z, gaze)
      if (!quiet) return void ((here = null), crowd.stir(x, z, reach, at ? hot : 0))
      t += dt
      if (!here && (wait -= dt) < 0) { here = crowd.someone(dice()); t = 0 }
      const secs = 4.5
      if (here && t > secs) (here = null), (wait = 5 + dice() * 9)
      here ? crowd.stir(here[0], here[1], 9, 0.62 * sin(PI * min(1, t / secs))) : crowd.stir(0, 0, 1, 0)
    },
    get state() { return { leapt, jeered, here } },
  }
}
