// Round 14: the street-name card. Stepping onto a named street shows its name on one
// line at the top for a moment; where there is a sourced fact, a tap opens it. (Until the
// blind test of 21 Dec 2026 the first walk opened the whole card over Lucius.)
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
export const NAME_SECS = 4.5
// queue: notices.js, so a street name never sits on another notice.
export function viaCard(queue, doc = globalThis.document) {
  const el = doc.createElement('div')
  el.id = 'viaCard'
  el.hidden = true
  el.setAttribute('role', 'status')
  doc.body.append(el)
  const memo = { key: '', held: 0, shown: false }
  const esc = (t) => String(t).replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c])
  let now = null, // { via, fact }
    open = false
  function paint() {
    const { via, fact } = now
    el.className = open ? 'fact' : fact ? 'name more' : 'name'
    const english = via.english ? '<i>' + esc(via.english) + '</i>' : ''
    el.innerHTML = !open
      ? fact
        ? '<button type="button" aria-label="' + esc(via.name) + ': read about this street"><b>' + esc(via.name) + '</b>' + english + '<span aria-hidden="true">?</span></button>'
        : '<b>' + esc(via.name) + '</b>' + english
      : '<button type="button" class="close" aria-label="Close">×</button><small>' + (via.cls === 'via' ? 'Road' : via.cls === 'lane' ? 'Lane' : 'Street') + '</small><b>' + esc(via.name) + '</b>' + english +
        '<p>' + esc(fact[0]) + '</p><cite>' + esc(fact[1]) + '</cite><em>' + (doc.body.classList.contains('desk') ? 'Click or press Esc to close' : 'Tap to close') + '</em>'
    el.setAttribute('role', open ? 'dialog' : 'status')
    el.hidden = false
  }
  function hide() {
    open = false
    el.hidden = true
  }
  // The name opens its fact; the open fact closes on a tap, its × or Escape.
  function dismiss() {
    if (el.hidden) return false
    queue.drop('street')
    return true
  }
  el.addEventListener('click', (e) => {
    e.stopPropagation()
    e.preventDefault()
    if (open) return dismiss()
    if (!now?.fact) return
    open = true
    queue.keep('street', 30)
    paint()
  })
  globalThis.addEventListener?.(
    'keydown',
    (e) => {
      if (e.key === 'Escape' && open && dismiss()) {
        e.stopImmediatePropagation()
        e.preventDefault()
      }
    },
    true,
  )
  return {
    el,
    memo,
    dismiss,
    // Returns true when the save changed (a street walked for the first time).
    update(p, state, dt, active) {
      if (!active) {
        if (!open) queue.drop('street')
        return false
      }
      const ev = streetStep(memo, state, p.x, p.z, dt)
      if (!ev) return false
      const { via } = ev
      queue.push({
        id: 'street',
        secs: NAME_SECS,
        valid: () => memo.key === via.key,
        show() {
          now = { via, fact: FACTS[factKey(via)] || null }
          paint()
        },
        hide,
      })
      return ev.first
    },
  }
}
