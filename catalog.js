// The catalogue of the game: models, people, animations, quests and places. Everything shown comes from cat/, which tools/catalog.mjs makes from the game itself.
import { canvas, show, move, control, away, picture } from './turn.js?v=923d02d5'
import { piece } from './chart.js?v=923d02d5'
const V = '923d02d5' // (the release puts its number here)
const $ = (id) => document.getElementById(id), page = $('page'), find = $('find')
const el = (tag, name, ...inside) => { const e = document.createElement(tag); if (name) e.className = name; e.append(...inside.flat().filter((x) => x !== null && x !== undefined && x !== false && x !== '')); return e }
const link = (to, name, ...inside) => { const a = el('a', name, ...inside); a.href = '#' + to; return a }
const button = (name, act, ...inside) => { const b = el('button', name, ...inside); b.type = 'button'; b.onclick = act; return b }
const kept = new Map(), load = (file) => { if (!kept.has(file)) kept.set(file, import(`./${file}?v=${V}`).then((m) => m.default).catch((e) => { kept.delete(file); throw e })); return kept.get(file) }
const many = (n, one, more = one + 's') => `${n.toLocaleString('en-GB')} ${n === 1 ? one : more}`
const plain = (s) => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
const TABS = [['models', 'Models'], ['people', 'People'], ['animations', 'Animations'], ['quests', 'Quests'], ['places', 'Places']]
let turnNo = 0, all = null

// Everything that has a page, in short: { people, animations, quests, places, models, things }, each a list of { id, name, sub, group, pic, to }.
async function gather() {
  if (all) return all
  const index = await load('cat/index.js'), get = (k) => (index.parts.includes(k) ? load(`cat/${k}.js`) : Promise.resolve([]))
  const [people, animations, quests, places, things, list, names] = await Promise.all([get('people'), get('animations'), get('quests'), get('places'), get('things'), load('list.js').catch(() => []), import(`./names.js?v=${V}`).then((m) => m.names).catch(() => ({}))])
  let live = {}
  try { live = (await import('./live.js?t=' + Date.now())).default?.models || {} } catch {}
  const pic = new Set(index.pics || [])
  const version = new Map(list.map((m) => [m.id, m.v])), shot = (p) => (p && pic.has(p) ? `pics/${p}.jpg` : null)
  all = { index,
    models: list.map((m) => ({ id: m.id, name: names[m.id]?.[0] || m.name, sub: names[m.id]?.[1] || '', group: names[m.id]?.[2] || 'Others', pic: shot(`m-${m.id}-${m.v || 0}`), href: 'model.html#' + m.id, on: live[m.id]?.state === 'live', kinds: m.kinds?.length || 0 })),
    things: things.map((q) => ({ ...q, pic: shot(q.fig), to: 'thing/' + q.id })),
    people: people.map((q) => ({ ...q, sub: q.role, pic: shot(q.fig), to: 'person/' + q.id })),
    animations: animations.map((q) => ({ ...q, sub: q.users || '', pic: shot(q.clip && `a-${q.figure}-${q.clip}`) || shot(q.figure), to: 'animation/' + q.id })),
    every: quests.map((q) => ({ ...q,  pic: shot(q.face), to: 'quest/' + q.id })),
    places: places.map((q) => ({ ...q, sub: q.sub, pic: shot(q.model && `m-${q.model}-${version.get(q.model) || 0}`), to: 'place/' + q.id })) }
  all.quests = all.every.filter((q) => !q.hide) // each quest once; an old version has a page, but no row
  all.by = Object.fromEntries(['people', 'animations', 'quests', 'places', 'things', 'models'].map((k) => [k, new Map(all[k].map((q) => [q.id, q]))]))
  all.by.quests = new Map(all.every.map((q) => [q.id, q]))
  // Two people may share a name: then their trade stands beside it.
  const seen = new Map(); for (const q of all.people) seen.set(q.name, [...(seen.get(q.name) || []), q]); for (const l of seen.values()) if (l.length > 1) for (const q of l) q.twin = q.role || q.group
  return all
}
function image(src, name) {
  if (!src) return el('span', 'noface', (name || '?').replace(/^(the|a|an) /i, '').charAt(0).toUpperCase())
  const i = el('img'); i.loading = 'lazy'; i.decoding = 'async'; i.alt = ''; i.width = i.height = 240; i.src = './' + src + '?v=' + V; return i
}
const card = (q) => { const a = q.href ? el('a', 'card') : link(q.to, 'card'); if (q.href) a.href = q.href; a.append(image(q.pic, q.name), el('b', '', q.name)); if (q.sub) a.append(el('small', '', q.sub)); if (q.tag) a.append(el('i', 'tag ' + (q.tone || ''), q.tag)); return a }
const cards = (list) => el('div', 'cards', list.map(card))
const chip = (q) => q && link(q.to, 'chip', image(q.pic, q.name), el('span', '', q.name, q.twin && el('small', '', q.twin)))
const fold = (title, inside, open = false) => { const d = el('details', 'fold', el('summary', '', title)); let made = false; const make = () => { if (!made) { made = true; d.append(...[inside()].flat().filter(Boolean)) } }; d.addEventListener('toggle', () => d.open && make()); if (open) { make(); d.open = true } return d }
const heading = (t) => el('h2', '', t)

function groups(list, first = []) {
  const m = new Map(first.map((g) => [g, []]))
  for (const q of list) { const g = q.group || 'Others'; if (!m.has(g)) m.set(g, []); m.get(g).push(q) }
  return [...m].filter(([, l]) => l.length)
}
function shelf(title, list, { first, note } = {}) {
  const g = groups(list, first), jump = g.length > 2 && el('div', 'jump', g.map(([name, l], i) => button('', () => { const h = document.getElementById('g' + i); h.scrollIntoView({ block: 'start' }); h.focus({ preventScroll: true }) }, `${name} ${l.length}`)))
  return [el('h1', '', title), note && el('p', 'quiet', note), jump, ...g.flatMap(([name, l], i) => { const h = heading(name); h.id = 'g' + i; h.tabIndex = -1; return [h, cards(l)] })]
}

const pages = {
  async ''() {
    const a = await gather(), n = a.index
    const tile = (to, name, count, pics) => link(to, 'tile', el('span', 'pics', pics.map((q) => image(q.pic, q.name))), el('b', '', name), el('small', '', count))
    const some = (l) => l.filter((q) => q.pic).slice(0, 3)
    const pick = (l, ids) => ids.map((i) => l.find((q) => q.id === i)).filter((q) => q?.pic)
    return [el('div', 'tiles',
      a.quests.length && tile('quests', 'Quests', many(a.quests.length, 'quest'), some(a.quests)),
      tile('models', 'Models', many(a.models.length + a.things.length, 'model'), [...pick(a.models, ['colosseum', 'pantheon', 'insula']), ...some(a.models)].slice(0, 3)),
      a.people.length && tile('people', 'People', many(a.people.length, 'person', 'people and animals'), [...pick(a.people, ['caesar', 'fighter-murmillo', 'big-dogs']), ...some(a.people)].slice(0, 3)),
      a.animations.length && tile('animations', 'Animations', many(a.animations.length, 'animation'), some(a.animations.filter((q) => /work|glad|animal/i.test(q.group)))),
      a.places.length && tile('places', 'Places', many(a.places.length, 'place'), some(a.places))),
      el('p', 'quiet', `From the game as it stands on ${n.day}.`, n.todo ? ' ' + n.todo : '')]
  },
  async models() { const a = await gather(); return shelf('Models', [...a.models.map((q) => ({ ...q, tag: q.on ? '' : 'Not in the game yet' })), ...a.things], { first: ['Monuments', 'Street buildings', 'Houses'] }) },
  async people() { const a = await gather(); return shelf('People', a.people) },
  async animations() { const a = await gather(); return shelf('Animations', a.animations) },
  async quests() { const a = await gather(); return [el('h1', '', 'Quests'), el('div', 'rows', a.quests.map(card))] },
  async places() { const a = await gather(); return shelf('Places', a.places) },

  async person(id) {
    const a = await gather(), q = a.by.people.get(id); if (!q) return lost()
    const quests = a.quests.filter((o) => o.people?.includes(id)), acts = a.animations.filter((m) => m.who?.includes(id) || (q.gear && m.gear === q.gear)), places = (q.places || []).map((p) => a.by.places.get(p)).filter(Boolean)
    const out = [el('h1', '', q.name), el('p', 'role', q.role || ''), q.fig ? await stand(q.fig, acts) : el('p', 'quiet', /still to come/.test(q.role) ? 'Not drawn yet: the story is still to come.' : q.unseen ? 'Heard, never seen: the game draws nobody here.' : 'No figure of their own found in the game.'), q.about && el('p', '', q.about), q.when && el('p', 'quiet', q.when + '.')]
    if (q.says?.length) out.push(heading('Says in the street'), el('div', 'talk', q.says.slice(0, 40).map((t) => el('p', 'line', t))))
    if (id === 'lucius') { const l = a.things.filter((o) => o.wears); if (l.length) out.push(heading('His clothes and arms'), cards(l)) }
    if (quests.length) out.push(heading('In these quests'), cards(quests))
    if (q.at?.length) out.push(heading('Where'), piece(q.name, q.at.map(([x, z]) => ({ x, z, name: q.name }))), q.at.length > 1 && el('p', 'quiet', many(q.n || q.at.length, 'place')))
    if (places.length) out.push(el('div', 'chips', places.map(chip)))
    return out
  },
  async thing(id) {
    const a = await gather(), q = a.by.things.get(id); if (!q) return lost()
    const acts = a.animations.filter((m) => m.who?.includes('thing:' + id))
    return [el('h1', '', q.name), q.sub && el('p', 'role', q.sub), await stand(q.fig, acts), q.about && el('p', '', q.about), q.at?.length && heading('Where'), q.at?.length && piece(q.name, q.at.map(([x, z]) => ({ x, z, name: q.name }))), q.at?.length > 1 && el('p', 'quiet', many(q.n || q.at.length, 'place'))]
  },
  async animation(id) {
    const a = await gather(), q = a.by.animations.get(id); if (!q) return lost()
    const who = (q.who || []).map((w) => (w.startsWith('thing:') ? a.by.things.get(w.slice(6)) : a.by.people.get(w) || a.by.places.get(w))).filter(Boolean), fits = q.gear ? a.people.filter((p) => p.gear && p.gear === q.gear && !(q.who || []).includes(p.id)) : []
    return [el('h1', '', q.name), el('p', 'role', q.group), await stand(q.figure, [q], true), q.about && el('p', '', q.about), q.where && el('p', 'quiet', q.where), who.length && heading('Who does it'), who.length && el('div', 'chips', who.map(chip)), fits.length && fold(`${who.length ? 'Also fits' : 'Used by'} ${many(fits.length, 'figure')}`, () => el('div', 'chips', fits.map(chip)))]
  },
  async place(id) {
    const a = await gather(), q = a.by.places.get(id); if (!q) return lost()
    const model = q.model && a.by.models.get(q.model), people = a.people.filter((p) => p.places?.includes(id)), quests = a.quests.filter((o) => o.places?.includes(id)), acts = a.animations.filter((m) => m.who?.includes(id))
    return [el('h1', '', q.name), q.sub && el('p', 'role', q.sub), q.about && el('p', '', q.about), q.witness && el('div', 'talk', el('p', 'line', q.witness)), model && heading('Model'), model && cards([model]), Number.isFinite(q.x) && heading('Where'), Number.isFinite(q.x) && piece(q.name, [{ x: q.x, z: q.z, name: q.name }]),
      q.work && el('p', '', `${many(q.work.n, 'person is', 'people are')} at work here.`), people.length && heading('People here'), people.length && cards(people), acts.length && heading('What they do here'), acts.length && cards(acts), quests.length && heading('Quests that come here'), quests.length && cards(quests)]
  },
  async quest(id) {
    const a = await gather(), short = a.by.quests.get(id); if (!short) { const now = a.quests.find((q) => q.was?.includes(id)); if (now) location.replace('#quest/' + now.id); return lost() } // (an old link: its new version)
    const q = await load(`cat/quest/${id}.js`), out = [el('h1', '', q.name), el('p', 'tags', el('i', 'tag ' + (short.tone || ''), short.state), q.date && el('i', 'tag', q.date))]
    if (q.about) out.push(el('p', '', q.about))
    if (short.hide) out.push(el('p', 'quiet', short.why), el('div', 'chips', chip(a.by.quests.get(short.hide))))
    const route = (q.route || []).filter((o) => Number.isFinite(o.x)), long = q.route?.length > 30
    if (q.route?.length) {
      out.push(heading('The route'))
      const towns = [route.filter((o) => o.x <= 1800), route.filter((o) => o.x > 1800)].filter((l) => l.length)
      for (const l of towns) out.push(piece(q.name, l, !long))
      const stops = () => el('ol', 'route', q.route.map((o) => el('li', '', o.to && a.by.places.has(o.to) ? link('place/' + o.to, '', o.name) : el('span', '', o.name))))
      out.push(fold(many(q.route.length, 'stop') + ', in order', stops))
    }
    if (q.scenes?.length) {
      out.push(heading('What is said'), el('p', 'quiet', (q.script ? 'This is the script: it is not in the game yet. ' : '') + 'The scenes give the story away. Tap one to read it.'))
      const at = new Map(q.scenes.map((s, i) => [s.id, i])), folds = Object.assign([], { heads: new Map() })
      const go = (i) => { folds[i].open = true; setTimeout(() => { folds[i].scrollIntoView({ block: 'start' }); folds[i].querySelector('summary').focus({ preventScroll: true }) }, 30) }
      const talk = (lines) => el('div', 'talk', lines.map(([who, text, when]) => { const only = when && el('small', '', when); return !who || who === 'Lucius, later' ? el('p', 'tale', only, text) : who === 'History' ? el('p', 'fact', el('b', '', 'History '), text) : el('p', who === 'Lucius' ? 'line me' : 'line', only, q.who?.[who] ? link('person/' + q.who[who], 'by', who) : el('span', 'by', who), text) }))
      let part = ''
      q.scenes.forEach((s, i) => { if (s.part && s.part !== part) folds.heads.set(i, el('h3', '', (part = s.part))); folds.push(fold(el('span', '', el('b', '', `${i + 1}. ${s.title}`), el('small', '', [KIND[s.kind], s.place].filter(Boolean).join(' · '))), () => [!s.lines?.length && !s.choices?.length && !s.note && el('p', 'quiet', QUIET[s.kind] || 'Nobody speaks here.'), s.when && el('p', 'quiet', s.when), s.note && el('p', 'note', s.note), s.lines?.length && talk(s.lines),
        s.choices?.length && el('div', 'choices', el('h3', '', s.choices.length > 1 ? 'You choose' : 'You say'), s.choices.map((c) => el('div', 'choice', el('b', '', c.label), c.reply?.length && talk(c.reply), c.leads && el('p', 'quiet', c.leads), at.has(c.to) && button('goon', () => go(at.get(c.to)), 'Leads to: ' + q.scenes[at.get(c.to)].title)))), s.rewards?.length && el('p', 'quiet', 'You get ' + s.rewards.join(', ') + '.'), !s.lines?.length && !s.choices?.length && !s.note && el('p', 'quiet', 'Nobody speaks here.')], i === 0 && !q.script)) })
      out.push(q.scenes.length > 1 && button('wide', (e) => { const open = folds.some((d) => !d.open); folds.forEach((d) => (d.open = open)); e.target.textContent = open ? 'Close all scenes' : 'Open all scenes' }, 'Open all scenes'), ...folds.flatMap((d, i) => [folds.heads.get(i), d]))
    }
    const people = [...new Set(short.people || [])].map((p) => a.by.people.get(p)).filter(Boolean), spots = [...new Set([...(q.route || []).map((o) => o.to), ...(short.places || [])])].map((p) => a.by.places.get(p)).filter(Boolean)
    if (people.length) out.push(heading('People'), el('div', 'chips row', people.map(chip)))
    if (spots.length) out.push(heading('Places'), el('div', 'chips row', spots.map(chip)))
    if (q.ending) out.push(heading('How it ends'), el('p', '', q.ending))
    if (q.closing) out.push(heading('How it ends'), el('div', 'talk', q.closing.map(([, text, when]) => el('p', 'tale', when && el('small', '', when), text))))
    if (q.rewards?.length) out.push(heading('Rewards'), el('ul', 'plain', q.rewards.map((r) => el('li', '', r))))
    if (q.props?.length) out.push(heading('Things in it'), el('p', '', q.props.map((p) => p.name).join(', ') + '.'))
    const needs = (q.requires || []).map((r) => a.by.quests.get(r)).filter(Boolean)
    if (q.needs) out.push(el('p', 'quiet', 'You need: ' + (Array.isArray(q.needs) ? q.needs.join(', ') : typeof q.needs === 'object' ? Object.entries(q.needs).map((n) => n.join(' ')).join(', ') : q.needs) + '.'))
    if (needs.length) out.push(heading('Comes after'), el('div', 'chips', needs.map(chip)))
    if (short.old?.length) out.push(fold(short.old.length > 1 ? 'Old version, in parts' : 'Old version', () => [el('p', 'quiet', 'In the game until this story arrives.'), el('div', 'chips', short.old.map((o) => chip(a.by.quests.get(o))))]))
    return out
  },
}
const KIND = { talk: 'Talk', choice: 'Your choice', fight: 'Fight', game: 'Game', find: 'Find', walk: 'Walk', card: 'Page', scene: 'Scene' }
const QUIET = { walk: 'You walk there. Nobody speaks.', fight: 'A fight. Nobody speaks.', game: 'Something to do with your hands. Nobody speaks.', find: 'Something to find. Nobody speaks.' }
const lost = () => [el('h1', '', 'Not here'), el('p', '', 'That page has moved or gone.'), link('', 'wide', 'To the start')]

// The stand with a figure on it, its animations underneath.
async function stand(fig, acts = [], playNow = false) {
  const box = el('div', 'stand', canvas), my = turnNo, out = el('div', '', box)
  const f = await load(`cat/figures/${fig}.js`); if (my !== turnNo) return out
  const with3d = acts.filter((m) => m.clip), slide = el('input', 'slide'), play = button('play', () => { control.playing = !control.playing; mark() }, ''), pace = button('pace', () => { control.speed = control.speed === 1 ? 0.5 : control.speed === 0.5 ? 0.25 : 1; mark() }, '')
  slide.type = 'range'; slide.min = 0; slide.max = 1000; slide.value = 0; slide.setAttribute('aria-label', 'Moment in the animation'); slide.oninput = () => { control.at = slide.value / 1000; mark() }
  const mark = () => { play.textContent = control.playing ? 'Pause' : 'Play'; pace.textContent = { 1: 'Normal speed', 0.5: 'Half speed', 0.25: 'Quarter speed' }[control.speed] }
  const bar = el('div', 'bar', play, slide, pace); bar.hidden = true
  control.speed = 1; control.tick = () => { if (control.playing) slide.value = Math.round(control.at * 1000) }
  const start = async (m, b) => {
    const [c, other] = await Promise.all([load(`cat/clips/${m.clip}.js`), m.figure && m.kind !== 'person' ? load(`cat/figures/${m.figure}.js`) : null]); if (my !== turnNo) return
    if (other && other !== stand.now) { show(other, c, { ghost: m.ghost }); stand.now = other } else move(c)
    bar.hidden = false; mark()
    for (const o of row.children) o.setAttribute('aria-pressed', o === b)
  }
  const row = el('div', 'acts', with3d.length > 1 || (with3d.length && !playNow) ? with3d.map((m) => { const b = button('', () => start(m, b), m.name.replace(/^.+?: (.)/, (_, c) => c.toUpperCase())); b.setAttribute('aria-pressed', 'false'); return b }) : [])
  out.append(bar, row)
  const first = with3d.find((m) => /idle|stand/i.test(m.id)) || with3d[0], c0 = first && (first.kind === 'person' || first.figure === fig) ? await load(`cat/clips/${first.clip}.js`).catch(() => null) : null; if (my !== turnNo) return out
  show(f, c0, { ghost: acts[0]?.ghost }); stand.now = f
  if (with3d.length && (playNow || with3d[0])) start(playNow ? with3d[0] : with3d.find((m) => /idle|stand/i.test(m.id)) || with3d[0], playNow ? null : row.children[with3d.indexOf(with3d.find((m) => /idle|stand/i.test(m.id)) || with3d[0])]).catch(() => {})
  return out
}

// Where we are: the address after #. The lists keep their place when he comes back.
const places = new Map()
let here = null
async function route() {
  const hash = decodeURIComponent(location.hash.slice(1)), [kind, ...rest] = hash.split('/'), id = rest.join('/'), my = ++turnNo
  if (here !== null) places.set(here, scrollY)
  if (kind === 'stories') return location.replace('#quests')
  if (!pages[kind]) { const a = await gather(); if (a.by.models.has(kind)) return location.replace('model.html#' + kind); return location.replace('#') } // (links from before the catalogue)
  away(); control.tick = null
  $('map').open && $('map').close()
  const tab = { person: 'people', quest: 'quests', animation: 'animations', place: 'places', thing: 'models' }[kind] || kind
  $('tabs').replaceChildren(...TABS.filter(([k]) => !all || !all.by[k] || all[k].length).map(([k, name]) => { const a = link(k, '', name); if (k === tab) a.setAttribute('aria-current', 'page'); return a }))
  let inside
  try { inside = await pages[kind](id) } catch (e) { console.info('catalogue:', e.message); inside = [el('h1', '', 'That did not load'), el('p', '', 'Check the connection and try again.'), button('wide', () => route(), 'Try again')] }
  if (my !== turnNo) return
  const back = id && el('div', 'back', button('', () => (route.inside ? history.back() : (location.hash = tab)), '‹ Back'))
  page.replaceChildren(...[back, ...inside].flat().filter(Boolean))
  document.title = (page.querySelector('h1')?.textContent || 'Rometerra') + ' · Rometerra catalogue'
  if (!all?.by[tab] || kind !== here) $('tabs').replaceChildren(...TABS.filter(([k]) => all?.[k]?.length).map(([k, name]) => { const a = link(k, '', name); if (k === tab) a.setAttribute('aria-current', 'page'); return a }))
  here = hash
  scrollTo(0, id ? 0 : places.get(hash) || 0)
}
addEventListener('hashchange', () => { route.inside = true; if (find.value) { find.value = '' } route() })

// Search: names first, then what is said.
let wait = 0, words = null
find.addEventListener('input', () => { clearTimeout(wait); wait = setTimeout(search, 140) })
find.addEventListener('keydown', (e) => { if (e.key === 'Escape') { find.value = ''; route() } if (e.key === 'Enter') find.blur() })
async function search() {
  const t = plain(find.value.trim()); if (!t) return route()
  const a = await gather(), my = ++turnNo, parts = t.split(/\s+/), fits = (s) => parts.every((p) => s.includes(p)), out = [el('h1', '', 'Found')]
  away(); $('tabs').querySelector('[aria-current]')?.removeAttribute('aria-current')
  let n = 0
  for (const [k, name] of [['people', 'People'], ['quests', 'Quests'], ['places', 'Places'], ['animations', 'Animations'], ['models', 'Models'], ['things', 'Street models']]) {
    const l = a[k].filter((q) => fits(plain([q.name, q.sub, q.group, q.id, q.about].join(' ')))).sort((x, y) => plain(y.name).startsWith(t) - plain(x.name).startsWith(t))
    if (l.length) { n += l.length; out.push(heading(`${name} ${l.length}`), cards(l.slice(0, 24)), l.length > 24 && el('p', 'quiet', `${l.length - 24} more. Type a little more to narrow it down.`)) }
  }
  if (t.length > 2 && a.index.parts.includes('words')) {
    words ??= await load('cat/words.js').catch(() => null)
    if (my !== turnNo) return
    const l = (words || []).filter(([, , , text]) => fits(plain(text)))
    if (l.length) { n += l.length; out.push(heading(`Said in the quests ${l.length}`), ...l.slice(0, 30).map(([id, name, who, text]) => link('quest/' + id, 'found', el('b', '', name), el('span', '', (who ? who + ': ' : '') + text)))) }
  }
  if (!n) out.push(el('p', '', 'Nothing by that name.'))
  if (my !== turnNo) return
  page.replaceChildren(...out.flat().filter(Boolean)); here = null; scrollTo(0, 0)
}
route()
globalThis.catalog = { picture, load, gather, control, get ready() { return !!all } } // (for the pictures and the tests)
