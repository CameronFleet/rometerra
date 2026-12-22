// Playtest helper: plays a running quest fight (arena-view.js) inside the page as a careful player on the street's
// combat: attack the nearest man (as tapping him), and when a telegraph is filling under Lucius, walk out of it
// (as tapping the street). Lost: Try again (steadier after two). Ends on the win card's Continue.
// Returns { result, steps, tries, ms, last }.
export async function arenaPlay(page, { maxMs = 240000, retry = true, before = null } = {}) {
  await page.waitForFunction(() => window.__arena?.state, null, { timeout: 30000 })
  if (before) await before()
  return page.evaluate(
    ({ maxMs, retry }) =>
      new Promise((done) => {
        const A = window.__arena
        const out = { result: null, steps: 0, tries: 1, ms: 0, last: null }
        const seen = new Set()
        const t0 = performance.now()
        // Where to stand to leave a telegraph: the game's own nearest clear stone (arena.js safeSpot), else straight out.
        const leave = (t, me, from) => {
          let dx, dz, k
          if (t.sh === 'line') {
            const side = (me.x - t.x) * Math.cos(t.a) - (me.z - t.z) * Math.sin(t.a) >= 0 ? 1 : -1
            ;[dx, dz, k] = [Math.cos(t.a) * side, -Math.sin(t.a) * side, t.w / 2 + 1]
          } else if (t.sh === 'ring') [dx, dz, k] = [t.x - me.x, t.z - me.z, Math.max(0.3, Math.hypot(t.x - me.x, t.z - me.z) - (t.r2 || 0) + 0.6)]
          else if (Math.hypot(me.x - t.x, me.z - t.z) > 0.5) [dx, dz, k] = [me.x - t.x, me.z - t.z, t.r - Math.hypot(me.x - t.x, me.z - t.z) + 1]
          else [dx, dz, k] = [me.z - from.z, -(me.x - from.x), t.r + 1]
          const n = Math.hypot(dx, dz) || 1
          return { x: Math.round(me.x + (dx / n) * k), z: Math.round(me.z + (dz / n) * k) }
        }
        const iv = setInterval(() => {
          const st = A.state
          out.ms = performance.now() - t0
          if (!st || out.ms > maxMs) {
            clearInterval(iv)
            out.result = st ? 'timeout' : A.result || 'ended'
            return done(out)
          }
          out.last = st
          const card = document.querySelector('#questFight')
          if (!card.hidden) {
            const b = card.querySelector('[data-qf="won"]') || (retry ? card.querySelector(out.tries >= 3 ? '[data-qf="steady"],[data-qf="again"]' : '[data-qf="again"]') : card.querySelector('[data-qf="lost"]'))
            if (b && !b.dataset.bot) {
              b.dataset.bot = '1'
              if (b.dataset.qf !== 'won') out.tries++
              setTimeout(() => b.click(), 250)
            }
            return
          }
          if (st.status !== 'play') return
          for (const [f, t] of st.foes.flatMap((f) => [f.tele, ...(f.more || [])].map((t) => [f, t]))) {
            const key = f.i + ':' + (t && Math.round(t.x * 10) + ',' + Math.round(t.z * 10) + ',' + Math.round(st.t / 400))
            if (t && t.inside && t.left < 1500 && !seen.has(key)) {
              seen.add(key)
              const q = A.spot?.() || leave(t, st.me, f)
              A.walk(q.x, q.z)
              out.steps++
              return
            }
          }
          if (!st.engaged && !st.foes.some((f) => f.tele?.inside || f.more?.some((t) => t.inside))) {
            const near = st.foes.filter((f) => f.hp > 0).sort((a, b) => Math.hypot(a.x - st.me.x, a.z - st.me.z) - Math.hypot(b.x - st.me.x, b.z - st.me.z))[0]
            if (near && performance.now() - (out.at || 0) > 900) {
              out.at = performance.now()
              A.engage(near.i)
            }
          }
        }, 60)
      }),
    { maxMs, retry },
  )
}
