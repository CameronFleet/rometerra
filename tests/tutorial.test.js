import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { restore, replaceSave } from '../src/game/game.js'
import {
  movieAfter,
  lessons,
  lessonFor,
  advanceLesson,
  newJourney,
  confirmButtons,
  restart,
} from '../src/game/tutorial.js'
import { flights, frame, caption } from '../src/audio/flyovers.js'
import { saveText } from './save-text.js'
const load = (s) => restore(saveText(s), null)
test('New game requires the confirmation page, offers backup and starts the current valid journey', () => {
  assert.match(
    confirmButtons((text, k) => k + ' ' + text),
    /backup Back up this save first.*erase Start a new game.*close Cancel/,
  )
  assert.equal(restart('Settings', 'new'), null)
  assert.equal(restart('Settings', 'erase'), null)
  assert.equal(restart('new', 'close'), null)
  const s = { test: true, graduate: true, issued: true }
  replaceSave(s, restart('new', 'erase'))
  assert.deepEqual(load(s), newJourney())
  assert.equal(lessonFor(s)[0], 'walk')
})
test('The tutorial is optional for both older builds', () => {
  for (const sha of ['a30406d', '1af1a41']) {
    const s = restore(readFileSync(new URL('./fixtures/' + sha + '.json', import.meta.url), 'utf8'), null)
    assert.ok(s)
    assert.equal(lessonFor(s), undefined)
  }
})
test('First Day requires every action in sequence, resumes at each stop and only pays once', () => {
  let s = newJourney()
  for (let i = 0; i < 2; i++) {
    s.intro = 0
    // (the retired Salt Quay round is stepped over: clarity round, 21 Dec 2026)
    const live = lessons.filter((l) => !l[4])
    for (const [key] of live) {
      for (const [other] of lessons) if (other !== key) assert.equal(advanceLesson(s, other), false)
      assert.equal(advanceLesson(s, key), true)
      s = load(s)
    }
    assert.equal(lessonFor(s), undefined)
    assert.equal(s.graduate, true)
    assert.equal(s.bag.bread, 2)
    assert.equal(s.kit.owned.filter((k) => k === 'parma').length, 1)
  }
})
test('Each flyover has two timed captions without audio, sources and a static reduced-motion view', () => {
  assert.equal(flights.length, 7)
  // F3: at most two flyovers during the First Day, after deliveries on foot, never after the
  // minimap lesson; all seven stay in Replay flyovers.
  const during = lessons.map(([k]) => movieAfter(k)).filter(Number.isInteger)
  assert.ok(during.length <= 2)
  assert.equal(movieAfter('map'), undefined)
  assert.deepEqual(during.map((i) => flights[i].id), ['subura', 'capitol'])
  for (const f of flights) {
    assert.ok(f.source)
    assert.equal(caption(f, 0), f.captions[0][1])
    const [a, b] = f.captions.map((c) => c[1])
    const split = a.length / (a.length + b.length)
    assert.equal(caption(f, split - 0.001), a)
    assert.equal(caption(f, split + 0.001), b)
    assert.deepEqual(frame(f, 0, true), frame(f, 1, true))
    assert.notDeepEqual(frame(f, 0, false), frame(f, 1, false))
    assert.ok(
      f.captions
        .map((c) => c[1])
        .join(' ')
        .split(' ').length <= 35,
    )
  }
})

test('Skip releases the cinematic camera, with silent fallback and duration-based captions', async (t) => {
  const { cinema } = await import('../src/audio/flyovers.js')
  const controls = { button: {}, b: {}, p: {} }
  const film = { querySelector: (key) => controls[key] }
  const flags = new Set()
  const classes = { add: (k) => flags.add(k), remove: (k) => flags.delete(k), contains: (k) => flags.has(k) }
  globalThis.document = { createElement: () => film, body: { append() {}, classList: classes } }
  globalThis.window = { addEventListener() {} }
  t.after(() => {
    delete globalThis.window
    delete globalThis.document
  })
  let stopped = false,
    calls = 0
  const voice = {
    duration: 12,
    currentTime: 5,
    stop() {
      stopped = true
    },
  }
  const s = newJourney()
  const reel = cinema(s, {
    narrate() {
      calls++
      return voice
    },
  })
  reel.play(0)
  assert.equal(calls, 0)
  assert.ok(reel.sample())
  assert.equal(controls.p.textContent, flights[0].captions[0][1])
  controls.button.onclick()
  assert.equal(reel.sample(), null)
  assert.ok(film.hidden && !flags.has('flying'))
  window.narrationFiles = [flights[0].audio]
  reel.play(0)
  reel.sample()
  assert.equal(controls.p.textContent, flights[0].captions[0][1])
  voice.currentTime = 10
  reel.sample()
  assert.equal(controls.p.textContent, flights[0].captions[1][1])
  controls.button.onclick()
  assert.ok(stopped)
  s.sound = false
  reel.play(0)
  assert.equal(calls, 1)
})
