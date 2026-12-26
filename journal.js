// The Quests page (design A, Cameron, 24 Dec 2026): one line to a quest, by story line, its state told by colour and by shape; four buttons
// that are key and count: a tap on Started, Ready or Locked shows only those, Hide done puts the finished ones away; and a page to each quest. quests-view.js keeps the engine's side (what a step says, where it is)
// and draws this. Pure but for journal(): rows() and groups() are tested in node. The errands are on the map (errands.js).
import { view, hasPost } from './stories/old.js'
import * as Q from './quests.js'
import { quests as registry, series } from './quests/index.js'
import { questStatus, requirements, startStep, unlockedBy } from './quest-status.js'
import { dateLabel } from './calendar.js'
import { isOpen } from './game.js'
import { mission, dispatch, chapters, count } from './chronicle.js'
import { isTracked } from './quest-pill.js'
import { legionDone, nextStep, beats } from './legion.js'
import { finished } from './errands.js'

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
export function groups(s, reg = registry) {
  const by = new Map()
  for (const r of rows(s, reg)) {
    if (!by.has(r.group)) by.set(r.group, { id: r.group, name: r.group === 'stories' ? 'Stories of the street' : names[r.group] || series[r.group]?.name || r.group, order: r.group === 'stories' ? 98 : (series[r.group]?.order ?? 97), rows: [] })
    by.get(r.group).rows.push(r)
  }
  return [...by.values()].sort((a, b) => a.order - b.order).map((g) => ({ ...g, rows: g.rows.sort((a, b) => a.date - b.date || a.then - b.then) }))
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
  const unfolded = new Set() // story lines whose folded quests he has opened
  let front = null // the story lines with something to do, as they stood when the page was opened: nothing jumps while he looks
  const small = () => innerHeight < 600 // a small phone: two lines Near you, his own among them, and the done ones folded like the locked
  const far = (step) => (step && step.type !== 'card' && placeOf(step) ? Math.round(ctx.distance(placeOf(step))) + ' m' : '')
  const where = (r) => far(r.step) || (r.status === 'ready' ? 'starts anywhere' : '') // (it opens with a page, wherever he is)
  const long = (r) => r.name.length + r.need.length > 38
  const two = (r) => r.status === 'locked' && r.name.length * 1.25 + r.need.length > 46 // too long for one line on any phone: what it needs goes under the name
  const row = (r) =>
    '<button class="jr ' + r.status + (long(r) ? ' long' : '') + (two(r) ? ' two' : '') + (tracked(s, r.id) ? ' fo' : '') + '" data-act="m1 log ' + r.id + '">' + mark[r.status] + '<b>' + esc(r.name) + '</b><span class="sr">, ' + word[r.status] + '</span><span class="e">' +
    (r.status === 'locked' ? needs1(r) : r.status === 'done' ? (r.date && r.id !== FEUD ? short(r.date) : '') + ' ›' : where(r) + ' ›') + '</span></button>'
  const needs1 = (r) => esc(r.need)
  const short = (d) => { const [n, m] = dateLabel(d).english.split(' '); return n + ' ' + m.slice(0, 3) }
  function chip(k, n, off) {
    const done = k === 'done', on = done ? !off : only === k
    return (
      '<button class="jc ' + k + (done && off ? ' off' : '') + (!done && on ? ' on' : '') + '" data-act="m1 show ' + k + '" aria-pressed="' + on + '" aria-label="' + word[k] + ' quests, ' + n + ', ' + (done ? (off ? 'hidden. Show them' : 'shown. Hide them') : on ? 'only these are shown. Show all' : 'show only these') + '"><span>' +
      mark[done && off ? 'hidden' : k] + '<b>' + n + '</b></span><small>' + (done ? (off ? 'Show done' : 'Hide done') : word[k]) + '</small></button>'
    )
  }
  // What he is at, and what he can do now close by: the nearest ready quests and errands. Three lines at most, his own among them.
  const sign = { story: '!', job: 'd', task: '?' }
  function near(every) {
    const jobs = ctx.near(), on = ctx.doing() // (no jobs: he isn't in Rome)
    const his = on ? '<button class="jr fo doing" data-act="m1 now"><b><span>You’re doing:</span> ' + esc(on.said[0]) + '<small>' + esc(on.said[1]) + '</small></b><span class="e">' + (jobs && on.at ? Math.round(ctx.distance(on.at)) + ' m ' : '') + '›</span></button>' : ''
    const some = !jobs ? [] : every.filter((r) => r.status === 'ready' && r.step && placeOf(r.step)).map((r) => ({ d: ctx.distance(placeOf(r.step)), html: () => row(r) }))
      .concat(jobs.map((e) => ({ d: e.d, html: () => '<button class="jr ready near" data-act="errand ' + e.id + '"><i class="' + e.kind + '" aria-hidden="true">' + sign[e.kind] + '</i><b>' + esc(e.name) + '</b><span class="sr">, errand</span><span class="e">' + Math.round(e.d) + ' m ›</span></button>' })))
      .sort((a, b) => a.d - b.d).slice(0, 3 - !!his - small())
    return his || some.length ? '<h2 class="jh">Near you</h2>' + his + some.map((q) => q.html()).join('') : ''
  }
  function list() {
    const all = groups(s, reg), { off, known } = read(store), n = Object.fromEntries(kinds.map((k) => [k, all.reduce((t, g) => t + g.rows.filter((r) => r.status === k).length, 0)]))
    let out = '<div class="jcs" role="group" aria-label="Which quests to show">' + kinds.map((k) => chip(k, n[k], off.has(k))).join('') + '</div>'
    const every = all.flatMap((g) => g.rows)
    if (only) {
      for (const g of all) {
        const seen = g.rows.filter((r) => r.status === only)
        if (seen.length) out += '<h2 class="jh">' + esc(g.name) + '</h2>' + seen.map(row).join('')
      }
      return out + (n[only] ? '' : '<p class="jv">' + { active: 'You haven’t started any quest.', ready: 'No quest is ready now.', locked: 'No quest is locked.' }[only] + '</p>') + '<button class="jw" data-act="m1 show ' + only + '"><span>Only ' + word[only].toLowerCase() + ' quests are shown</span><b>Show all</b></button>'
    }
    const fresh = off.has('done') ? every.filter((r) => r.status === 'done' && !known.has(r.id)) : []
    if (fresh.length) out += '<button class="jw" data-act="m1 show done"><span><i>✓</i> Finished: ' + esc(fresh[0].name) + (fresh.length > 1 ? ' and ' + (fresh.length - 1) + ' more' : '') + '</span><b>Show done</b></button>'
    out += near(every)
    front ??= new Set(all.filter((g) => g.rows.some((r) => ['active', 'ready'].includes(r.status))).map((g) => g.id))
    for (const g of [...all.filter((g) => front.has(g.id)), ...all.filter((g) => !front.has(g.id))]) {
      // What he can do, then what is done, then what is locked. The locked ones lie folded in the heading's own line; the done ones too on a small
      // phone, or when they are hidden and nothing else is there.
      const by = (...k) => g.rows.filter((r) => k.includes(r.status)), open = unfolded.has(g.id), done = by('done'), locked = by('locked'), away = off.has('done')
      const fold = away ? done.length === g.rows.length : small()
      const folded = [...(fold ? done : []), ...locked], seen = [...by('active', 'ready'), ...(away || fold ? [] : done), ...(open ? folded : [])]
      const says = [fold && done.length && done.length + ' done', locked.length && locked.length + ' locked'].filter(Boolean).join(' · ')
      out += (says ? '<div class="jl"><h2 class="jh">' + esc(g.name) + '</h2><button class="jf" data-act="m1 unfold ' + g.id + '" aria-expanded="' + open + '" aria-label="' + esc(g.name) + ', ' + says + '"><span>' + says + '</span></button></div>' : '<h2 class="jh">' + esc(g.name) + '</h2>') + seen.map(row).join('')
    }
    const jobs = ctx.errands()
    return out + (jobs ? '<h2 class="jh">Work about town</h2><button class="jdoor" data-act="errands"><span>Errands · ' + jobs + '<small>Stories, odd jobs and contracts, on the map</small></span><span aria-hidden="true">›</span></button>' : '') + roman()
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
      actions(btn('Walk there', 'walk legion') + btn('On the map', 'questmap legion') + (s.focus === 'legion' && isTracked(s) ? btn('Untrack', 'untrack') : btn('Track', 'follow legion')))
    )
  }
  function quest(q) {
    const status = questStatus(s, q, reg), step = Q.current(s, q.id, reg), lesson = q.id === 'prologue' && ctx.lesson()
    const meta = [names[q.series] || series[q.series]?.name, { active: 'In progress', ready: 'Ready', locked: 'Locked', done: 'Done' }[status], q.tier !== 'none' && q.tier, q.recollection && 'Recollection', (status === 'done' ? '' : 'takes place ') + dateLabel(q.date || 1).english, status !== 'done' && q.advised && 'Advised combat ' + q.advised]
    let out = head(status, q.name, meta) + ctx.advice(q, status)
    const map = btn('Map', 'm1 map ' + q.id), pay = pays(view(s, reg)[q.id])
    if (status !== 'done') out += (about(q) ? '<p class="jv">' + esc(about(q)) + '</p>' : '') + (pay ? '<p class="jpay"><b>Pays</b> ' + esc(pay) + '</p>' : '')
    if (status === 'active') {
      out += next('Next:', ctx.hintOf(q, step), lesson ? '' : placeLine(step)) + three(btn('Go', 'm1 golog ' + q.id, true), !lesson && placeOf(step) && step.type !== 'card' ? map : '', tracked(s, q.id) ? btn('Untrack', 'untrack') : btn('Track', 'm1 follow ' + q.id))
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
    else if (m) out += next('Next:', m.name, placeLine({ at: m.site })) + three(btn('Go', F.go, true), btn('Map', 'm1 map ' + FEUD), tracked(s, FEUD) ? btn('Untrack', 'untrack') : btn('Track', 'track watch')) + F.supplies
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
      write(store, off, rows(s, reg).filter((r) => r.status === 'done').map((r) => r.id))
      unfolded.clear()
    },
    fresh: () => ((only = ''), (front = null), unfolded.clear()), // (the page is opened anew)
    unfold: (id) => unfolded.delete(id) || unfolded.add(id),
    feudPlace: () => { const m = mission(s); return m && { at: m.site } },
  }
}
