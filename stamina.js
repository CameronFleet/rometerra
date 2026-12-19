// M2 (W3): Athletics stamina (spec §8.1). Running and dodging a boss's telegraph spend it;
// walking and standing give it back. Athletics raises the maximum and the regeneration.
// Empty stamina never stops Lucius: he only drops from a run to a tired jog until it has
// come back past a share of the maximum. Pure: no DOM.
import { TUNE } from './tuning.js'
const T = () => TUNE.stamina
export const maxStamina = (lv = 1) => T().base + T().perLevel * (Math.max(1, lv) - 1)
export function regen(lv = 1, moving = false) {
  return (moving ? T().regenWalk : T().regenRest) + T().regenPerLevel * (Math.max(1, lv) - 1)
}
export const createStamina = (lv = 1) => ({ value: maxStamina(lv), max: maxStamina(lv), tired: false })
// One frame. running: he wants to run and is moving at running pace; moving: walking or running.
export function stepStamina(st, { dt = 0, lv = 1, running = false, moving = false } = {}) {
  st.max = maxStamina(lv)
  if (running && moving && !st.tired) st.value -= T().drain * dt
  else st.value += regen(lv, moving) * dt
  st.value = Math.max(0, Math.min(st.max, st.value))
  if (st.value <= 0) st.tired = true
  else if (st.tired && st.value >= T().tiredBelow * st.max) st.tired = false
  return st
}
// A dodge out of a boss telegraph. Returns true when there was stamina for it (a dodge with
// none left still happens: Lucius just arrives tired).
export function dodge(st) {
  const ok = st.value >= T().dodge
  st.value = Math.max(0, st.value - T().dodge)
  if (st.value <= 0) st.tired = true
  return ok
}
// Running pace as a share of full running speed: 1 fresh, tiredPace when spent.
export const pace = (st) => (st.tired ? T().tiredPace : 1)
// Is this a real run (for Athletics XP)? A tired jog is not.
export const runningNow = (st, wanted) => !!wanted && !st.tired
