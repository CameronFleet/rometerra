// Plays a running Round 13 street mini-game to a win through the real UI:
// taps or clicks (and keys on desktop) for the turn-based ones, and pointer or
// key events dispatched in the page for the split-second ones (pouring,
// beats, herding) where a round trip from Node would be too slow.
import { reading, escape, weights, N, PEN } from '../src/minigames/minigames.js'

export const snap = (page) =>
  page.evaluate(() => {
    const c = document.querySelector('.mgCanvas')
    if (!c?.mg) return null
    const b = c.getBoundingClientRect()
    const st = JSON.parse(JSON.stringify({ ...c.mg, rand: 0, reach: 0 }, (k, v) => (v === Infinity ? 1e9 : v)))
    return { st, regions: c.regions, box: { x: b.left, y: b.top, w: b.width, h: b.height, k: b.width / c.cssW } }
  })

function plan(st) {
  let best = null
  const rec = (i, pan) => {
    if (i === weights.length) {
      const sum = pan.reduce((a, p, j) => a + p * weights[j][1], 0)
      if (sum === st.target && (!best || pan.filter(Boolean).length < best.filter(Boolean).length)) best = pan
      return
    }
    for (const p of st.have[i] ? [0, 1, -1] : [0]) rec(i + 1, [...pan, p])
  }
  rec(0, [])
  return best
}

// In-page player for the timing games. Self-contained: Playwright ships it as source.
async function reflex({ keys }) {
  const c = document.querySelector('.mgCanvas'),
    st = c.mg
  const b = () => c.getBoundingClientRect()
  const ptr = (type, x, y) =>
    c.dispatchEvent(
      new PointerEvent(type, {
        bubbles: true,
        cancelable: true,
        pointerId: 7,
        pointerType: keys ? 'mouse' : 'touch',
        isPrimary: true,
        buttons: type === 'pointerup' ? 0 : 1,
        clientX: b().left + (x * b().width) / c.cssW,
        clientY: b().top + (y * b().width) / c.cssW,
      }),
    )
  // Real keys target the focused element, so the game's window capture listener sees them first.
  const key = (type, k) =>
    (document.activeElement || document.body).dispatchEvent(new KeyboardEvent(type, { key: k, bubbles: true, cancelable: true }))
  let holding = false,
    dragging = false
  const W = 1.7
  const until = performance.now() + 90000
  while (st.status === 'play') {
    await new Promise(requestAnimationFrame)
    if (!c.isConnected || performance.now() > until) return 'stalled at t=' + st.t.toFixed(2)
    if (st.id === 'modius') {
      if (!st.pouring && !holding) {
        holding = true
        keys ? key('keydown', ' ') : ptr('pointerdown', 40, 40)
      } else if (st.pouring && st.fill >= st.lo + st.band * 0.3) {
        holding = false
        keys ? key('keyup', ' ') : ptr('pointerup', 40, 40)
      } else if (!st.pouring) holding = false
    } else if (st.id === 'tibia') {
      const n = st.notes.find((n) => !n.hit && !n.gone)
      if (n && st.t >= n.t - 0.01) {
        keys ? (key('keydown', ' '), key('keyup', ' ')) : ptr('pointerdown', 50, 50)
        n.pressed = true
        await new Promise(requestAnimationFrame)
      }
    } else if (st.id === 'anseres') {
      const g = st.geese
        .filter((g) => !g.penned)
        .sort((a, z) => Math.hypot(a.x - W + 0.5, a.y - 0.4) - Math.hypot(z.x - W + 0.5, z.y - 0.4))[0]
      if (!g) continue
      const gx = W - 0.25,
        gy = 0.2,
        dx = g.x - gx,
        dy = g.y - gy,
        d = Math.hypot(dx, dy) || 1
      const tx = ((g.x + (dx / d) * 0.2) / W) * c.cssW,
        ty = ((g.y + (dy / d) * 0.2) * b().height * c.cssW) / b().width
      ptr(dragging ? 'pointermove' : 'pointerdown', tx, ty)
      dragging = true
    }
  }
  return st.status
}

export async function playToWin(page, { phone }) {
  const first = await snap(page)
  if (!first) throw new Error('no mini-game running')
  const id = first.st.id
  if (['modius', 'tibia', 'anseres'].includes(id)) return page.evaluate(reflex, { keys: !phone && id !== 'anseres' })
  const hit = async (x, y) => (phone ? page.touchscreen.tap(x, y) : page.mouse.click(x, y))
  const press = (k) => page.keyboard.press(k)
  const centre = (box, r) => [box.x + (r.x + r.w / 2) * box.k, box.y + (r.y + r.h / 2) * box.k]
  for (let n = 0; n < 900; n++) {
    const now = await snap(page)
    if (!now || now.st.status !== 'play') return now?.st.status || 'gone'
    const { st, regions, box } = now
    const region = (id) => regions.find((r) => r.id === id)
    if (id === 'auctio') {
      const i = st.bidders.findIndex((b) => b.gesture === 'bid')
      if (i >= 0) phone ? await hit(...centre(box, region('bidder ' + i))) : await press('qweasd'[i])
    } else if (id === 'cipher') {
      const right = reading(st) === st.words[st.score].plain
      if (phone) await hit(...centre(box, region(right ? 'read' : 'right')))
      else await press(right ? 'Enter' : 'ArrowRight')
    } else if (id === 'fur') {
      st.rand = Math.random
      const path = escape(st)
      const gap = path && (path.find((k) => st.gaps.includes(k) && !st.grid[k]) ?? st.gaps.find((k) => !st.grid[k]))
      if (gap != null) {
        const g = region('grid')
        await hit(box.x + (g.x + ((gap % N) + 0.5) * g.cell) * box.k, box.y + (g.y + (Math.floor(gap / N) + 0.5) * g.cell) * box.k)
      }
    } else if (id === 'ignis') {
      if (st.ready) {
        const burning = st.heat.map((h, i) => [h, i]).filter(([h]) => h > 0)
        const hot = burning.filter(([h]) => h > 0.72).sort((a, b) => b[0] - a[0])
        const pick = hot[0] || burning.sort((a, b) => a[0] - b[0])[0]
        if (pick) phone ? await hit(...centre(box, region('fire ' + pick[1]))) : await press(String(pick[1] + 1))
      }
    } else if (id === 'libra') {
      if (!(st.hold > 0)) {
        const p = plan(st)
        const i = p.findIndex((v, j) => v !== st.pan[j])
        if (i >= 0) phone ? await hit(...centre(box, region('weight ' + i))) : await press(String(i + 1))
      }
    }
    await page.waitForTimeout(70)
  }
  return 'stuck'
}
export { PEN }
