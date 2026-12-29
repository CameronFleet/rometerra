// The end of a whole quest, on a page of its own: "Quest complete", the quest's name very large, a laurel that opens, then what
// he was paid, a line each, and one button. quests-view.js fills the story card (#questCard) with it, so everything that waits for
// a story card waits for this too. Everything here is already paid and saved: this only counts it again (rewardRows).
// The moment lasts about 1.6 seconds; a tap anywhere goes to its end. After it nothing moves and nothing runs.
import { level, xpFor } from '../player/xp.js'
import { icon } from './icons.js'

const esc = (t) => String(t ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
// What a reward opens, in the player's words. A vow has a line of its own.
const OPENS = { feud: 'The Feud', grain: 'The grain story', aerarium: 'The Aerarium', litters: 'Litters for hire', clerks: 'Work for clerks', auctions: 'Work at the auctions', pietas: 'A new skill, Pietas', 'athletics-laps': 'Laps at the Circus' }
// The rewards as complete() paid them, one line each: { icon, n?, text, more?, up?, bar? }. s: the save, already paid.
// names: { item, kit, paper, vow } turn a key into its name.
export function rewardRows(r, s, names = {}) {
  const say = (kind, k) => names[kind]?.(k) || k
  const rows = []
  if (r.gold) rows.push({ icon: 'coin', n: r.gold, text: r.gold === 1 ? 'denarius' : 'denarii' })
  for (const [k, n] of Object.entries(r.xp || {}).sort((a, b) => b[1] - a[1])) {
    if (!n) continue
    const now = s.xp[k], lv = level(now), was = level(now - n), from = xpFor(lv), to = xpFor(lv + 1)
    rows.push({ icon: k, n, text: k + ' XP', skill: k, more: 'Level ' + lv, up: lv > was ? lv : 0, bar: to > from ? Math.min(1, (now - from) / (to - from)) : 1 })
  }
  for (const [k, n] of Object.entries(r.items || {})) rows.push({ icon: k, n, text: say('item', k) })
  for (const k of r.kit || []) rows.push({ icon: k, text: say('kit', k) })
  if (r.dignitas) rows.push({ icon: 'medal', n: r.dignitas, text: 'Dignitas' })
  if (r.papers?.length) rows.push({ icon: 'scroll', text: r.papers.length > 1 ? r.papers.length + ' new papers' : 'New paper', more: r.papers.length > 1 ? '' : say('paper', r.papers[0]) })
  for (const k of r.vows || []) rows.push({ icon: 'Pietas', text: 'New vow', more: say('vow', k) })
  // (An older save had the grain story and the Feud from the start.)
  const open = (r.unlocks || []).filter((k) => OPENS[k] && (s.opening || !['feud', 'grain'].includes(k)))
  if (open.length) rows.push({ icon: 'map', text: 'Now open', more: open.map((k) => OPENS[k]).join(' · ') })
  return rows
}
// The closing words, short: all of them if they are, else as many of the last sentences as fit (the Journal has the rest).
export function closing(text, most = 170) {
  text = String(text || '').replace(/\s+/g, ' ').trim()
  if (text.length <= most) return text
  const all = text.match(/[^.!?]+[.!?]+[”’]*\s*/g) || [text]
  let out = ''
  while (all.length && (out ? (all.at(-1) + out).length <= most : true)) out = all.pop() + out
  return out.trim()
}

// What stands on the medallion: the skill he was paid most in, or the quest's own sign.
const spokes = [0, 45, 90, 135].map((a) => `<path d="M32 9V55" transform="rotate(${a} 32 32)"/>`).join('')
const SIGNS = { 'both-hands': `<g fill="none" stroke="#7a3f14" stroke-width="9"><circle cx="32" cy="32" r="24"/><g stroke-width="7">${spokes}</g></g><g fill="none" stroke="#ffd27a" stroke-width="5"><circle cx="32" cy="32" r="24"/><g stroke-width="3.4">${spokes}</g></g><circle cx="32" cy="32" r="7" fill="#ffd27a" stroke="#7a3f14" stroke-width="2"/>` } // a racing chariot's wheel
// ---- The picture. One laurel branch, its leaves in pairs from the foot to the tip; the other is its mirror image.
const leaf = (x, y, a, i, big) => `<path style="--i:${i}" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${a.toFixed(0)}) scale(${big.toFixed(2)})" d="M0 0C4-7 13-9 21-3 14 4 5 5 0 0Z"/>`
function branch() {
  let leaves = ''
  const at = (t) => [100 - 62 * Math.sin(t), 90 + 62 * Math.cos(t)]
  for (let i = 0; i < 9; i++) {
    const t = 0.32 + i * 0.285, [x, y] = at(t), along = 180 + (t * 180) / Math.PI, big = 1.12 - i * 0.045
    leaves += leaf(x, y, along - 34, i, big) + leaf(x, y, along + 40, i, big * 0.86)
  }
  const [x, y] = at(0.05), [u, v] = at(2.75)
  return `<path class="stem" pathLength="1" d="M${x} ${y}A62 62 0 0 1 ${u} ${v}"/>${leaves}`
}
const wreath = (inside) =>
  `<svg class="wreath" viewBox="0 0 200 180" aria-hidden="true"><defs><linearGradient id="dnG" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#fff0b0"/><stop offset=".5" stop-color="#f0b843"/><stop offset="1" stop-color="#a9661c"/></linearGradient><linearGradient id="dnL" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#cfdf8a"/><stop offset="1" stop-color="#5f8a3e"/></linearGradient></defs>` +
  `<g class="coin"><circle cx="100" cy="90" r="41" fill="url(#dnG)"/><circle cx="100" cy="90" r="35" fill="#8f2f1f" stroke="#ffe08a" stroke-width="1.5"/><svg x="74" y="64" width="52" height="52" viewBox="0 0 64 64">${inside}</svg></g>` +
  `<g class="l">${branch()}</g><g transform="translate(200 0) scale(-1 1)"><g class="l">${branch()}</g></g></svg>`
// Petals and coins fall once. Not at random, so that two pictures of it are alike.
const fall = (many) =>
  Array.from({ length: many }, (_, i) => {
    const r = (k) => ((Math.sin(i * 12.9898 + k * 78.233) * 43758.5453) % 1 + 1) % 1
    return `<i class="${i % 3 ? 'petal' : 'gold'}" style="left:${(r(1) * 100).toFixed(1)}%;--d:${(r(2) * 0.45).toFixed(2)}s;--t:${(1 + r(3) * 0.5).toFixed(2)}s;--x:${(r(4) * 90 - 45).toFixed(0)}px;--r:${(r(5) * 720 - 360).toFixed(0)}deg;--s:${(0.7 + r(6) * 0.7).toFixed(2)}"></i>`
  }).join('')

const rowHtml = (r, i) =>
  `<li style="--i:${i}"${r.up ? ' class="up"' : ''}><span class="ic">${icon(r.icon).replace('undefined', '')}</span><span class="tx"><b>${r.n ? `+<span data-n="${r.n}">${r.n}</span> ` : ''}${esc(r.text)}</b>${r.up ? '' : r.more ? `<small>${esc(r.more)}</small>` : ''}${r.bar != null && !r.up ? `<em><i style="width:${Math.round(r.bar * 100)}%"></i></em>` : ''}</span>${r.up ? `<strong>Level ${r.up}!</strong>` : ''}</li>`

// How many letters the longest line of the name has, on one line or on two: its size goes by that (done.css).
export function longest(name) {
  if (name.length <= 14) return Math.max(9, name.length)
  const words = name.split(' ')
  let best = name.length
  for (let i = 1; i < words.length; i++) best = Math.min(best, Math.max(words.slice(0, i).join(' ').length, words.slice(i).join(' ').length))
  return Math.max(9, best)
}
const LASTS = 1700, COUNT = 560
// Fills `card` and shows it. { id, name, rows, words, open, button, main } ; onDone once, when he goes on.
export function showDone(card, { id, name, rows, words = '', open = '', button = 'Continue', main = true }, onDone) {
  const still = document.body.classList.contains('still') || matchMedia('(prefers-reduced-motion: reduce)').matches
  const best = rows.find((r) => r.skill)?.icon || 'medal'
  card.className = 'won' + (main ? ' main' : '') + (still ? ' end' : '')
  delete card.dataset.quest
  card.innerHTML =
    `<article class="${rows.length > 5 ? 'many' : ''}" aria-label="Quest complete: ${esc(name)}" style="--long:${longest(name)}">` +
    (still ? '' : `<div class="fall" aria-hidden="true">${fall(main ? 34 : 16)}</div>`) +
    `<p class="top">Quest complete</p><h2>${esc(name)}</h2><div class="moment" aria-hidden="true"><div class="glow"></div>${wreath(SIGNS[id] || icon(best).replace(/^<svg[^>]*>|<\/svg>$/g, ''))}</div>` +
    `<ul>${rows.map(rowHtml).join('')}</ul>` +
    `<div class="foot">${words ? `<p class="words">${esc(words)}</p>` : ''}${open ? `<p class="open">${esc(open)}</p>` : ''}<button class="action primary">${esc(button)}</button></div></article>`
  card.hidden = false
  const page = card.firstElementChild, mine = () => card.firstElementChild === page && !card.hidden // (another card may take its place)
  const began = performance.now(), figures = [...card.querySelectorAll('[data-n]')]
  let ended = still, frame = 0, timer = 0, endedAt = -1e9
  const end = () => {
    if (ended) return
    ended = true
    endedAt = performance.now()
    cancelAnimationFrame(frame)
    clearTimeout(timer)
    if (!mine()) return
    for (const el of figures) el.textContent = el.dataset.n
    card.querySelector('.fall')?.remove()
    card.classList.add('end')
  }
  if (!still) {
    // The figures count up as their lines come in (done.css: line i at 0.55 + 0.11 i seconds).
    const count = (t) => {
      if (ended || !mine()) return
      for (const el of figures) {
        const i = +el.closest('li').style.getPropertyValue('--i'), u = Math.max(0, Math.min(1, (t - began - 550 - i * 110) / COUNT))
        el.textContent = Math.round(el.dataset.n * (1 - (1 - u) ** 3))
      }
      frame = requestAnimationFrame(count)
    }
    count(began)
    timer = setTimeout(end, Math.max(LASTS, 650 + rows.length * 110 + COUNT))
  }
  // The first tap, wherever it lands, goes to the end; one that follows at once is the same tap twice.
  card.onclick = (e) => {
    if (!mine()) return void (card.onclick = null)
    if (!ended) return end()
    if (!e.target.closest('button') || performance.now() - endedAt < 300) return
    card.onclick = null
    card.hidden = true
    onDone?.()
  }
}
// An errand, a delivery or an odd job done: a small one that stands in nobody's way. It takes its turn with the other notices
// (notices.js) for two and a half seconds; nothing to tap. was: { gold, xp } before it was paid.
export function errandDone(notices, name, was, s) {
  const xp = Object.fromEntries(Object.keys(s.xp).map((k) => [k, s.xp[k] - (was.xp[k] || 0)]).filter(([, n]) => n > 0))
  const rows = rewardRows({ gold: Math.max(0, s.gold - was.gold), xp }, s)
  let el = document.querySelector('#errandDone')
  if (!el) {
    el = document.createElement('div')
    el.id = 'errandDone'
    el.setAttribute('role', 'status')
    el.hidden = true
    document.body.append(el)
  }
  const hide = () => (el.hidden = true)
  notices.push({
    id: 'errand', secs: 2.5, hide, cover: hide,
    show() {
      el.innerHTML = `<svg class="wreath" viewBox="0 0 200 180" aria-hidden="true"><g class="l">${branch()}</g><g transform="translate(200 0) scale(-1 1)"><g class="l">${branch()}</g></g><path d="M68 92l23 23 42-47" fill="none" stroke="#ffd98a" stroke-width="15" stroke-linecap="round" stroke-linejoin="round"/></svg><div><b>${esc(name)}</b><span>${rows.map((r) => `<i>${icon(r.icon)}+${r.n} ${esc(r.text)}</i>`).join('')}</span></div>`
      el.hidden = false
    },
  })
}
