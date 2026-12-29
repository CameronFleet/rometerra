// The Quests page (design A, Cameron, 24 Dec 2026): one line to a quest, in one plain list, its state told by colour and by shape; four buttons
// that are key and count: a tap on Started, Ready or Locked shows only those, Hide done puts the finished ones away; and a page to each quest. quests-view.js keeps the engine's side (what a step says, where it is)
// and draws this. Pure but for journal(): rows() and plain() are tested in node. The errands are on the map (errands.js).
import { view, hasPost } from '../../stories/old.js'
import * as Q from '../quests/quests.js'
import { quests as registry, series } from '../../quests/index.js'
import { questStatus, requirements, startStep, unlockedBy } from '../quests/quest-status.js'
import { dateLabel } from '../game/calendar.js'
import { isOpen } from '../game/game.js'
import { mission, dispatch, chapters, count } from '../game/chronicle.js'
import { isTracked } from '../quests/quest-pill.js'
import { legionDone, nextStep, beats } from '../arena/legion.js'
import { finished } from '../quests/errands.js'

const esc = (t) => String(t ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
export const FEUD = 'feud'
export const kinds = ['active', 'ready', 'locked', 'done']
export const word = { active: 'Started', ready: 'Ready', locked: 'Locked', done: 'Done' }
const svg = (d) => '<svg viewBox="0 0 24 24" aria-hidden="true">' + d + '</svg>'
export const mark = {
  active: svg('<circle cx="12" cy="12" r="9.5" fill="#141e26" stroke="#f2cc55" stroke-width="2"/><path d="M12 5a7 7 0 0 0 0 14z" fill="#f2cc55"/>'),
  ready: svg('<path d="M12 1.5L22.5 12 12 22.5 1.5 12z" fill="#141e26" stroke="#f2cc55" stroke-width="2"/><path d="M12 7v6M12 15.5v2" stroke="#f2cc55" stroke-width="2.4"/>'),
  locked: svg('<rect x="5" y="11" width="14" height="10" rx="2" fill="#8d98a2"/><path d="M8 11V8a4 4 0 0 1 8 0v3" fill="none" stroke="#8d98a2" stroke-width="2"/>'),
  done: svg('<circle cx="12" cy="12" r="10" fill="#6fd37c"/><path d="M7 12.5l3.5 3.5L17 9" fill="none" stroke="#10202a" stroke-width="2.6"/>'),
  hidden: svg('<path d="M3 12s3.5-6 9-6 9 6 9 6-3.5 6-9 6-9-6-9-6zM4 20L20 4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>'),
}
// The Feud is told by its dispatches (chronicle.js), not by the quest engine, but it opens Letters for Formiae: it stands among the quests.
export function feudStatus(s) {
  if (Q.resting(s, FEUD)) return 'done'
  if (!isOpen(s, 'feud')) return 'locked'
  if (!mission(s)) return 'done'
  return s.watch.index || s.watch.board ? 'active' : 'ready'
}
// What keeps a quest shut, in as few words as fit beside its name.
function need(s, q, reg) {
  const m = Q.missing(s, q, reg)[0]
  if (!m) return ''
  if (m.kind === 'quest') return 'needs ' + (Q.knownAs(m.id) || reg[m.id]?.name || m.id)
  if (m.kind === 'feud') return 'needs The Feud, part ' + m.need
  if (m.kind === 'date') return 'from ' + dateLabel(m.need).english
  if (m.kind === 'open') return 'needs ' + (unlockedBy(m.id, reg)?.name || m.id)
  return 'needs ' + m.text
}
const names = { sand: 'The Games' }
// Every line of the page: { id, name, group, order, status, date, need, step }.
export function rows(s, reg = registry) {
  const out = Object.values(reg).filter(q => !Q.resting(s, q.id)).map((q) => {
    const status = questStatus(s, q, reg)
    return { id: q.id, name: q.name, group: q.series, status, date: q.date || 0, then: q.dayOrder || 0, need: status === 'locked' ? need(s, q, reg) : '', step: status === 'active' ? Q.current(s, q.id, reg) : status === 'ready' ? startStep(q) : null }
  })
  const by = unlockedBy('feud', reg), told = Q.resting(s, FEUD)
  // Told by its story now: what stays here is the old record and the courier posts, once there is any.
  if (by && (!told || Q.feudChapters(s) || s.watch.index)) {
    const status = feudStatus(s)
    out.push({ id: FEUD, name: told ? 'Courier posts' : 'The Feud', group: by.series, status, date: by.date || 0, then: 0.5, need: status === 'locked' ? 'needs ' + by.name : '', step: ['active', 'ready'].includes(status) ? { at: mission(s).site } : null })
  }
  for (const o of finished(s)) out.push({ id: 'story-' + o.id, name: o.name, group: 'stories', status: 'done', date: 0, then: 0, need: '', step: null })
  return out
}
// One plain list, no headings (Cameron, 26 Dec 2026): what he is doing, what he has started, what he can start (nearest first), the locked
// ones, the finished ones. A new story stands there instead of its old version: only an old errand still under way beside a story whose
// other part was finished, and a dispatch on the board, keep their own line.
const oldLine = { main: 'story-main', nia: 'story-nia', rufus: 'story-rufus', story0: 'story-tale0', bath: 'story-bath', feud: FEUD }
// `next`: the one his line offers him (offered), first of those he can start.
export function plain(s, reg = registry, stories = [], far = () => null, next = '') {
  const old = new Map(stories.flatMap((r) => (r.replaces || []).map((k) => [oldLine[k] || k, r])))
  const every = rows(s, reg).flatMap((r) => {
    const by = old.get(r.id)
    if (!by) return [r]
    if (r.id === FEUD) return r.status === 'active' && s.watch.board ? [r] : s.watch.index ? [{ ...r, name: 'Courier posts', status: 'done' }] : []
    return r.status === 'active' && (by.old || tracked(s, r.id)) ? [r] : [] // (one he is following now stays his until he takes up the story)
  })
  const now = stories.some((r) => r.now)
  const all = [...stories.map((r) => ({ date: 0, then: 0, need: '', group: 'story', ...r, story: true })), ...every.map((r) => ({ ...r, now: !now && tracked(s, r.id) }))].map((r) => ({ ...r, d: far(r) }))
  const at = (r) => (r.now ? 0 : 1 + kinds.indexOf(r.status)), line = (r) => series[r.group]?.order ?? 97
  return all.sort((a, b) => at(a) - at(b) || (b.id === next) - (a.id === next) || (['active', 'ready'].includes(a.status) ? (a.d ?? 1e9) - (b.d ?? 1e9) : line(a) - line(b)) || a.date - b.date || a.then - b.then)
}
// What his line offers when nothing of his own choice is followed (contract.js): the first he can start, in one fixed order (this list's own,
// without the distances: the nearest would change under his feet), else one he has begun. { id, name, act } or null.
export function offered(s, reg = registry, stories = []) {
  const all = plain(s, reg, stories).filter((r) => !r.old && r.act !== '' && r.act !== 'close'), r = all.find((q) => q.status === 'ready') || all.find((q) => q.status === 'active')
  return r ? { id: r.id, name: r.name, act: r.act ?? 'm1 track ' + r.id } : null
}
// Is this the line over the bottom bar now?
export const tracked = (s, id) => isTracked(s) && (id === FEUD ? !s.focus && !s.errand && s.track === 'watch' && isOpen(s, 'feud') && !Q.resting(s, FEUD) : s.focus === 'q:' + id)

// ---- Whether the finished ones are put away: remembered on the phone, never in the save. They aren't, at first.
// The value: 'done', and (after a +) the quests already done when Done was, so that one finished since is told of.
export const KEY = 'rometerra-quests-away'
let mem = null // (no store: for as long as the page is open)
export function read(store) {
  let text = mem
  try {
    text ??= store().getItem(KEY)
  } catch {}
  const all = (text || '').split(' ')
  return { off: new Set(all.filter((k) => k === 'done')), known: new Set(all.filter((k) => k[0] === '+').map((k) => k.slice(1))) }
}
export function write(store, off, done) {
  const text = [...off, ...(off.has('done') ? done.map((id) => '+' + id) : [])].join(' ')
  try {
    mem = null
    text ? store().setItem(KEY, text) : store().removeItem(KEY)
  } catch {
    mem = text
  }
}

// ---- What a quest is about, and what it pays: its own opening card without the date, or its first line of help.
const dated = /\b(Ides|Nones|Kalends|January|April)\b|^(Rome\.|The day (after|is not)|Night\b|Dawn\b)/
export function about(q) {
  const first = q.steps?.find((x) => x.type === 'card' || x.hint), said = first?.type === 'card' ? first.text.split(/(?<=[.!?])\s+/) : []
  while (said.length && dated.test(said[0])) said.shift()
  const hint = q.steps?.find((x) => x.hint)?.hint
  return said.slice(0, 2).join(' ') || (hint ? hint + '.' : '')
}
export const pays = ({ rewards: r }) => (r ? [r.gold && r.gold + (r.gold === 1 ? ' denarius' : ' denarii'), ...Object.entries(r.xp || {}).map(([k, n]) => n.toLocaleString('en-GB') + ' ' + k + ' XP')].filter(Boolean).join(' · ') : '')

// ctx: { s, p, reg, btn, actions, hintOf, placeOf, placeLine, stepLines, advice, lesson, feud }
export function journal(ctx) {
  const { s, reg, btn, actions, placeOf, placeLine } = ctx
  const store = () => localStorage
  let only = '' // the one kind he asked to see: until he taps it again or opens the page anew
  const kept = new Map() // how far each stood when the page was opened: nothing jumps while he looks
  const metres = (r) => { const at = r.story ? r.at : r.step?.type !== 'card' && r.step && placeOf(r.step); return at ? ctx.distance(at) : null }
  const far = (r) => { const d = metres(r); return d == null ? '' : Math.round(d) + ' m' }
  const where = (r) => far(r) || (r.status === 'ready' && !r.story ? 'starts anywhere' : '') // (it opens with a page, wherever he is)
  const first = (r) => { if (!kept.has(r.id)) kept.set(r.id, metres(r) ?? (r.status === 'ready' && !r.story ? 0 : null)); return kept.get(r.id) }
  const long = (r) => r.name.length + r.need.length > 38
  const two = (r) => r.status === 'locked' && r.name.length * 1.25 + r.need.length > 46 // too long for one line on any phone: what it needs goes under the name
  const row = (r) => {
    if (r.now) return doing(r)
    const act = r.act ?? (['active', 'ready'].includes(r.status) ? 'm1 track ' : 'm1 log ') + r.id // (a tap follows it: the pin, the arrow and the metres; the locked and the finished ones open their page)
    return '<button class="jr ' + r.status + (long(r) ? ' long' : '') + (two(r) || r.old ? ' two' : '') + '" data-act="' + act + '"' + (act ? '' : ' disabled') + '>' + mark[r.status] + '<b>' + esc(r.name) + '</b><span class="sr">, ' + word[r.status] + '</span><span class="e">' +
      (r.old ? 'Finished · Play the new version ›' : r.status === 'locked' ? needs1(r) : r.status === 'done' ? (r.date && r.id !== FEUD ? short(r.date) : '') + (act ? ' ›' : '') : where(r) + ' ›') + '</span></button>' + more(r)
  }
  const more = (r) => (r.more?.length ? '<div class="jm">' + r.more.map(([text, act]) => '<button data-act="' + act + '" aria-label="' + text + ': ' + esc(r.name) + '">' + text + '</button>').join('') + '</div>' : '')
  const doing = (r) =>
    '<button class="jr fo doing active" data-act="' + (r.story ? 'close' : 'm1 log ' + r.id) + '">' + mark.active + '<b>' + esc(r.name) + '<span class="sr">, you’re doing this now</span><small>' + esc(r.story ? r.step : ctx.doing()?.said[1] || '') + '</small></b><span class="e">' + far(r) + ' ›</span></button>' + more(r)
  const needs1 = (r) => esc(r.need)
  const short = (d) => { const [n, m] = dateLabel(d).english.split(' '); return n + ' ' + m.slice(0, 3) }
  function chip(k, n, off) {
    const done = k === 'done', on = done ? !off : only === k
    return (
      '<button class="jc ' + k + (done && off ? ' off' : '') + (!done && on ? ' on' : '') + '" data-act="m1 show ' + k + '" aria-pressed="' + on + '" aria-label="' + word[k] + ' quests, ' + n + ', ' + (done ? (off ? 'hidden. Show them' : 'shown. Hide them') : on ? 'only these are shown. Show all' : 'show only these') + '"><span>' +
      mark[done && off ? 'hidden' : k] + '<b>' + n + '</b></span><small>' + (done ? (off ? 'Show done' : 'Hide done') : word[k]) + '</small></button>'
    )
  }
  function list() {
    const every = plain(s, reg, ctx.stories?.() || [], first, ctx.next?.()?.id), { off, known } = read(store), n = Object.fromEntries(kinds.map((k) => [k, every.filter((r) => r.status === k).length]))
    let out = '<div class="jcs" role="group" aria-label="Which quests to show">' + kinds.map((k) => chip(k, n[k], off.has(k))).join('') + '</div>'
    if (only)
      return out + every.filter((r) => r.status === only).map(row).join('') + (n[only] ? '' : '<p class="jv">' + { active: 'You haven’t started any quest.', ready: 'No quest is ready now.', locked: 'No quest is locked.' }[only] + '</p>') + '<button class="jw" data-act="m1 show ' + only + '"><span>Only ' + word[only].toLowerCase() + ' quests are shown</span><b>Show all</b></button>'
    const away = off.has('done'), fresh = away ? every.filter((r) => r.status === 'done' && !r.old && !known.has(r.id)) : []
    if (fresh.length) out += '<button class="jw" data-act="m1 show done"><span><i>✓</i> Finished: ' + esc(fresh[0].name) + (fresh.length > 1 ? ' and ' + (fresh.length - 1) + ' more' : '') + '</span><b>Show done</b></button>'
    // An errand he is at is no quest of the list: it stands above it.
    const on = every.some((r) => r.now) ? null : ctx.doing()
    if (on) out += '<button class="jr fo doing" data-act="m1 now">' + mark.active + '<b>' + esc(on.said[0]) + '<span class="sr">, you’re doing this now</span><small>' + esc(on.said[1]) + '</small></b><span class="e">' + (ctx.near() && on.at ? Math.round(ctx.distance(on.at)) + ' m ' : '') + '›</span></button>'
    out += every.filter((r) => !away || r.status !== 'done').map(row).join('')
    const jobs = ctx.errands()
    return out + (jobs ? '<button class="jdoor" data-act="errands"><span>Errands · ' + jobs + '<small>Stories, odd jobs and contracts, on the map</small></span><span aria-hidden="true">›</span></button>' : '') + roman()
  }

  const roman = () => '<p class="jroman">Today is ' + ctx.roman() + '</p>'

  // ---- One quest.
  const head = (status, name, meta) => '<div class="jq ' + status + '">' + mark[status] + '<div><h2>' + esc(name) + '</h2><small>' + esc(meta.filter(Boolean).join(' · ')) + '</small></div></div>'
  const next = (label, text, where) => '<div class="jn"><b>' + label + '</b> ' + esc(text) + (where ? '<small>' + where + '</small>' : '') + '</div>'
  const three = (...b) => '<div class="jb">' + b.filter(Boolean).join('') + '</div>'
  const steps = (lines) =>
    '<h3>Steps</h3><ol class="qSteps">' + lines.map((l) => '<li class="' + l.state + '"><i aria-hidden="true">' + (l.state === 'done' ? '✓' : l.state === 'current' ? '▶' : '·') + '</i>' + esc(l.text) + '</li>').join('') + '</ol>'
  const line = (id) => { const r = rows(s, reg).find((r) => r.id === id); return r ? row(r.status === 'locked' ? { ...r, need: '›' } : r) : '' }
  function opens(id) {
    if (ctx.beginner()) return '' // (the First Day names no other quest)
    const ids = Object.values(reg).filter((q) => q.requires?.quests?.includes(id)).map((q) => q.id)
    if (unlockedBy('feud', reg)?.id === id) ids.unshift(FEUD)
    return ids.length ? '<h3>This opens</h3>' + ids.map(line).join('') : ''
  }
  function needs(q) {
    const all = requirements(s, q, reg), li = (r) => '<li class="' + (r.ok ? 'ok' : 'no') + '"><i aria-hidden="true">' + (r.ok ? '✓' : '✕') + '</i>' + esc(r.text) + '<span class="sr">' + (r.ok ? ' (met)' : ' (not met)') + '</span></li>'
    const part = (title, list) => (list.length ? '<h3>' + title + '</h3><ul class="reqs">' + list.map(li).join('') + '</ul>' : '')
    return part('What it needs', all.filter((r) => !r.advisory)) + part('Good to have', all.filter((r) => r.advisory))
  }
  // The page he wrote about it afterwards.
  function diary(q) {
    const pg = Q.commentarii(s, reg).find((x) => x.id === q.id)
    return pg ? '<h3>From his journal</h3><article class="diary' + (pg.recollection ? ' recollection' : '') + '"><header><b>' + dateLabel(pg.date || 1).roman + '</b><small>' + dateLabel(pg.date || 1).english + (pg.recollection ? ' · written out of order' : '') + '</small></header><p>' + esc(pg.text) + '</p></article>' : ''
  }
  // The Muster Line's drill can be had before its quest is.
  function drill() {
    if (legionDone(s)) return ''
    const past = beats.slice(0, s.legion?.at?.beat || 0)
    return (
      '<h3>The drill</h3>' + (past.length ? '<p>✓ ' + past.map((b) => esc(b.name)).join(' · ✓ ') + '</p>' : '') + '<p>' + esc(nextStep(s)) + '</p>' +
      actions(btn('On the map', 'questmap legion') + (s.focus === 'legion' && isTracked(s) ? btn('Untrack', 'untrack') : btn('Track', 'follow legion')))
    )
  }
  function quest(q) {
    const status = questStatus(s, q, reg), step = Q.current(s, q.id, reg), lesson = q.id === 'prologue' && ctx.lesson()
    const meta = [names[q.series] || series[q.series]?.name, { active: 'In progress', ready: 'Ready', locked: 'Locked', done: 'Done' }[status], q.tier !== 'none' && q.tier, q.recollection && 'Recollection', (status === 'done' ? '' : 'takes place ') + dateLabel(q.date || 1).english, status !== 'done' && q.advised && 'Advised combat ' + q.advised]
    let out = head(status, q.name, meta) + ctx.advice(q, status)
    const map = btn('Map', 'm1 map ' + q.id), pay = pays(view(s, reg)[q.id])
    if (status !== 'done') out += (about(q) ? '<p class="jv">' + esc(about(q)) + '</p>' : '') + (pay ? '<p class="jpay"><b>Pays</b> ' + esc(pay) + '</p>' : '')
    if (status === 'active') {
      out += next('Next:', ctx.hintOf(q, step), lesson ? '' : placeLine(step)) + three(step.type === 'card' || lesson ? btn('Continue', 'm1 golog ' + q.id, true) : '', !lesson && placeOf(step) && step.type !== 'card' ? map : '', tracked(s, q.id) ? btn('Untrack', 'untrack') : btn('Track', 'm1 follow ' + q.id, step.type !== 'card' && !lesson))
      out += steps(ctx.stepLines(q))
    } else if (status === 'done') {
      const close = [Q.closeText(s, q)].find((t) => !Q.commentarii(s, reg).some((x) => x.id === q.id && x.text.includes(t))) // (some quests close with the words of his journal)
      out += (close ? '<p class="jv">' + esc(close) + '</p>' : '') + diary(q) + steps(ctx.stepLines(q))
    } else {
      const first = startStep(q)
      out += next(status === 'ready' ? 'Begins:' : 'Will begin:', first ? placeOf(first)?.name || '' : 'anywhere, with a page', first ? Math.round(ctx.distance(placeOf(first))) + ' m' : '')
      out += three(status === 'ready' ? btn('Begin', 'm1 begin ' + q.id, true) : '', first ? map : '') + needs(q)
    }
    return out + (q.id === 'muster' ? drill() : '') + opens(q.id)
  }
  // The Feud's page: like any other, with what is its own below.
  function feud() {
    const status = feudStatus(s), m = mission(s), F = ctx.feud(), by = unlockedBy('feud', reg)
    let out = head(status, Q.resting(s, FEUD) ? 'Courier posts' : 'The Feud', [by && series[by.series]?.name, { active: 'In progress', ready: 'Ready', locked: 'Locked', done: 'Done' }[status], m ? 'Part ' + (m.chapter + 1) + ' of ' + chapters.length : ''])
    if (status === 'locked') out += '<h3>What it needs</h3><ul class="reqs"><li class="no"><i aria-hidden="true">✕</i>Finish ' + esc(by.name) + '</li></ul>'
    else if (m) out += next('Next:', m.name, placeLine({ at: m.site })) + three(s.watch.board ? btn('Play', F.go, true) : '', btn('Map', 'm1 map ' + FEUD), tracked(s, FEUD) ? btn('Untrack', 'untrack') : btn('Track', 'track watch')) + F.supplies
    else if (!Q.resting(s, FEUD)) out += '<p class="jv">' + F.over + '</p>'
    if (status !== 'locked' && (s.watch.index || !Q.resting(s, FEUD))) {
      const past = Array.from({ length: s.watch.index }, (_, i) => dispatch({ watch: { index: i } }).name)
      out += '<h3>Dispatches · ' + s.watch.index + ' of ' + count + '</h3>'
      if (m) out += '<p><b>' + esc(m.c[0]) + '</b> · Stop ' + (m.leg + 1) + ' of 8</p>' + (F.text ? '<p>' + F.text + '</p>' : '')
      if (past.length) out += '<details><summary>Delivered · ' + past.length + '</summary><p>' + past.map((t) => '✓ ' + esc(t)).join('<br>') + '</p></details>'
      if (s.watch.decisions.length) out += '<details><summary>Decisions · ' + s.watch.decisions.length + '</summary>' + s.watch.decisions.map((v, i) => '<h4>' + esc(chapters[i][0]) + '</h4><p>' + chapters[i][8 + v] + '</p>').join('') + '</details>'
    }
    return out + actions(btn('Courier posts · ' + Array.from({ length: 12 }, (_, i) => hasPost(s, i)).filter(Boolean).length + ' of 12', 'posts') + btn('History', 'history')) + (Object.values(reg).some((q) => q.requires?.feud) ? '<h3>This opens</h3>' + Object.values(reg).filter((q) => q.requires?.feud).map((q) => line(q.id)).join('') : '')
  }
  function story(id) {
    const o = finished(s).find((x) => x.id === id)
    return o ? head('done', o.name, ['Stories of the street', 'Done']) + (o.text ? '<p class="jv">' + esc(o.text) + '</p>' : '') + (o.past.length ? steps(o.past.map((text) => ({ state: 'done', text }))) : '') : null
  }
  const has = (id) => id === FEUD || (!!reg[id] && !Q.resting(s, id)) || !!(id?.startsWith('story-') && story(id.slice(6)))
  return {
    has,
    roman,
    tracked: (id) => tracked(s, id),
    list,
    page: (id) => '<div class="jp">' + (id === FEUD ? feud() : id.startsWith('story-') ? story(id.slice(6)) : quest(reg[id])) + '</div>',
    show(k) {
      if (k !== 'done') return void (only = only === k || !kinds.includes(k) ? '' : k)
      const { off } = read(store)
      only = ''
      if (!off.delete(k)) off.add(k)
      write(store, off, plain(s, reg, ctx.stories?.() || []).filter((r) => r.status === 'done').map((r) => r.id))
    },
    stories: () => (ctx.stories?.() || []).map((r) => row({ need: '', story: true, ...r })).join(''), // (on the First Day: his one story)
    fresh: () => ((only = ''), kept.clear()), // (the page is opened anew)
    feudPlace: () => { const m = mission(s); return m && { at: m.site } },
  }
}
