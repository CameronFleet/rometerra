// The picture that stands for the load. show(p): 0 to 1, never backwards. Only transform and opacity change, by transitions
// that run on without the script, which is busy building the city.
globalThis.romeDawn = (art) => {
  let root = document.querySelector('#dawn'), welcome = document.querySelector('#welcome'), T = document.querySelector('#tally'), strips = [] // (let go of in remove)
  const still = matchMedia('(prefers-reduced-motion:reduce)').matches
  const $ = (s) => document.querySelector('#dawn ' + s), all = (s) => [...document.querySelectorAll('#dawn ' + s)]
  const ease = 'cubic-bezier(.2,.6,.4,1)', smooth = (a, b, p) => { const k = Math.min(1, Math.max(0, (p - a) / (b - a))); return k * k * (3 - 2 * k) }
  for (const L of 'RAHEBCD') for (const m of ['night', 'dawn']) { const i = document.createElement('img'); i.alt = ''; i.setAttribute('src', art + m + '-' + L + '.webp'); $('#l' + L).append(i) }
  let r = 5
  const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647
  $('.flock').innerHTML = Array.from({ length: 13 }, (_, i) => `<div class="bird" style="left:${rnd() * 70 - 30}px;top:${rnd() * 26}px;--s:${(0.8 + rnd() * 0.9).toFixed(2)};--t:${(rnd() * 1.1).toFixed(2)}s;--x:${Math.round(90 + rnd() * 210) * (i % 5 ? 1 : -1)}px;--y:${Math.round(-190 - rnd() * 190)}px"><i style="animation-delay:-${(i * 0.07).toFixed(2)}s"></i><i style="animation-delay:-${(i * 0.07).toFixed(2)}s"></i></div>`).join('')
  // when each rises, how far from below (share of its height), when the light reaches it, how it drifts as the lens climbs
  const LAY = { R: [-1, 0, 0, 0.25, 0.75, 0], A: [0.04, 0.26, 24, 0.4, 0.8, 0.6], H: [-1, 0, 0, 0.45, 0.88, 0.9], C: [0.24, 0.5, 34, 0.62, 0.97, 2.4], E: [0.46, 0.7, 30, 0.6, 0.93, 1.1], B: [0.66, 0.9, 46, 0.7, 0.96, 1.5], D: [-1, 0, 0, 0.72, 1, 6] }
  const set = (e, o, ms, how = ease) => { for (const k in o) if (e.style[k] !== o[k]) { e.style.transition = `transform ${ms}ms ${how},opacity ${ms}ms linear`; e.style[k] = o[k] } }
  let last = -1, said, gone = false
  const roman = (n) => [[100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']].reduce((s, [v, c]) => { while (n >= v) (s += c), (n -= v); return s }, '')
  T.innerHTML = '<div class="num"><b></b><span></span></div><div class="road"><i></i></div><p></p><button hidden>Try again</button>'
  T.querySelector('button').onclick = () => location.reload()
  const whole = (p) => Math.floor(p * 100 + 1e-6)
  // The picture at p, reached in ms.
  function picture(p, ms, how) {
    for (const L in LAY) {
      const [a, b, from, l0, l1, drift] = LAY[L], k = smooth(a, b, p), e = $('#l' + L)
      set(e, { transform: `translateY(${((1 - k) * from + p * drift).toFixed(2)}%)`, opacity: String(Math.min(1, k * 2.5)) }, ms, how)
      set(e.children[1], { opacity: smooth(l0, l1, p).toFixed(3) }, ms, how)
    }
    set($('.sky.d'), { opacity: smooth(0.1, 0.85, p).toFixed(3) }, ms, how)
    set($('.low'), { opacity: (1 - smooth(0.7, 1, p)).toFixed(3) }, ms, how)
    set($('.stars'), { opacity: (0.75 * (1 - smooth(0.1, 0.5, p))).toFixed(3) }, ms, how)
    set($('.sun'), { transform: `translateY(calc(var(--h)*(.2 - var(--climb)*${p.toFixed(4)})))`, opacity: (0.25 + 0.75 * smooth(0, 0.5, p)).toFixed(3) }, ms, how)
    set($('.rays'), { opacity: smooth(0.55, 1, p).toFixed(3) }, ms, how)
    for (const m of all('.mist')) set(m, { opacity: (m.classList.contains('g') ? smooth(0.4, 0.9, p) * 0.9 : 1 - smooth(0.35, 0.85, p)).toFixed(3) }, ms, how)
    set($('.cam'), { transform: `scale(${(1 + 0.07 * p).toFixed(4)})` }, ms, how)
    if (!still && p > 0.6) $('.flock').classList.add('go')
  }
  // It starts at night at once: eased in, the sun would first sink from where the page had it.
  picture(still ? 1 : 0, 0)
  root.offsetWidth
  return {
    show(p, words, ms = 900) {
      p = Math.max(last, Math.min(1, p))
      if (p === last && words === said) return
      last = p
      said = words
      T.querySelector('.num').classList.remove('creeps')
      for (const a of strips.splice(0)) a.cancel()
      for (const i of T.querySelectorAll('.num i')) i.remove()
      picture(still ? 1 : p, still ? 0 : ms)
      const n = whole(p)
      T.querySelector('b').textContent = roman(n) || 'N'; T.querySelector('span').textContent = n + '%'
      set(T.querySelector('.road i'), { transform: `translateX(${(p * 100 - 100).toFixed(2)}%)` }, Math.min(ms, 300))
      T.setAttribute('aria-valuenow', n)
      T.setAttribute('aria-valuetext', n + '%. ' + (words || ''))
      if (words) T.querySelector('p').textContent = words
    },
    // On its way for `ms` without the script: the picture, the line, and the number as a strip of all it will be, moved along.
    creep({ from, to, ms }) {
      const a = whole(from), b = whole(to), n = b - a
      if (still || n < 1) return
      picture(to, ms, 'linear')
      set(T.querySelector('.road i'), { transform: `translateX(${(to * 100 - 100).toFixed(2)}%)` }, ms, 'linear')
      const share = (k) => Math.min(1, Math.max(0, ((a + k) / 100 - from) / (to - from))) // when it turns to its k-th number
      const steps = []
      for (let k = 0; k <= n; k++) {
        const transform = `translateY(${-k * 1.2}em)`
        steps.push({ transform, offset: k ? share(k) : 0 }, { transform, offset: k < n ? Math.max(k ? share(k) : 0, share(k + 1) - 0.0001) : 1 })
      }
      for (const [e, say] of [[T.querySelector('b'), (v) => roman(v) || 'N'], [T.querySelector('span'), (v) => v + '%']]) {
        const strip = document.createElement('i')
        strip.innerHTML = Array.from({ length: n + 1 }, (_, k) => say(a + k)).join('<br>')
        e.append(strip)
        strips.push(strip.animate(steps, { duration: ms, fill: 'both' }))
      }
      T.querySelector('.num').classList.add('creeps')
    },
    trouble(on) { T.querySelector('button').hidden = !on },
    remove,
    // Begin is there (main.js has written it). The picture stays behind it until seen() says the city can be: then the light
    // breaks over the roofs, and the game's own picture is what is left when it goes. After a short load, a plain fade.
    finish(ms, seen) {
      root.classList.add('leaves')
      welcome.classList.add('loading', 'arrived')
      // (Said over the picture; it takes no room, so the title doesn't move.)
      const built = document.createElement('p')
      built.id = 'built'
      built.role = 'status'
      built.textContent = said
      welcome.querySelector('.mast').append(built)
      const go = (e, k, o) => e && e.animate(k, { fill: 'both', ...o }), from = performance.now()
      const leave = () => {
        go(built, [{ opacity: 1 }, { opacity: 0 }], { duration: 700, delay: still || ms < 2500 ? 1200 : 700 }).onfinish = () => built.remove()
        const begun = !document.body.classList.contains('opening')
        if (still || begun || ms < 2500) {
          go(root, [{ opacity: 1 }, { opacity: 0 }], { duration: still ? 1 : 350 })
          welcome.classList.remove('loading')
          return setTimeout(remove, 400)
        }
        go($('.flash'), [{ opacity: 0 }, { opacity: 0.92, offset: 0.42 }, { opacity: 0.92, offset: 0.5 }, { opacity: 0 }], { duration: 2200, easing: 'ease-in-out' })
        go($('.sun u'), [{ transform: 'none' }, { transform: 'scale(2.6)' }], { duration: 1000, easing: 'ease-in' })
        go($('.cam'), [{ transform: 'scale(1.07)' }, { transform: 'scale(1.32)' }], { duration: 1150, easing: 'ease-in' })
        for (const q of ['.cam', '.sky.n', '.sky.d', '.veil:not(.low)']) go($(q), [{ opacity: 1 }, { opacity: 0 }], { duration: 160, delay: 960 })
        go(root, [{ backgroundColor: '#0d1024' }, { backgroundColor: '#0d102400' }], { duration: 1, delay: 1000 })
        setTimeout(() => welcome?.classList.remove('loading'), 1000)
        setTimeout(remove, 2300)
        document.querySelector('#begin')?.addEventListener('click', remove)
      }
      const look = () => gone || (seen() && (performance.now() - from > 900 || ms < 2500 || !document.body.classList.contains('opening')) ? leave() : setTimeout(look, 60))
      look()
    },
  }
  // Nothing of it stays: no picture, no layer, and nothing that still holds one. (An animation that has ended and keeps its last
  // picture holds what it moved; rome.load holds this whole function.)
  function remove() {
    if (gone) return
    gone = true
    welcome.classList.remove('loading')
    for (const i of all('img')) i.removeAttribute('src')
    const held = [...strips.splice(0), ...(root.getAnimations?.({ subtree: true }) ?? [])]
    root.remove()
    T.remove()
    for (const a of held) a.cancel()
    root = welcome = T = null
    if (!document.body.classList.contains('opening')) document.querySelector('#built')?.remove()
  }
}
