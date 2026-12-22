// Clarity fixes after the blind test of 21 December 2026, in WebKit (headless Playwright):
//  1 landscape: Next always on the screen, whole lines readable, the date clear of the buttons, names in their box
//  2 the date never covers Eat, a job button or any other control
//  4 the guided first move in the real quest panel (the bench version is tests/guide.js)
//  5 no street cards in the First Day; after it a one-line name at the top that opens its fact
//  6 a beginner's Journal and map show only his quest; locked quests are hidden by default after it
//  7 the courier round is three deliveries, one with a choice; old saves in the middle of it carry on
//  8 the shop's X, Enter, walking by keyboard and joystick, one notice at a time
// Every check runs; failures are listed at the end. SITE=<dir> tests another checkout's server (the
// "before" pictures come from there), OUT=<dir> takes the screenshots, ONLY=1,5 runs some.
import assert from 'node:assert/strict'
import { mkdirSync } from 'node:fs'
import { once } from 'node:events'
import { pathToFileURL } from 'node:url'
import { saveKey } from '../game.js'
import { newJourney } from '../tutorial.js'
import { sites, shops, nearest } from '../world.js'
import { quests as reg } from '../quests/index.js'
process.env.PORT = '0'
process.env.PLAYWRIGHT_BROWSERS_PATH = '0'
const { webkit, devices } = await import('playwright')
const { default: server } = await import(process.env.SITE ? pathToFileURL(process.env.SITE + '/server.js').href : '../server.js')
if (!server.listening) await once(server, 'listening')
const url = 'http://127.0.0.1:' + server.address().port
const out = process.env.OUT || '.playtest/fix-clarity'
mkdirSync(out, { recursive: true })
const only = process.env.ONLY?.split(',')
const wait = (ms) => new Promise((r) => setTimeout(r, ms))
const phone = { ...devices['iPhone 13'], viewport: { width: 393, height: 659 }, deviceScaleFactor: 2 }
const sizes = { portrait: phone, landscape: { ...phone, viewport: { width: 734, height: 343 } }, desktop: { viewport: { width: 1280, height: 800 } } }
const browser = await webkit.launch()
const failed = []
const errors = []
let passed = 0
const check = (ok, what, detail = '') => {
  if (ok) return void passed++
  failed.push(what + (detail ? ' (' + (typeof detail === 'string' ? detail : JSON.stringify(detail)) + ')' : ''))
  console.log('  ✖', failed.at(-1))
}
// ---- saves -----------------------------------------------------------------------------------
const done = (...ids) => Object.fromEntries(ids.map((id) => [id, { at: reg[id].steps.length, done: true }]))
const base = (o = {}) => ({ ...newJourney(), motion: 'on', sound: false, ...o })
const beginner = (intro, o = {}) => base({ intro, issued: intro > 3, quests: { prologue: { at: 2 } }, focus: 'q:prologue', ...o })
const past = (o = {}) => {
  const s = base({ graduate: true, issued: true, tips: 255, calendar: 7, quests: { ...done('prologue', 'morning-call', 'birds'), 'seven-copies': { at: 1 } }, focus: 'q:seven-copies', unlocks: ['pietas'], ...o })
  delete s.intro
  return s
}
const at = (id) => nearest({ x: sites[id].x, z: sites[id].z })
// ---- a page with a save ------------------------------------------------------------------------
async function start(size, save, { begin = true } = {}) {
  const ctx = await browser.newContext(sizes[size])
  const page = await ctx.newPage()
  page.on('pageerror', (e) => !/Importing a module script failed/.test(e.message) && errors.push(size + ': ' + e.message))
  page.setDefaultTimeout(30000)
  if (save)
    await page.addInitScript(([k, d]) => {
      if (sessionStorage.getItem('seeded')) return
      localStorage.setItem(k, JSON.stringify(d))
      sessionStorage.setItem('seeded', '1')
    }, [saveKey, save])
  await page.goto(url)
  await page.waitForSelector('#begin')
  const press = (sel) => (size === 'desktop' ? page.click(sel) : page.tap(sel))
  if (begin) {
    await press('#begin')
    await wait(900)
  }
  const h = {
    page,
    press,
    close: () => ctx.close(),
    shot: (n) => page.screenshot({ path: out + '/' + n + '-' + size + '.png' }),
    state: () => page.evaluate((k) => JSON.parse(localStorage.getItem(k)), saveKey),
    text: (sel) => page.locator(sel).first().textContent(),
    seen: (sel) => page.locator(sel).first().isVisible().catch(() => false),
    act: (k) =>
      page.evaluate((k) => {
        const b = document.createElement('button')
        b.dataset.act = k
        b.hidden = true
        document.body.append(b)
        b.click()
        b.remove()
      }, k),
    // Which of these visible things the element overlaps.
    hits: (sel, others) =>
      page.evaluate(
        ([sel, others]) => {
          const box = (el) => {
            const c = getComputedStyle(el)
            if (el.hidden || c.display === 'none' || c.visibility === 'hidden' || +c.opacity === 0) return null
            const r = el.getBoundingClientRect()
            return r.width && r.height ? r : null
          }
          const a = box(document.querySelector(sel))
          if (!a) return ['(not shown)']
          const out = []
          for (const q of others)
            for (const el of document.querySelectorAll(q)) {
              const b = box(el)
              if (b && a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1) out.push(q)
            }
          return out
        },
        [sel, others],
      ),
  }
  return h
}
const controls = ['#cog', '#mapZoom', '#expand', '#radar', '#profile', '#health', '#trail', 'nav', '#stick', '#fieldEat', '#counter', '#repeat', '#mp', '#dock', '#skillsHud']
// The conversation: the whole line and its button are on the screen, and the button takes the tap.
const speech = (page) =>
  page.evaluate(() => {
    const panel = document.querySelector('#veil section.speech')
    const b = panel?.querySelector('#nextLine') || panel?.querySelector('.answers button')
    if (!b) return null
    const p = panel.getBoundingClientRect(),
      r = b.getBoundingClientRect(),
      l = panel.querySelector('#line').getBoundingClientRect(),
      a = panel.querySelector('.answers').getBoundingClientRect(),
      hit = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)
    return {
      button: r.top >= 0 && r.bottom <= Math.min(innerHeight, p.bottom) + 0.5 && r.right <= innerWidth && b.contains(hit),
      line: l.top >= p.top && l.bottom <= Math.min(p.bottom, a.top) + 0.5,
      size: r.height,
      text: panel.querySelector('#line').textContent,
      next: b.id === 'nextLine',
    }
  })

const sections = {
  async 1() {
    const h = await start('landscape', null)
    await h.press('#questCard button')
    await h.page.waitForSelector('#line')
    await wait(2500)
    for (let i = 0; i < 9; i++) {
      await wait(i ? 1900 : 0)
      const v = await speech(h.page)
      if (!i) await h.shot('1-dialogue')
      check(v.button, 'landscape: the button is on the screen, line ' + (i + 1), v)
      check(v.line, 'landscape: the whole line shows, line ' + (i + 1), v.text)
      if (!v.next) break
      await h.page.evaluate(() => document.querySelector('#nextLine').click())
    }
    await h.close()
    // The longest line the text rules allow, with a footnote and three answers, at every text size.
    for (const size of ['landscape', 'portrait', 'desktop']) {
      const h = await start(size, past({ ...at('flavia') }))
      for (const type of ['M', 'L']) {
        const v = await h.page.evaluate(async (type) => {
          document.body.dataset.size = type
          document.body.classList.add('still')
          const { speak } = await import('/conversation.js')
          document.querySelector('#veil').hidden = false
          const long = 'My master has put his name on every jar but one. That one carries letters for my sister. If the red men ask, it is vinegar, and if they taste it, I have never seen you before in my life.'.slice(0, 180)
          const panel = document.querySelector('#veil section')
          speak(panel, [long, long], 'Hilarus', 'Seven Copies', '', '', -1)
        }, type).then(() => speech(h.page))
        check(v.button && v.line, size + ' ' + type + ': a 180-character line and Next both show', v)
        await h.shot('1-longest-line-' + type)
        const w = await h.page.evaluate(async () => {
          const { speak } = await import('/conversation.js')
          speak(document.querySelector('#veil section'), ['Which room do you ask for?'], 'Hilarus', 'The Morning Call', ['Show Flavia’s letter', 'Name your father (Oratory)', 'Ask for the first room'].map((t) => '<button class="action primary">' + t + '</button>').join(''), '', -1)
          const panel = document.querySelector('#veil section').getBoundingClientRect()
          return [...document.querySelectorAll('.speech .answers button')].every((b) => b.getBoundingClientRect().bottom <= Math.min(innerHeight, panel.bottom) && b.getBoundingClientRect().height >= 43)
        })
        check(w, size + ' ' + type + ': three answers all show')
      }
      await h.close()
    }
    // The street on its side: the date clear of everything, every place name inside its box.
    for (const size of ['landscape', 'portrait', 'desktop']) {
      const h = await start(size, past({ ...nearest({ x: 27, z: 22 }) }))
      const hits = await h.hits('#fasti', controls)
      check(!hits.length, size + ': the date covers ' + hits.join(', '))
      const names = [...new Set([...Object.values(sites).map((n) => n.name), 'Temple of Castor and Pollux', 'Steps of the Temple of Saturn', 'Domus of Q. Fabius Aquila'])]
      const spill = await h.page.evaluate((names) => {
        const d = document.querySelector('#district'),
          box = document.querySelector('#profile').getBoundingClientRect()
        return names.filter((n) => ((d.textContent = n), d.getBoundingClientRect().right > box.right - 4))
      }, names)
      check(!spill.length, size + ': place names spill out of their box', spill.slice(0, 4))
      await h.page.evaluate(() => (document.querySelector('#district').textContent = 'Temple of Castor and Pollux'))
      const arrow = await h.hits('#bearing', ['#trail', '#cog', '#mapZoom'])
      check(!arrow.length || arrow[0] === '(not shown)', size + ': the arrow covers ' + arrow.join(', '))
      await h.shot('1-street')
      await h.close()
    }
  },
  async 2() {
    for (const size of ['portrait', 'landscape']) {
      const h = await start(size, past({ ...at('flavia'), bag: { bread: 3 } }))
      await h.act('target 0')
      await h.page.waitForSelector('#fieldEat:not([hidden])')
      await wait(500)
      let hits = await h.hits('#fasti', controls)
      // On a phone the date steps aside for the fight (fight-marks.js), so nothing is covered.
      check(!hits.length || hits[0] === '(not shown)', size + ': in a fight the date covers ' + hits.join(', '))
      hits = await h.hits('#fieldEat', ['#cog', '#mapZoom', '#trail', 'nav', '#fasti'])
      check(!hits.length, size + ': Eat overlaps ' + hits.join(', '))
      await h.shot('2-fight')
      await h.close()
      const domus = shops.find((q) => q.name === 'Domus')
      const g = await start(size, past({ x: domus.x, z: domus.z }))
      await g.page.waitForSelector('#counter:not([hidden])')
      hits = await g.hits('#fasti', controls)
      check(!hits.length, size + ': at a shop the date covers ' + hits.join(', '))
      hits = await g.hits('#counter', ['#bearing'])
      check(!hits.length, size + ': the arrow covers the job button')
      await g.shot('2-job-button')
      await g.close()
    }
  },
  async 4() {
    const steps = reg['morning-call'].steps
    for (const [step, name] of [['sort', 'salutatio'], ['copy', 'copy']]) {
      const i = steps.findIndex((q) => q.id === step)
      const h = await start('portrait', past({ quests: { ...done('prologue'), 'morning-call': { at: i } }, focus: 'q:morning-call', calendar: 6 }))
      await h.act('m1 run morning-call')
      if (!(await h.seen('.mgGuide'))) await h.page.waitForSelector('.mgGuideGo', { timeout: 8000 }).catch(() => h.act('m1 golog morning-call'))
      await h.page.waitForSelector('.mgGuideGo', { timeout: 60000 })
      await h.press('.mgGuideGo')
      await wait(1100)
      const v = await h.page.evaluate(async () => {
        const c = document.querySelector('.mgCanvas'),
          { nextHint } = await import('/slice-games.js'),
          n = document.querySelector('.mgNote').getBoundingClientRect(),
          p = document.querySelector('#veil section').getBoundingClientRect(),
          b = c.getBoundingClientRect()
        const shown = c.guide.first ? c.guide.target : c.guide.demo
        return { shown: shown && { id: shown.id, rect: shown.rect, path: shown.path }, right: nextHint(c.mg).id, line: document.querySelector('.mgNote').textContent, seen: n.bottom <= Math.min(innerHeight, p.bottom), box: [b.x, b.y, b.width / c.cssW] }
      })
      await h.shot('4-first-move-' + name)
      check(v.shown?.id === v.right, name + ': the hand shows the right move', v.shown?.id + ' / ' + v.right)
      const x = await h.hits('.mgPanel > .close', ['.mgHelpBtn'])
      check(!x.length, name + ': the X covers ' + x.join(', '))
      check(v.seen, name + ': the line of why is on the screen', v.line)
      if (name === 'copy') check(v.shown?.path?.length > 5, 'copy: the hand follows the real stroke')
      else {
        const r = v.shown.rect
        await h.page.touchscreen.tap(v.box[0] + (r.x + r.w / 2) * v.box[2], v.box[1] + (r.y + r.h / 2) * v.box[2])
        await wait(200)
        const m = await h.page.evaluate(() => document.querySelector('.mgCanvas').mg)
        check(m.misses === 0 && m.score === 1, 'salutatio: following the hand costs nothing', { misses: m.misses, score: m.score })
      }
      await h.close()
    }
  },
  async 5() {
    const sacra = nearest({ x: 41, z: -2 }) // on the Sacra Via
    const card = () => {
      const el = document.querySelector('#viaCard')
      const r = el.getBoundingClientRect()
      return { hidden: el.hidden || getComputedStyle(el).display === 'none', top: r.top, bottom: r.bottom, height: r.height, text: el.textContent, vh: innerHeight }
    }
    for (const s of [beginner(0, sacra), beginner(9, sacra), (({ intro, ...q }) => q)(beginner(0, sacra))]) {
      const h = await start('portrait', s)
      let shown = null
      for (let k = 0; k < 12 && !shown; k++) {
        await wait(300)
        const c = await h.page.evaluate(card)
        if (!c.hidden) shown = c
      }
      check(!shown, 'First Day (lesson ' + (s.intro ?? 'over, letter waiting') + '): no street card', shown?.text)
      if (s.intro === 0) await h.shot('5-tutorial-street')
      check(!(await h.state()).viae?.length, 'and the street stays new for later')
      await h.close()
    }
    for (const size of ['portrait', 'landscape', 'desktop']) {
      let h = await start(size, past(sacra))
      await h.page.waitForSelector('#viaCard:not([hidden])', { timeout: 15000 })
      await wait(450)
      const c = await h.page.evaluate(card)
      await h.shot('5-street-name')
      check(c.height <= 46, size + ': the street name is one line', c)
      check(c.bottom < c.vh * 0.42, size + ': the street name is at the top, clear of Lucius', c)
      const hits = await h.hits('#viaCard', controls.concat('#fasti'))
      check(!hits.length, size + ': the street name covers ' + hits.join(', '))
      await h.press('#viaCard')
      await wait(200)
      const o = await h.page.evaluate(card)
      check(!o.hidden && o.height > 60 && /most famous street/.test(o.text), size + ': a tap opens the fact', o)
      await h.shot('5-street-fact')
      await h.page.locator('#viaCard .close').click({ timeout: 2000 }).catch(() => {})
      await wait(200)
      check((await h.page.evaluate(card)).hidden, size + ': × closes it')
      await h.close()
      // Left alone, the name goes by itself (and is really gone, not only marked hidden).
      h = await start(size, past(sacra))
      await h.page.waitForSelector('#viaCard:not([hidden])', { timeout: 15000 })
      const gone = await h.page.waitForSelector('#viaCard', { state: 'hidden', timeout: 15000 }).then(() => true, () => false)
      check(gone, size + ': the street name goes by itself')
      await h.close()
    }
  },
  async 6() {
    for (const size of ['portrait', 'desktop']) {
      const h = await start(size, beginner(0))
      await h.press(size === 'desktop' ? '[data-dock="Journal"]' : 'nav [data-open="Journal"]')
      const J = size === 'desktop' ? '#dock section' : '#veil section'
      await h.page.waitForSelector(J + ' .nextBest')
      let t = await h.text(J)
      check(/The First Day/.test(t), size + ': the Journal has the current quest')
      const spoil = Object.values(reg).filter((q) => q.id !== 'prologue' && t.includes(q.name)).map((q) => q.name)
      check(!spoil.length, size + ': the beginner’s Journal names later quests', spoil.slice(0, 5))
      check(!/Cacus|Witnesses of Rome|Odd jobs|double toll/.test(t), size + ': no other work yet')
      check(!/thirteenth/.test(t), size + ': the Journal does not contradict the lesson')
      check(/(Tap|Click) the street to walk/.test(t), size + ': it says what the lesson says')
      check(/Leave tutorial/.test(t), size + ': the tutorial can still be left')
      const tall = await h.page.locator(J).evaluate((el) => el.scrollHeight / innerHeight)
      check(tall < 1.2, size + ': the beginner’s Journal is one screen', tall)
      await h.shot('6-journal')
      await h.page.locator(J + ' [data-act="m1 log prologue"]').first().click()
      await wait(300)
      t = await h.text(J)
      check(!/Next:[^]*thirteenth/.test(t.slice(0, t.indexOf('Steps') + 1)), size + ': nor does its log')
      await h.act('close')
      // The map.
      await h.page.evaluate(() => document.querySelector('#expand').click())
      await h.page.waitForSelector('#mapList', { state: 'attached' })
      await wait(500)
      const list = () => h.page.$$eval('#mapList .mrow .mname > span', (els) => els.map((e) => e.firstChild.textContent))
      let names = await list()
      check(names.length > 0 && names.length <= 8, size + ': the beginner’s map has a few places', names.length)
      check(names.includes('Flavia'), size + ': Flavia is on it', names)
      await h.shot('6-map')
      const all = h.page.locator('[data-act="mapall"]:visible').first()
      check(await all.isVisible().catch(() => false), size + ': a way to see everything')
      await all.click({ timeout: 3000 }).catch(() => {})
      await wait(400)
      check((await list()).length > 40, size + ': and it shows everything', (await list()).length)
      await h.shot('6-map-all')
      await h.close()
      // Past the tutorial: everything started or open is there, the locked ones are not named.
      const g = await start(size, past())
      await g.press(size === 'desktop' ? '[data-dock="Journal"]' : 'nav [data-open="Journal"]')
      await g.page.waitForSelector(J + ' .qRow.ql')
      const rows = await g.page.$$eval('.qRow.ql', (els) => els.map((e) => e.className))
      check(!rows.some((c) => /locked/.test(c)), size + ': locked quests are hidden by default')
      check(rows.filter((c) => /done/.test(c)).length === 3 && rows.some((c) => /active/.test(c)), size + ': done and current quests stay', rows.length)
      check(/Other work/.test(await g.text(J)), size + ': the other storylines stay')
      await g.shot('6-journal-after')
      await g.page.locator('.qHide').click()
      await wait(300)
      check((await g.page.$$eval('.qRow.ql.locked', (e) => e.length)) > 0, size + ': one tap shows the locked quests')
      await g.close()
    }
  },
  async 7() {
    // From the first delivery to the last, by Go, as a player would.
    const h = await start('portrait', beginner(7, { x: 70, z: -12 }))
    let rounds = 0,
      chose = false
    for (let k = 0; k < 220 && ((await h.state()).intro ?? 99) < 11; k++) {
      if (await h.seen('#film:not([hidden]) button')) await h.press('#film button')
      else if (await h.seen('[data-act^="m1 deliver "]')) {
        rounds++
        check(/letters \d+–\d+/i.test(await h.text('[data-act^="m1 deliver "]')), 'a delivery of letters')
        if (rounds < 3) await h.shot('7-delivery-' + rounds)
        await h.press('[data-act^="m1 deliver "]')
      } else if (await h.seen('#skipLine:not([disabled])')) await h.press('#skipLine')
      else if (await h.seen('[data-act^="m1 letter "]')) {
        chose = true
        check((await h.page.locator('[data-act^="m1 letter "]').count()) === 2, 'the dead man’s letter is a choice of two')
        await h.shot('7-choice')
        await h.page.locator('[data-act^="m1 letter "]').nth(1).tap()
      } else if (await h.seen('[data-act^="m1 delivered "]')) await h.press('[data-act^="m1 delivered "]')
      else if (!(await h.page.evaluate(() => document.body.classList.contains('moving')))) await h.press('#advance').catch(() => {})
      await wait(700)
    }
    const s = await h.state()
    check(s.intro === 11, 'the round is over', s.intro)
    check(rounds === 3, 'three deliveries, not four', rounds)
    check(chose, 'one of them has a choice')
    await h.close()
    // Old saves in the middle of the old round land on a delivery (or past them) and get through.
    for (const intro of [7, 8, 9, 10, 11, 12]) {
      const g = await start('portrait', beginner(intro, nearest({ x: 20, z: 5 })))
      const strip = await g.text('#quest')
      check(/First Day in Rome · \d+\/12/.test(strip) && !/undefined/.test(strip), 'old save at lesson ' + intro + ' has a next step', strip)
      if (intro < 11) {
        await g.press('#advance')
        const ok = await g.page.waitForSelector('[data-act^="m1 deliver "]', { timeout: 90000 }).then(() => true, () => false)
        check(ok, 'old save at lesson ' + intro + ': Go reaches a delivery')
        await g.press('[data-act^="m1 deliver "]').catch(() => {})
        for (let k = 0; k < 8 && (await g.state()).intro <= (intro === 9 ? 10 : intro); k++) {
          if (await g.seen('#skipLine:not([disabled])')) await g.press('#skipLine')
          else if (await g.seen('[data-act^="m1 letter "]')) await g.press('[data-act^="m1 letter "]')
          else if (await g.seen('[data-act^="m1 delivered "]')) await g.press('[data-act^="m1 delivered "]')
          await wait(400)
        }
        const after = (await g.state()).intro
        check(after > (intro === 9 ? 10 : intro), 'old save at lesson ' + intro + ' moves on', after)
      }
      await g.close()
    }
  },
  async 8() {
    // The X never sits on a Buy button.
    const h = await start('portrait', past({ ...at('titus'), gold: 200, focus: undefined, track: 'orders' }))
    await h.act('go titus')
    await h.page.waitForSelector('#veil:not([hidden]) .row .action')
    const covered = await h.page.evaluate(() => {
      const el = document.querySelector('#veil section'),
        x = el.querySelector('.close'),
        out = []
      for (el.scrollTop = 0; ; ) {
        const c = x.getBoundingClientRect()
        for (const b of el.querySelectorAll('.row .action')) {
          const r = b.getBoundingClientRect(),
            y = Math.max(r.top, c.top) + 3
          if (r.right > c.left && r.left < c.right && y < Math.min(r.bottom, c.bottom) - 3 && b.contains(document.elementFromPoint(r.left + 3, y))) out.push(b.textContent + '@' + Math.round(el.scrollTop))
        }
        const was = el.scrollTop
        el.scrollTop += 9
        if (el.scrollTop === was) return out
      }
    })
    check(!covered.length, 'the shop’s X covers ' + covered.slice(0, 3).join(', '))
    await h.page.evaluate(() => {
      const el = document.querySelector('#veil section'),
        b = [...el.querySelectorAll('.row')].find((r) => /panniers/i.test(r.textContent))
      el.scrollTop += b.getBoundingClientRect().top - el.getBoundingClientRect().top - 8
    })
    await h.shot('8-shop-x')
    await h.close()
    // Enter: the opening page, the card, every line and the last Continue.
    const g = await start('desktop', null, { begin: false })
    await g.page.keyboard.press('Enter')
    await wait(900)
    check(!(await g.page.locator('#welcome').count()), 'Enter begins the game')
    if (await g.page.locator('#welcome').count()) await g.press('#begin'), await wait(900)
    await g.page.keyboard.press('Enter')
    await wait(400)
    check(!(await g.seen('#questCard')), 'Enter turns the title card')
    if (await g.seen('#questCard')) await g.press('#questCard button')
    await g.page.waitForSelector('#line')
    for (let k = 0; k < 8 && (await g.seen('#line')); k++) {
      await g.page.keyboard.press('Enter')
      await wait(250)
    }
    check((await g.state()).quests.prologue.at === 2, 'Enter takes the last Continue')
    if (await g.seen('#line')) await g.act('m1 next prologue')
    // Walking by keyboard finishes the walking lesson; the laptop says Click.
    check(/Click the street/.test(await g.text('#quest')), 'the laptop says Click', await g.text('#quest'))
    await g.shot('8-walk-lesson')
    await g.page.keyboard.down('w')
    await wait(2500)
    await g.page.keyboard.up('w')
    await wait(300)
    check((await g.state()).intro === 1, 'WASD finishes the walking lesson', (await g.state()).intro)
    await g.close()
    // The joystick does too.
    const j = await start('portrait', beginner(0))
    await j.page.waitForSelector('#stick:not([hidden])')
    await j.page.evaluate(async () => {
      const el = document.querySelector('#stick'),
        r = el.getBoundingClientRect(),
        x = r.x + r.width / 2,
        y = r.y + r.height / 2,
        fire = (type, dy) => el.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, pointerId: 5, pointerType: 'touch', clientX: x, clientY: y + dy }))
      fire('pointerdown', 0)
      fire('pointermove', -42)
      await new Promise((r) => setTimeout(r, 2500))
      fire('pointerup', -42)
    })
    await wait(300)
    check((await j.state()).intro === 1, 'the joystick finishes the walking lesson', (await j.state()).intro)
    await j.close()
    // The end of a quest: its notices come one at a time.
    for (const size of ['portrait', 'landscape']) {
      const q = await start(size, base({ intro: undefined, graduate: true, issued: true, tips: 255, quests: { prologue: { at: 2 } }, focus: 'q:prologue', ...at('flavia') }))
      await q.act('m1 run prologue')
      await q.page.waitForSelector('#skipLine')
      await q.press('#skipLine')
      await q.press('[data-act="m1 next prologue"]')
      const kinds = new Set()
      let worst = 0,
        shot = false
      const t0 = Date.now()
      while (Date.now() - t0 < 16000) {
        if (await q.seen('#questCard')) await q.press('#questCard button').catch(() => {})
        const up = await q.page.evaluate(() =>
          ['#notice.account', '#stamp', '#dispatch', '#viaCard'].filter((k) => {
            const el = document.querySelector(k)
            if (!el || el.hidden) return false
            const c = getComputedStyle(el)
            return c.display !== 'none' && c.visibility !== 'hidden' && +(el.style.opacity || c.opacity) > 0.5
          }),
        )
        up.forEach((k) => kinds.add(k))
        if (up.length > worst) (worst = up.length), await q.shot('8-quest-end')
        else if (up.length === 1 && worst < 2 && !shot) (shot = true), await q.shot('8-quest-end')
        await wait(120)
      }
      check(worst === 1, size + ': notices overlap at the end of a quest', worst)
      check(kinds.has('#notice.account') && kinds.has('#stamp'), size + ': the reward and the level-up are both told', [...kinds])
      await q.close()
    }
  },
}
try {
  for (const [k, run] of Object.entries(sections)) {
    if (only && !only.includes(k)) continue
    const n = failed.length
    try {
      await run()
    } catch (e) {
      check(false, 'section ' + k + ' stopped', e.message.split('\n')[0])
    }
    console.log('section ' + k + ': ' + (failed.length === n ? 'ok' : failed.length - n + ' failed'))
  }
} finally {
  await browser.close()
  server.close()
}
check(!errors.length, 'page errors', errors.slice(0, 5))
console.log(passed + ' checks passed, ' + failed.length + ' failed; screenshots in ' + out)
assert.deepEqual(failed, [])
