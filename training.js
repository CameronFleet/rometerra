// M1: Athletics, the one training method for M1 (spec §7.3 starts with laps of the
// Circus; here, any running on foot). 1 XP for every 25 m run, at most 12 XP in any
// minute of play, so it is a small trickle and never worth botting. Pure: no DOM.
export const METRES_PER_XP = 25
export const XP_PER_MINUTE = 12
export function athletics(mem, metres, dt, running) {
  mem.clock = (mem.clock || 0) + dt
  if (mem.clock >= 60) {
    mem.clock %= 60
    mem.earned = 0
  }
  if (!running || !(metres > 0) || metres > 40) return 0 // ignore teleports and walking
  mem.metres = (mem.metres || 0) + metres
  let xp = 0
  while (mem.metres >= METRES_PER_XP && (mem.earned || 0) < XP_PER_MINUTE) {
    mem.metres -= METRES_PER_XP
    mem.earned = (mem.earned || 0) + 1
    xp++
  }
  if ((mem.earned || 0) >= XP_PER_MINUTE) mem.metres = Math.min(mem.metres, METRES_PER_XP)
  return xp
}
