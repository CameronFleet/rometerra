// Round 14: the street-name card. Stepping onto a named street shows its
// name for a moment; the first time ever, a short sourced fact as well.
// Walked streets are kept in the save as `viae` (a list of keys).
import { viaAt, FACTS, byKey, factKey } from './viae.js'

// Pure step: which street Lucius is on now, and whether it is new to him.
// `hold` debounces crossings: he must stay on a street ~0.6 s to count.
export function streetStep(memo, state, x, z, dt) {
  const via = viaAt(x, z)
  const key = via?.key || ''
  if (key !== memo.key) {
    memo.key = key
    memo.held = 0
    memo.shown = false
  }
  memo.held += dt
  if (!key || memo.shown || memo.held < 0.6) return null
  memo.shown = true
  const fk = factKey(via)
  const first = !!fk && !(state.viae || []).includes(fk)
  if (first) (state.viae ??= []).push(fk)
  // Crossing back and forth over one street (or its continuation) says its name once.
  if (!first && via.name === memo.lastName) return null
  memo.lastName = via.name
  return { via, first, fact: first ? FACTS[fk] : null }
}
// Keep only known keys (old or edited saves).
export function cleanViae(list) {
  if (!Array.isArray(list)) return undefined
  const out = [...new Set(list.filter((k) => typeof k === 'string' && byKey[k]))]
  return out
}
export function viaCard(doc = globalThis.document) {
  const el = doc.createElement('div')
  el.id = 'viaCard'
  el.hidden = true
  el.setAttribute('role', 'status')
  doc.body.append(el)
  const memo = { key: '', held: 0, shown: false }
  let timer = 0
  const esc = (t) => String(t).replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c])
  function show(ev) {
    const { via, fact } = ev
    el.classList.toggle('fact', !!fact)
    el.innerHTML =
      '<small>' + (via.cls === 'via' ? 'Road' : via.cls === 'lane' ? 'Lane' : 'Street') + '</small><b>' + esc(via.name) + '</b><i>' + esc(via.english || '') + '</i>' +
      (fact ? '<p>' + esc(fact[0]) + '</p><cite>' + esc(fact[1]) + '</cite>' : '')
    el.hidden = false
    el.style.opacity = 1
    timer = fact ? 7 : 2.6
  }
  return {
    el,
    memo,
    // Returns true when the save changed (a street walked for the first time).
    update(p, state, dt, active) {
      if (timer > 0) {
        timer -= dt
        if (timer <= 0.4) el.style.opacity = Math.max(0, timer / 0.4)
        if (timer <= 0) el.hidden = true
      }
      if (!active) {
        if (!el.hidden && timer > 0.4) timer = 0.4
        return false
      }
      const ev = streetStep(memo, state, p.x, p.z, dt)
      if (!ev) return false
      show(ev)
      return ev.first
    },
  }
}
