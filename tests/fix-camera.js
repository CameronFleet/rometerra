// The blind playtest's camera faults (21 Dec): the lens inside Lucius's head on the Arx, blank walls at Aquila's
// door, people who speak but can't be seen. Every conversation and choice of the first eight quests, and the four
// letter deliveries, is opened the way a player does (Go, from a few metres off, at its real place), then every
// line is checked in WebKit. It fails if, on any line:
//   - the lens is within 1.2 m of Lucius's head (outdoors), or inside a building that isn't faded;
//   - the speaker has no figure, or is hidden (culled), off the screen, or under the speech panel;
//   - the speaker's head is behind Lucius.
// The walking camera is checked too, beside the walls where it went wrong (at least 2.5 m from his head).
// SIZE=iphone|landscape|desktop (default all) · ONLY=birds,warnings:vettia · ONLY=walk · SHOTS=dir (a screenshot per line)
// SOFT=1 lists the faults without failing (for "before" pictures from an older view.js).
import assert from 'node:assert/strict'
import { mkdir, readFile } from 'node:fs/promises'
import { saveKey } from '../src/game/game.js'
import { quests as registry } from '../quests/index.js'
import * as Q from '../src/quests/quests.js'
import { deliveries, lessons } from '../src/game/tutorial.js'
import { boot, wait, sizes } from './m1-helpers.js'

const env = await boot()
const slice = ['prologue', 'morning-call', 'birds', 'seven-copies', 'rubicon', 'warnings', 'open-door', 'beans']
const only = process.env.ONLY?.split(',')
const out = process.env.SHOTS
if (out) await mkdir(out, { recursive: true })
const jobs = []
for (const id of slice)
  registry[id].steps.forEach((step, i) => ['talk', 'scene', 'choose'].includes(step.type) && jobs.push({ id, step, i, date: registry[id].date, at: Q.stepPlace(step) || step.id }))
for (const key of deliveries) jobs.push({ id: 'letters', date: 5, step: { id: key, type: 'delivery' }, i: lessons.findIndex((l) => l[0] === key), at: lessons.find((l) => l[0] === key)[3] })
const contexts = {
  iphone: { ...env.devices['iPhone 13'], ...sizes.iphone },
  landscape: { ...env.devices['iPhone 13'], ...sizes.iphone, viewport: { width: 734, height: 343 } },
  desktop: sizes.desktop,
}
const faults = []
let lines = 0

async function start(size) {
  const ctx = await env.browser.newContext(contexts[size])
  const page = await ctx.newPage()
  page.setDefaultTimeout(30000)
  page.on('pageerror', (e) => faults.push(size + ' page error: ' + e.message))
  await page.route('**/main.js', async (r) => {
    const response = await r.fetch()
    await r.fulfill({ response, body: (await response.text()) + '\nwindow.__t={travel,p,s,close,get view(){return view},get page(){return page}}' })
  })
  await page.route('**/view.js', async (r) => {
    const response = await r.fetch()
    await r.fulfill({ response, body: (await response.text()).replace('    dress,\n', '    dress,\n    bodyOf(at, key) { const q = castNow(at, key); return q?.look ? standing.get(q.look)?.mesh : q?.site ? actors[q.site]?.g : null },\n    get streetLens() { return camera },\n') })
  })
  const s = JSON.parse(await readFile('tests/fixtures/v3-m1-veteran.json', 'utf8'))
  Object.assign(s, { calendar: 19, x: 0, z: 3 })
  delete s.errand
  await page.addInitScript(([k, v]) => {
    localStorage.setItem(k, v)
    localStorage.setItem('rometerra.guide', JSON.stringify({ off: true }))
  }, [saveKey, JSON.stringify(s)])
  await page.goto(env.url)
  await page.click('#begin')
  await wait(1500)
  // Leave the other mechanics out of the way (street cards, rivals starting a fight).
  await page.addStyleTag({ content: '#viaCard,#questCard,#film{display:none!important}' })
  return { ctx, page }
}
// Put the save at the step, Lucius a few metres off on open ground, then Go.
async function open(page, job) {
  await page.evaluate(
    async ({ job, slice, lengths }) => {
      const { walkable, sites } = await import('/world.js')
      const { places } = await import('/registry.js')
      const { s, p, travel, close, view } = window.__t
      close()
      travel(null)
      document.querySelector('#questCard').hidden = true
      s.quests = {}
      const k = slice.indexOf(job.id)
      slice.forEach((id, i) => i < k && (s.quests[id] = { at: lengths[id], done: true }))
      delete s.intro
      s.flags = { ...s.flags, 'opening-end': true, 'rubicon-news': k > 4 || (k === 4 && job.i > 1) }
      s.calendar = job.date
      if (k >= 0) {
        s.quests[job.id] = { at: job.i }
        s.focus = 'q:' + job.id
        s.opening = true
      } else {
        s.intro = job.i
        s.focus = null
        s.opening = true
      }
      const at = job.at === 'rent' ? { x: 0, z: 3 } : job.at === 'baths' ? { x: 85, z: 50 } : job.at === 'capitol' ? { x: -97, z: -21 } : places[job.at] || sites[job.at]
      // Aquila's door is reached from the Forum side, as in the playtest; Lucius then stops in the street before it.
      const spot = [...(job.at === 'hilarus' ? [[-3, 12]] : []), [5, 5], [-5, 5], [0, 7], [6, 0], [-6, 0], [0, -7], [4, 4], [-4, 4], [0, 4], [4, 0], [-4, 0], [0, -4], [0, 0]].find(([x, z]) => walkable(Math.round(at.x + x), Math.round(at.z + z))) || [0, 0]
      Object.assign(p, job.at === 'rent' ? at : { x: Math.round(at.x + spot[0]), z: Math.round(at.z + spot[1]) })
      view.reset()
      window.scrollTo(0, 0)
    },
    { job, slice, lengths: Object.fromEntries(slice.map((id) => [id, registry[id].steps.length])) },
  )
  await wait(900)
  for (let k = 0; k < 6; k++) {
    await page.evaluate((id) => {
      if (!document.querySelector('#veil').hidden || document.body.classList.contains('moving')) return
      const b = document.createElement('button')
      b.dataset.act = id
      b.hidden = true
      document.body.append(b)
      b.click()
      b.remove()
    }, job.at === 'rent' ? 'm1 run prologue' : 'advance')
    if (await page.waitForSelector('#veil:not([hidden])', { timeout: 5000 }).then(() => true, () => false)) return
  }
  await page.waitForSelector('#veil:not([hidden])', { timeout: 1000 })
}
// What the player sees on this line.
const look = (page, at, fallback) =>
  page.evaluate(
    async ({ at, fallback }) => {
      const { speakerKey, castSpot } = await import('/quest-cast.js')
      const { roomAt } = await import('/camera.js')
      const { elevation } = await import('/geography.js')
      const { view, p } = window.__t
      const name = document.querySelector('#veil section .speaker strong')?.textContent || fallback || ''
      const key = document.querySelector('#veil section .speaker') ? speakerKey(name) : undefined
      const panel = document.querySelector('#veil section').getBoundingClientRect()
      const l = view.lens
      const r = { name, panel: [panel.left, panel.top, panel.right, panel.bottom].map(Math.round), talk: l.talk, lens: [l.x, l.y, l.z].map((v) => +v.toFixed(2)), inside: !!roomAt(p), faded: l.faded, bad: [] }
      const head = [p.x, elevation(p.x, p.z) + 1.95, p.z]
      r.fromHead = +Math.hypot(l.x - head[0], l.y - head[1], l.z - head[2]).toFixed(2)
      if (!r.inside && r.fromHead < 1.2) r.bad.push('lens ' + r.fromHead + ' m from Lucius’s head')
      if (!r.inside && (l.unfaded ?? (l.solid && !l.faded))) r.bad.push('lens inside an unfaded building')
      const spot = key === null ? null : view.castAt ? view.castAt(at, key) : castSpot(at, key)
      if (key === null) return r // Lucius or the narrator speaks
      if (key === undefined && !spot) return r // a choice at a shrine or the pits: nobody to see
      if (!spot || spot.x == null || (spot.look && !view.castAt)) return r.bad.push('no figure for ' + (name || at)), r
      if (view.castAt && !spot.shown) r.bad.push(name + ' is not drawn')
      const S = view.screen(spot, 1.8),
        L = view.screen(p, 1.95),
        F = view.screen(p, 0.1)
      r.speaker = S.map((v) => +v.toFixed(3))
      if (S[2] <= -1 || S[2] >= 1 || S[0] < 8 || S[0] > innerWidth - 8 || S[1] < 8 || S[1] > innerHeight - 8) r.bad.push('speaker off screen (' + S.map((v) => v.toFixed(2)) + ')')
      else if (S[0] > panel.left && S[0] < panel.right && S[1] > panel.top && S[1] < panel.bottom) r.bad.push('speaker under the panel (y ' + Math.round(S[1]) + ', panel ' + Math.round(panel.top) + ')')
      const dock = document.querySelector('#dock')?.getBoundingClientRect()
      if (dock?.width && S[0] > dock.left && S[1] > dock.top) r.bad.push('speaker under the side panel')
      const dist = (q, y) => Math.hypot(l.x - q.x, l.y - elevation(q.x, q.z) - y, l.z - q.z)
      const tall = Math.abs(F[1] - L[1]) // Lucius's height on screen: his body is about a third as wide
      if (dist(spot, 1.8) > dist(p, 1.95) && Math.abs(S[0] - L[0]) < tall * 0.16 && S[1] > L[1] - tall * 0.14) r.bad.push('speaker hidden behind Lucius')
      // Drawn with and without the speaker, in small: does any of them show, or is a wall in front?
      const them = view.bodyOf?.(at, key)
      if (them) {
        const T = await import('/node_modules/three/build/three.module.js')
        const w = 240,
          h = Math.round((240 * innerHeight) / innerWidth),
          R = view.renderer,
          rt = (window.__rt ??= new T.WebGLRenderTarget(w, h))
        const snap = () => {
          const px = new Uint8Array(w * h * 4)
          R.setRenderTarget(rt)
          R.render(view.scene, view.streetLens)
          R.readRenderTargetPixels(rt, 0, 0, w, h, px)
          R.setRenderTarget(null)
          return px
        }
        const count = (a, b) => {
          let n = 0
          for (let i = 0; i < a.length; i += 4) if (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) > 14) n++
          return n
        }
        const a = snap()
        them.visible = false
        const b = snap()
        const rest = [...view.scene.children, ...them.parent.children].filter((o) => o !== them.parent && o !== them && !o.isLight && o.visible)
        for (const o of rest) o.visible = false
        const d = snap()
        them.visible = true
        const c = snap()
        for (const o of rest) o.visible = true
        r.seen = [count(a, b), count(c, d)]
        if (r.seen[0] < r.seen[1] * 0.3) r.bad.push('speaker hidden (' + r.seen.join(' of ') + ' pixels show)')
      }
      return r
    },
    { at, fallback },
  )
// The ordinary walking camera beside walls: standing still round the places where it used to end up in his head.
async function stroll(page, size) {
  for (const at of ['hilarus', 'auguraculum', 'coops', 'house-subura', 'septimus']) {
    if (only && !only.includes('walk') && !only.includes('walk:' + at)) continue
    const spots = await page.evaluate(async (at) => {
      const { walkable, sites } = await import('/world.js')
      const { places } = await import('/registry.js')
      const { roomAt } = await import('/camera.js')
      window.__t.close()
      window.__t.travel(null)
      const o = places[at] || sites[at],
        out = []
      for (const [x, z] of [[0, 0], [0, 3], [3, 0], [-3, 0], [0, -3], [5, 5], [-5, 5], [5, -5], [-5, -5]]) {
        const q = { x: Math.round(o.x + x), z: Math.round(o.z + z) }
        if (walkable(q.x, q.z) && !roomAt(q)) out.push(q)
      }
      return out
    }, at)
    for (const [i, q] of spots.entries())
      for (const turn of [0, 2, 4]) {
        await page.evaluate(([q, turn]) => {
          const { p, view } = window.__t
          Object.assign(p, q)
          view.reset()
          view.orbit(-turn / 0.006)
        }, [q, turn])
        await wait(1100)
        const r = await page.evaluate(async () => {
          const { elevation } = await import('/geography.js')
          const { view, p } = window.__t,
            l = view.lens
          const S = view.screen(p, 1.2)
          return { d: Math.hypot(l.x - p.x, l.y - elevation(p.x, p.z) - 1.95, l.z - p.z), unfaded: l.unfaded ?? (l.solid && !l.faded), S, W: innerWidth, H: innerHeight }
        })
        lines++
        const name = `${size} walk:${at} ${q.x},${q.z} turned ${turn}`
        if (r.d < 2.5) faults.push(name + ': lens ' + r.d.toFixed(2) + ' m from Lucius’s head')
        if (r.unfaded) faults.push(name + ': lens inside an unfaded building')
        if (r.S[2] >= 1 || r.S[0] < 0 || r.S[0] > r.W || r.S[1] < 0 || r.S[1] > r.H) faults.push(name + ': Lucius is off the screen')
        if (out) await page.screenshot({ path: `${out}/${size}-walk-${at}-${i}-${turn}.png` })
      }
  }
}
async function run(size) {
  let { ctx, page } = await start(size)
  await stroll(page, size)
  for (const job of jobs) {
    const tag = job.id + ':' + job.step.id
    if (only && !only.includes(job.id) && !only.includes(tag)) continue
    try {
      await open(page, job)
    } catch (e) {
      faults.push(size + ' ' + tag + ': did not open (' + e.message.split('\n')[0] + ')')
      if (out) await page.screenshot({ path: `${out}/${size}-${job.id}-${job.step.id}-stuck.png` })
      continue
    }
    for (let n = 1; n < 20; n++) {
      await wait(1100)
      const r = await look(page, job.at, job.step.type)
      lines++
      if (out) await page.screenshot({ path: `${out}/${size}-${job.id}-${job.step.id}-${n}.png` })
      for (const b of r.bad) faults.push(`${size} ${tag} line ${n} (${r.name}): ${b}`)
      if (process.env.VERBOSE) console.log(size, tag, n, JSON.stringify(r))
      if (!(await page.locator('#nextLine').count())) break
      await page.evaluate(() => document.querySelector('#nextLine').click())
    }
  }
  await ctx.close()
}
try {
  for (const size of process.env.SIZE ? process.env.SIZE.split(',') : Object.keys(contexts)) await run(size)
  console.log(lines, 'lines looked at,', faults.length, 'faults')
  for (const f of faults) console.log('  ' + f)
  if (!process.env.SOFT) assert.equal(faults.length, 0, faults.length + ' camera faults')
} finally {
  await env.close()
}
