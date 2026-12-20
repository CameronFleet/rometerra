// Playtest helper (20 Dec): plays a running quest arena fight (arena-view.js) inside the page, as a careful
// phone player: taps Ready, then taps the real Dodge button when a red telegraph is about to land under Lucius
// and Guard when a gold one is, and walks nowhere (auto-retaliate closes in). Lost: Try again (steadier after
// two). Ends on the win card's Continue. Returns { result, dodges, guards, tries, ms, last }.
export async function arenaPlay(page, { maxMs = 180000, retry = true, before = null } = {}) {
  await page.waitForFunction(() => window.__arena?.state, null, { timeout: 30000 })
  if (before) await before()
  return page.evaluate(
    ({ maxMs, retry }) =>
      new Promise((done) => {
        const A = window.__arena
        const root = document.querySelector('#arena')
        const press = (k) => {
          const el = root.querySelector('[data-ar="' + k + '"]')
          el?.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true, pointerId: 7, pointerType: 'touch', isPrimary: true }))
          el?.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, cancelable: true, pointerId: 7, pointerType: 'touch', isPrimary: true }))
        }
        const t0 = performance.now()
        const out = { result: null, dodges: 0, guards: 0, tries: 1, ms: 0, last: null }
        const iv = setInterval(() => {
          const st = A.state
          out.ms = performance.now() - t0
          if (!st || out.ms > maxMs) {
            clearInterval(iv)
            out.result = st ? 'timeout' : A.result || 'ended'
            return done(out)
          }
          out.last = st
          const card = root.querySelector('.ar-card')
          if (!card.hidden) {
            const b = card.querySelector('[data-ar="ready"],[data-ar="won"]') || (retry ? card.querySelector(out.tries >= 3 ? '[data-ar="steady"],[data-ar="again"]' : '[data-ar="again"]') : card.querySelector('[data-ar="lost"]'))
            if (b && !b.dataset.botAt) {
              b.dataset.botAt = '1'
              if (b.dataset.ar === 'again' || b.dataset.ar === 'steady') out.tries++
              setTimeout(() => b.click(), 250)
            }
            return
          }
          if (st.status !== 'play') return
          for (const f of st.foes) {
            const t = f.tele
            if (!t) continue
            if (t.parry && t.left < 0.32 && !st.guard) {
              press('guard')
              out.guards++
            } else if (!t.parry && t.inside && t.left < 0.38 && !st.iframe) {
              press('dodge')
              out.dodges++
            }
          }
        }, 40)
      }),
    { maxMs, retry },
  )
}
