import * as T from 'three'
import { mount as mountApril } from './count.js'
import { mount as mountJanuary } from './world.js'
import { mount as mountFight } from './fights/sparrow.js'
import { score } from '../../src/audio/audio.js'
import { rehearsal as demoSave, fightProof } from '../../tests/fixtures/stories/saturn-check.mjs'
import { advance } from './story.js'
import { expected } from './rules.js'

const el = selector => document.querySelector(selector)
const canvas = el('canvas'), nav = el('nav'), book = el('dialog')
const renderer = new T.WebGLRenderer({ canvas, antialias: true })
renderer.setPixelRatio(Math.min(3, devicePixelRatio))
const scene = new T.Scene()
scene.background = new T.Color(0x252030)
const key = 'rometerra.saturn.stage.v1'
const params = new URLSearchParams(location.search)
const april = params.has('doors')
const demo = demoSave()
const vault = april ? (await import('../../src/landmarks/aerarium-view.js')).buildVaults(demo) : null
let countEnds = 0
let stage, mode, last, speech = false, caption = '', until = 0, film, active = true
const ctx = {
  saturnPodium: april ? null : await (await import('../../src/landmarks/great-view.js')).partsOf('great-saturn-podium.js'),
  THREE: T, scene, vault, still: matchMedia('(prefers-reduced-motion: reduce)').matches,
  get data() {
    try { return JSON.parse(sessionStorage.getItem(key)) || {} } catch { return {} }
  },
  checkpoint(data) {
    try { sessionStorage.setItem(key, JSON.stringify(data)) } catch { reply('Keep this page open to keep your marks.') }
  },
  say(who, line) { reply(who + ' · ' + line) },
  onEnd(status) {
    countEnds++
    if (!april && status==='won') film = { t:0 }
  }
}
function reply(text, seconds = 2.7) {
  caption = text
  until = performance.now() + seconds*1000
  el('#reply').textContent = text
}
function button(label, fn, primary = false) {
  const b = document.createElement('button')
  b.textContent = label
  b.classList.toggle('primary', primary)
  b.onclick = fn
  nav.append(b)
  return b
}
function resize() {
  renderer.setSize(innerWidth, innerHeight, false)
  stage?.resize(innerWidth, innerHeight)
}
for (const [id, name] of [['bars','Stamped bars'], ['plain','Plain bars'], ['sacks','Sealed sacks']]) {
  const dt = document.createElement('dt'), dd = document.createElement('dd')
  dt.textContent = name
  dd.textContent = expected(id)
  el('dl').append(dt, dd)
}
function drawRoom() {
  const { kind, data, goal } = stage
  const bars = kind === 'bars'
  el('#title').textContent = film ? 'The old dust' : data.dust ? 'Dust at Saturn' : bars ? 'Stamped bars' : 'Sealed sacks'
  el('#goal').textContent = film ? '' : goal
  nav.replaceChildren()
  if (film) {
    button('Skip', finishFilm)
    return
  }
  if (april && stage.outcome) {
    el('#goal').textContent = stage.outcome === 'won' ? goal : 'Count left unfinished.'
    button('Start again', room)
    return
  }
  if (data.dust) {
    el('#goal').textContent = 'Touch the dolphin to take the slip.'
    button('The Sparrow', forum, true)
    button('Recount', recount)
    return
  }
  if (data.gaps === 3) return
  if (april) button(bars ? 'Sacks' : 'Bars', () => { stage.tap({ type: 'turn' }); reply(''); drawRoom() })
  button('Book', () => book.showModal())
  if (april) button('Leave', () => { stage.leave(); reply(''); drawRoom() })
  else button('Sparrow', forum)
  if ('speechSynthesis' in window) button(speech ? 'Quiet' : 'Hear count', () => { speech = !speech; drawRoom() })
}
// The seal stays in the hand after the film. A tap on it approaches
// Corax's stand. The rehearsal stores only completed transfers.
const deskKey = key+'.stand'
let record, pause
function recount() {
  try { sessionStorage.removeItem(deskKey) } catch {}
  ctx.checkpoint({})
  room()
}
function approach(reset=false,resume=false) {
  if (speech) speechSynthesis.cancel()
  if (!reset && !resume) {
    try { record = JSON.parse(sessionStorage.getItem(deskKey)) } catch { record = null }
  }
  if (reset || ![100,110,120].includes(record?.at)) {
    record = { at:100,flags:{...ctx.data},paid:['lamps','door','count'] }
  }
  if (record.at===120) {
    el('#goal').textContent = 'Find the clerks in the counting hall.'
    return
  }
  stage?.dispose()
  mode = 'stand'
  pause = 0
  nav.replaceChildren()
  canvas.setAttribute('aria-label','Corax’s stand')
  el('#title').textContent = record.at===100 ? 'At the stand' : 'Two copies'
  el('#health').hidden = true
  reply(record.at===110 ? 'False clerk · The account, please. We have orders.' : '')
  stage = mountJanuary({ ...ctx, s:{quests:{'st-saturn':record}}, sound:id=>audio.play(id),
    act(id,evidence) {
      const next = advance(record,{id,...evidence})
      if (next===record) return { ok:false }
      record = next
      try { sessionStorage.setItem(deskKey,JSON.stringify(record)) } catch {}
      return { ok:true }
    },
    onEnd(status) {
      if (status==='won') pause = 2.8
    }
  })
  button('Leave',room)
  resize()
  el('#goal').textContent = stage.goal
}
function standText(dt) {
  if (pause>0) {
    pause = Math.max(0,pause-dt)
    if (!pause) {
      if (record.at===110) return approach(false,true)
      nav.replaceChildren()
      button('The Sparrow',forum)
      button('Recount',recount)
    }
  }
  if (el('#goal').textContent!==stage.goal) el('#goal').textContent = stage.goal
}
function finishFilm() {
  stage.tap({ type: 'skip' })
  film = null
  reply('Corax · Keep that.')
  drawRoom()
}
function room() {
  stage?.dispose()
  mode = 'rack'
  countEnds = 0
  canvas.setAttribute('aria-label', 'The mixed bay')
  stage = april ? mountApril(ctx) : mountJanuary(ctx)
  resize()
  el('#health').hidden = true
  reply('')
  drawRoom()
}
// The demo borrows the same stock kit and Brawling level as tests/arena-sim.
// This rehearsal never reads the player's real save.
const phaseKey = key + '.fight'
const audio = score(demo)
let phase = 0, losses = 0, meal
try {
  const saved = JSON.parse(sessionStorage.getItem(phaseKey))
  if ([0,1,2].includes(saved?.phase)) phase = saved.phase
  if (Number.isSafeInteger(saved?.losses)) losses = saved.losses
} catch {}
// Rehearse the start of a retry on the stage without having to lose first.
const rehearsal = Number(params.get('phase'))
const check = params.has('check')
const split = check && params.has('split')
const finish = check && params.has('finish')
if (check && params.has('phase') && [0,1,2].includes(rehearsal)) phase = rehearsal
let proof
function savePhase() {
  try { sessionStorage.setItem(phaseKey, JSON.stringify({ phase, losses })) } catch {}
}
function forum() {
  if (speech) speechSynthesis.cancel()
  stage?.dispose()
  mode = 'fight'
  reply('')
  if (check) proof = { seen:{}, sounds:{}, calls:0, triangles:0 }
  stage = mountFight({ ...ctx, s:demo, phase, losses, random:split || finish ? () => 0.76 : Math.random,
    sound(id) {
      if (check) proof.sounds[id] = true
      audio.play(id)
    },
    onPhase(p) { phase = p; losses = 0; savePhase() },
    onEnd(status) {
      if (status === 'left') return
      const won = status === 'won'
      if (won) { phase = 0; losses = 0 }
      else losses++
      savePhase()
      el('#goal').textContent = won ? 'Sparrow · You carry it. I’m done.' : 'Try this phase again'
      nav.replaceChildren()
      button(won ? 'Fight again' : 'Retry', forum, true)
      button('Leave', room)
    }
  })
  // Short QA fixture only. The ordinary first hit still has to land
  // through questTick to trigger the real phase transition.
  if (split && phase===1) stage.fight.f.hp = Math.floor(stage.fight.f.max/3)+1
  // The finishing guard is still up. Getting past it needs a real dodge.
  if (finish && phase===2) stage.fight.f.hp = 1
  resize()
  canvas.setAttribute('aria-label','Tap the Sparrow or walk on the paving')
  el('#title').textContent = 'The Sparrow'
  el('#health').hidden = false
  nav.replaceChildren()
  meal = button('Eat', stage.fight.eat)
  button('Leave', () => { stage.leave(); room() })
  fightText()
}
function fightText() {
  const { q, f, food, started, ended } = stage.fight
  const health = 'Lucius ' + q.you.hp + ' / ' + q.you.max + '     ·     Sparrow ' + f.hp + ' / ' + f.max
  if (el('#health').textContent !== health) el('#health').textContent = health
  if (ended) return
  meal.disabled = !food || !started || q.you.hp === q.you.max || q.t-q.you.eatAt < 1800
  if (meal.textContent !== 'Eat · '+food) meal.textContent = 'Eat · '+food
  const message = stage.goal
  if (el('#goal').textContent !== message) el('#goal').textContent = message
}
function tap(x, y) {
  if (film || book.open || !active) return
  if (mode==='rack' && stage.data.dust) {
    const q = new T.Vector3(1.57,2.68,1.33).project(stage.camera)
    const dx = x-innerWidth*(1+q.x)/2, dy = y-innerHeight*(1-q.y)/2
    if (Math.hypot(dx,dy)<=0.33*innerHeight/(stage.camera.top-stage.camera.bottom)) approach()
    return
  }
  if (mode !== 'rack') {
    return stage.tap({ x, y })
  }
  const r = stage.tap({ x,y })
  if (!r) return
  if (r.book) {
    reply('')
    book.showModal()
    return
  }
  if (r.turned || (r.ok && !r.write)) reply('')
  if (speech && r.amount) {
    speechSynthesis.cancel()
    const line = new SpeechSynthesisUtterance(String(r.amount)+(r.plain ? ' plain' : ''))
    line.lang = 'en-GB'
    speechSynthesis.speak(line)
  }
  drawRoom()
}
function frame(now) {
  const dt = Math.min(0.08, (now - (last || now))/1000)
  last = now
  if (stage && active && !book.open) {
    stage.tick(dt)
    if (mode === 'fight') fightText()
    if (mode === 'stand') standText(dt)
    if (film) {
      film.t += dt
      const t = film.t
      if (t >= stage.film.seconds) finishFilm()
      else {
        const line = stage.film.lines.findLast(line => line.at <= t)
        if (film.line !== line) {
          film.line = line
          reply(line.who + ' · ' + line.text)
        }
      }
    } else if (caption && now > until) reply('')
    renderer.render(stage.scene || scene, stage.camera)
    if (params.has('check')) {
      const state = mode === 'rack'
        ? { ...stage.data, settled:stage.settled, kind:stage.kind, outcome:stage.outcome, countEnds, film:!!film, subtitle:film?.line?.at }
        : mode==='stand' ? { at:record.at, targets:stage.targets, progress:stage.progress, settled:stage.settled,
          paid:record.paid, lost:record.flags.lostPage, outcome:stage.outcome }
        : fightProof(stage,proof,innerWidth,innerHeight,renderer.info.render)
      canvas.dataset.check = JSON.stringify({ mode, calls:renderer.info.render.calls, triangles:renderer.info.render.triangles, ...state })
    }
  }
  requestAnimationFrame(frame)
}
// A single tap and the two ends of a drag share the same physical
// targets. Keep an old finger from landing on the next scene.
let dragging
canvas.addEventListener('pointerdown', e => {
  if (!e.isPrimary) return
  const stroke = mode==='rack' && stage.data.trace && !film
  if (stroke || mode==='stand') {
    dragging = { id:e.pointerId, owner:stage, x:e.clientX, y:e.clientY }
    canvas.setPointerCapture(e.pointerId)
    tap(e.clientX,e.clientY)
  }
})
canvas.addEventListener('pointermove', e => {
  if (dragging?.id!==e.pointerId || dragging.owner!==stage || mode!=='rack' || !stage.settled) return
  if (Math.hypot(e.clientX-dragging.x,e.clientY-dragging.y)<12) return
  const before = stage.data.trace
  tap(e.clientX,e.clientY)
  if (stage.data.trace!==before) {
    dragging.x = e.clientX
    dragging.y = e.clientY
  }
})
canvas.addEventListener('pointercancel', e => { if (e.pointerId===dragging?.id) dragging=null })
canvas.addEventListener('pointerup', e => {
  if (!e.isPrimary) return
  const start = dragging
  dragging = null
  if (start && (start.owner!==stage || Math.hypot(e.clientX-start.x,e.clientY-start.y)<12)) return
  tap(e.clientX,e.clientY)
})
window.addEventListener('resize', resize)
window.addEventListener('blur', () => { active = false })
window.addEventListener('focus', () => { active = true })
document.addEventListener('visibilitychange', () => { active = !document.hidden })
if (location.hash === '#sparrow') forum()
else if (check && params.has('stand')) approach(true)
else room()
requestAnimationFrame(frame)
