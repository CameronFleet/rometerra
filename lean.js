// The one smaller way to draw Rome, for a phone that threw the page away while Rome was loading. Nobody is asked, and nothing of the
// player's own choice (detail.js KEY) is changed: the smaller steps are only laid over it. Inside another page's world (verse) that
// page decides: verse.lean is true for smaller, and nothing is remembered here. By itself Rome keeps this:
//   MARK: Rome is being loaded, or he arrived less than ARRIVED seconds of play ago, and the page is in sight. Hiding or leaving the
//     page takes it away; found at a start, the page died.
//   LEAN: { build, clean, stay }: this build starts smaller. After CLEAN visits that went well it is tried in full once; if that dies
//     as well, it stays smaller until the next build.
export const SMALL = { draw: 1, quality: 1 }, ARRIVED = 20, CLEAN = 3, MARK = 'rometerra.loading', LEAN = 'rometerra.lean'
export function begin({ store, build = globalThis.rome?.build, verse = globalThis.verse, page = globalThis.document, frame = globalThis } = {}) {
  if (verse) return { small: verse.lean === true, why: verse.lean === true ? 'the page round it asks for it' : 'the page round it asks for nothing', second() {}, drop() { this.small = false } }
  const on = (f) => { try { return f(store || globalThis.localStorage) } catch { return null } }
  const keep = (v) => on((s) => (v ? s.setItem(LEAN, JSON.stringify(v)) : s.removeItem(LEAN)))
  let was = null, left = ARRIVED
  try { was = JSON.parse(on((s) => s.getItem(LEAN))) } catch {}
  if (!was || was.build !== build || !(was.clean >= 0)) was = null
  const died = on((s) => s.getItem(MARK)) !== null
  if (died) keep((was = { build, clean: 0, stay: !!was && (!!was.stay || was.clean >= CLEAN) }))
  const mark = () => left > 0 && !page?.hidden && on((s) => s.setItem(MARK, '1')), clear = () => on((s) => s.removeItem(MARK))
  const it = {
    small: !!was && (was.stay || was.clean < CLEAN),
    why: died ? 'the page died while loading' : !was ? 'nothing went wrong' : was.stay ? 'in full it died twice' : was.clean < CLEAN ? `${was.clean} of ${CLEAN} good visits since it died` : 'tried in full again',
    // A second of play.
    second() {
      if (left <= 0 || --left > 0) return
      clear()
      if (!was) return
      if (!it.small) was = null
      else if (!was.stay) was.clean++
      keep(was)
    },
    // He has chosen for himself.
    drop() {
      it.small = false
      if (was) keep((was = null))
    },
  }
  page?.addEventListener?.('visibilitychange', () => (page.hidden ? clear() : mark()))
  frame?.addEventListener?.('pagehide', clear)
  frame?.addEventListener?.('pageshow', (e) => e.persisted && mark())
  mark()
  return it
}
