// The city map's filters (Cameron, 26 Dec: "like the Find button", a ladder that opens upwards). Seven kinds, each on or off by
// itself. main.js holds the map; here is what is on, what the rungs look like, and what a tap on one does.
export const rungs = [
  { id: 'quest', label: 'Quests', shows: ['quest'], marks: [{ f: 'quest', kind: 'quest' }] },
  { id: 'errand', label: 'Errands', shows: ['errand', 'event', 'boss'], marks: [{ f: 'errand', kind: 'job' }, { f: 'errand', kind: 'story' }, { f: 'errand', kind: 'task' }] },
  { id: 'trade', label: 'Shops', shows: ['trade', 'shops'], marks: ['PANIS', 'PISCES', 'HERBAE'] },
  { id: 'landmark', label: 'Sights', shows: ['landmark'], marks: [] },
  { id: 'people', label: 'People', shows: ['people', 'supplies'], marks: [{ f: 'people', kind: 'talk' }, { f: 'supplies', kind: 'craft' }] },
  { id: 'rival', label: 'Rivals', shows: ['rival'], marks: [{ f: 'rival', kind: 'rival', n: { level: 3 } }] },
  { id: 'training', label: 'Training', shows: ['training', 'shortcut'], marks: [{ f: 'training', kind: 'training' }, { f: 'shortcut', kind: 'shortcut', locked: true }] },
]
const rungOf = (kind) => rungs.find((q) => q.id === kind || q.shows.includes(kind))
// What is off. The shops' signs start off, for a calm map; the bank shows all the same until he touches the shops himself.
export function ladder() {
  let off = new Set(['trade']), calm = true, only = null, before = null
  // (The sights are the names of the places: beside one other kind they don't count, or its pins would go when they come on.)
  const lone = () => { const on = rungs.filter((q) => !off.has(q.id)), rest = on.filter((q) => q.id !== 'landmark'); return (rest.length === 1 ? rest : on.length === 1 ? on : [{ id: null }])[0].id }
  const st = {
    get only() { return only }, // the one kind the Find page or a page of the game asked for
    get solo() { return only || lone() }, // (alone on the map, its pins show from any height)
    get off() { return off.size },
    isOn: (id) => !off.has(id),
    showing() {
      const on = new Set(['player'])
      for (const q of rungs) if (!off.has(q.id)) for (const k of q.shows) on.add(k)
      if (calm) on.add('trade')
      if (only) on.add(only)
      return on
    },
    toggle(id) {
      if (!rungs.some((q) => q.id === id)) return
      only = null
      if (id === 'trade') calm = false
      off.has(id) ? off.delete(id) : off.add(id)
    },
    // All, as soon as one is off; None, when none is.
    all() {
      only = null
      calm = false
      off = off.size ? new Set() : new Set(rungs.map((q) => q.id))
    },
    // Only this kind, with the names of the places round it; null: what he had chosen before.
    just(kind) {
      if (!kind) { if (before) ({ off, calm } = before); only = before = null; return }
      if (!only) before = { off, calm }
      only = kind
      calm = false
      const mine = rungOf(kind)?.id
      off = new Set(rungs.map((q) => q.id).filter((id) => id !== mine && id !== 'landmark'))
    },
    // A thing he is led to is there to be seen.
    reveal(kind) { const q = rungOf(kind); if (q && off.has(q.id)) st.toggle(q.id) },
  }
  return st
}
const TEMPLE = '<svg viewBox="0 0 24 24"><path d="M4 9l8-5 8 5zM6 10v8M12 10v8M18 10v8M4 19.5h16"/></svg>'
export const ladderHtml = () =>
  '<div id="mapLadder"><div class="rungs" id="rungs" role="group" aria-label="What the map shows">' +
  rungs.map((q) => '<div class="rungRow"><button class="plate rung" data-over data-kind="' + q.id + '" data-act="maprung ' + q.id + '" aria-pressed="true"><span class="marks" aria-hidden="true">' + (q.marks.length ? q.marks.map((_, i) => '<canvas data-mark="' + i + '"></canvas>').join('') : TEMPLE) + '</span><span class="word">' + q.label + '</span><span class="tick" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 12.5l5 5L19.5 7"/></svg></span></button>' + (q.id === 'errand' ? '<button class="plate list" data-over data-act="errands" aria-label="List of errands">List</button>' : '') + '</div>').join('') +
  '</div><div class="foot"><button id="mapFoot" class="plate" data-over data-act="mapladder" aria-expanded="false" aria-controls="rungs"><svg class="lines" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h18M6.5 12h11M10 18h4"/></svg>Filters<b hidden></b><svg class="arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 16l8-8 8 8"/></svg></button><button id="mapEvery" class="plate" data-over data-act="mapevery"></button></div></div>'
// The pins of the map itself on the rungs. draw(c, mark, x, y, dpr): map.js's own hand.
export function paintRungs(root, draw) {
  const dpr = Math.min(3, globalThis.devicePixelRatio || 1), side = 26
  for (const cv of root.querySelectorAll('canvas[data-mark]')) {
    const mark = rungs.find((q) => q.id === cv.closest('.rung').dataset.kind).marks[cv.dataset.mark]
    cv.width = cv.height = side * dpr
    draw(cv.getContext('2d'), mark, (side / 2) * dpr, (side / 2) * dpr, dpr)
  }
}
export function showRungs(root, st) {
  for (const b of root.querySelectorAll('.rung')) b.setAttribute('aria-pressed', String(st.isOn(b.dataset.kind)))
  const tag = root.querySelector('#mapFoot b'), every = root.querySelector('#mapEvery')
  tag.hidden = !st.off
  tag.textContent = st.off + ' off'
  every.textContent = st.off ? 'All' : 'None'
  every.setAttribute('aria-label', st.off ? 'Show everything' : 'Show nothing, then pick one')
}
