// What the games at the baths' side have in common (trigon-view.js, wrestle-view.js): the look of their screen, the card before
// and after, Lucius bent to a pose of routines.js, and somebody stepping aside to watch.
export const { sin, cos, min, max, abs, atan2, hypot, PI } = Math
export const ease = (v) => { const t = min(1, max(0, v)); return t * t * (3 - 2 * t) }, mix = (a, b, k) => a + (b - a) * k, wrap = (a) => atan2(sin(a), cos(a))
export const css = `
.bathPlay{position:fixed;inset:0;z-index:40;touch-action:none;user-select:none;-webkit-user-select:none;color:#fff6df;font:600 15px/1.25 system-ui}
.bathPlay .top{position:absolute;top:calc(env(safe-area-inset-top) + 10px);left:12px;right:12px;display:flex;justify-content:center;gap:8px;pointer-events:none}
.bathPlay .top>div{min-width:84px;padding:6px 10px;border-radius:10px;background:#1d2b2ee0;text-align:center}
.bathPlay .top b{display:block;font:700 14px/1.2 Cinzel,serif}.bathPlay .top i{font-style:normal;letter-spacing:3px;color:#ff9d7a}
.bathPlay .clock{color:#ffe1ab;font:700 22px/1.5 Cinzel,serif}
.bathPlay .leave{position:absolute;right:12px;top:calc(env(safe-area-inset-top) + 74px);min-width:44px;min-height:44px;border-radius:12px;border:1px solid #ffffff55;background:#1d2b2ecc;color:#fff;font-size:20px}
.bathPlay .side{position:absolute;bottom:calc(env(safe-area-inset-bottom) + 26px);width:40%;padding:14px 0;border-radius:14px;background:#14545ecc;border:1px solid #bfe6e2;text-align:center;pointer-events:none;font:700 17px/1.2 Cinzel,serif}
.bathPlay .side small{display:block;min-height:17px;font:500 13px/1.3 system-ui}
.bathPlay .l{left:16px}.bathPlay .r{right:16px}.bathPlay .side.hit{background:#c8892c}
.bathPlay .say{position:absolute;left:0;right:0;top:27%;text-align:center;font:700 25px/1.2 Cinzel,serif;text-shadow:0 2px 6px #000b;pointer-events:none}
.bathPlay .card{position:absolute;left:16px;right:16px;top:50%;translate:0 -50%;max-width:380px;margin:auto;padding:18px;border-radius:16px;background:#1d2b2ef2;border:1px solid #bfe6e2;text-align:center;font-weight:500}
.bathPlay .card h2{margin:0 0 8px;font:700 22px/1.2 Cinzel,serif;color:#ffe1ab}.bathPlay .card p{margin:6px 0}
.bathPlay .card button{min-height:48px;margin:10px 5px 0;padding:0 20px;border-radius:12px;border:1px solid #bfe6e2;background:#22474c;color:#fff;font:600 16px system-ui}.bathPlay .card .primary{background:#14808a}
.bathPlay [hidden]{display:none!important}
@media (max-height:480px){.bathPlay .side{width:26%;padding:8px 0}.bathPlay .say{top:20%}}`
// The screen: { el, $, say(line, secs), lay(title, html, go), card, frame(dt), close() }. press(side): a tap on the left 1 or right 2.
export function screen({ id, html, more = '', leave, press, go, quit }) {
  const el = document.createElement('div'), style = document.createElement('style')
  el.id = id
  el.className = 'bathPlay'
  style.textContent = css + more
  el.innerHTML = html + `<button class="leave" aria-label="${leave}">×</button><div class="say" aria-live="polite"></div><div class="card" hidden></div>`
  document.body.append(style, el)
  document.body.classList.add('bathGame')
  const $ = (q) => el.querySelector(q), card = $('.card'), line = $('.say')
  let left = 0
  el.addEventListener('pointerdown', (e) => { if (e.target.closest('button,.card')) return; e.preventDefault(); e.stopPropagation(); press(e.clientX < innerWidth / 2 ? 1 : 2) })
  for (const k of ['pointerup', 'pointermove', 'wheel']) el.addEventListener(k, (e) => e.stopPropagation())
  el.addEventListener('click', (e) => { e.stopPropagation(); const k = e.target.closest('[data-k]')?.dataset.k; if (e.target.closest('.leave') || k === 'leave') quit(); else if (k === 'go') (card.hidden = true), go() })
  return {
    el, $, card,
    say(text, secs = 1.1) { line.textContent = text; left = secs },
    flash(side) { const q = $(side === 1 ? '.l' : '.r'); q.classList.add('hit'); setTimeout(() => q.classList.remove('hit'), 160) },
    lay(title, body, start) {
      card.innerHTML = `<h2></h2>${body}<button class="primary" data-k="go"></button><button data-k="leave"></button>`
      card.querySelector('h2').textContent = title
      card.querySelector('[data-k=go]').textContent = start
      card.querySelector('[data-k=leave]').textContent = leave
      card.hidden = false
    },
    frame(dt) { if (left > 0 && (left -= dt) <= 0) line.textContent = '' },
    close() { el.remove(); style.remove(); document.body.classList.remove('bathGame') },
  }
}
// Lucius in a pose of routines.js (animation.js has set him upright just before).
export function bend(a, o) {
  a.body.rotation.x = o.lean
  if (a.head) a.head.rotation.x = o.head
  for (const [i, arm, out, elbow] of [[0, 'armR', -o.outR, 'elbR'], [2, 'armL', o.outL, 'elbL']]) { a.limbs[i].rotation.set(o[arm], 0, out, 'YXZ'); if (a.joints[i]) a.joints[i].rotation.x = o[elbow] }
  for (const [i, hip, knee] of [[1, 'hipR', 'kneeR'], [3, 'hipL', 'kneeL']]) { a.limbs[i].rotation.x = o[hip]; if (a.joints[i]) a.joints[i].rotation.x = o[knee] }
}
// Whoever had his place walks to `to`, turns to `mid` and watches; back(): as if nothing had been.
export function aside(q, to, mid) {
  const from = { x: q.x, z: q.z }, began = performance.now()
  q.puppet = (q, o) => {
    const now = performance.now(), k = ease((now - began) / 1700)
    q.x = mix(from.x, to.x, k); q.z = mix(from.z, to.z, k)
    o.X = q.x; o.Z = q.z; o.yaw = q.yaw = atan2(mid.x - q.x, mid.z - q.z)
    if (k > 0.02 && k < 0.98) { const w = sin(now / 110) * 0.8; o.hipR = 0.5 * w; o.hipL = -0.5 * w; o.armR = -0.4 * w; o.armL = 0.4 * w } else { o.armL = -1; o.elbL = -0.9; o.armR = -0.9 + (document.body.classList.contains('still') ? 0 : 0.1 * sin(now / 250)); o.elbR = -1.2 }
  }
  return () => { q.puppet = null; q.x = from.x; q.z = from.z }
}
// The result, told the same way after any of them.
export const result = (T, last, r, lines) => `${lines.map((l) => `<p>${l}</p>`).join('')}<p>+${last.xp} Athletics${last.first ? ' · ' + T.first : ''}</p><p><small>${T.tally.replace('{won}', r.won).replace('{played}', r.played)}</small></p>`
