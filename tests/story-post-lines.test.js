import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { actions } from '../stories/post/rules.js'
import { convert } from '../stories/post/convert.js'
import { exchange } from '../stories/post/world.js'
import { door } from '../stories/post/scenes/door.js'
import { dialogue } from '../stories/post/scenes/round.js'
import { before, after, choices, reply } from '../stories/post/scenes/family.js'
import { shutters } from '../stories/post/scenes/shelter.js'

const script = readFileSync(new URL('../stories/post/SCRIPT.md', import.meta.url), 'utf8')
test('both casts, films and returning players have short scripted lines', () => {
  function line(text) {
    assert.ok(script.includes('“' + text + '”'), text)
    assert.ok(text.length <= 54, text)
  }
  for (const film of [door, shutters(true), shutters(false)]) {
    for (const [i, row] of film.lines.entries()) {
      const seconds = (film.lines[i + 1]?.at ?? film.seconds) - row.at
      assert.ok(row.text.length <= seconds * 14, row.text)
      line(row.text)
    }
  }
  for (const rows of [...Object.values(dialogue), ...Object.values(before), ...Object.values(after),
    ...['heir', 'keeper'].map(witness => reply('beds', 'speak', { witness }))])
    for (const [, text] of rows) line(text)
  for (const intro of [1, 4, 8, 9, 11]) line(convert({ intro }).recap)
})

test('the script names each live goal and the buttons offered for it', () => {
  for (const { id, goal } of actions) {
    assert.ok(script.includes(goal.text), goal.text)
    const buttons = choices[id]?.map(([verb]) => verb) || [goal.verb]
    for (const verb of buttons) assert.ok(script.includes('**' + verb + '**'), verb)
  }
})

test('automatic viewing time without Skip, including both films and the last coin', () => {
  assert.equal(actions.length, 33)
  const totals = []
  for (const witness of ['heir', 'keeper']) for (const beds of ['speak', 'show']) {
    let ticks = 0
    const movies = door.seconds + shutters(witness === 'heir').seconds
    const choices = { sign: witness, lamp: 'light', beds }
    for (const { at, id } of actions) {
      // The porter fed Lucius. Directions stay up during the map and hill gestures.
      if (['meal','map','hill'].includes(id)) continue
      const rows = at >= 140 ? reply(id, choices[id], { witness }) : dialogue[id]
      if (!rows?.length) continue
      const { seconds, lines } = exchange(rows)
      for (const [i, line] of lines.entries()) {
        const duration = (lines[i+1]?.at ?? seconds) - line.at
        assert.ok(duration >= 1.599 && duration * 14 + .001 >= line.text.length, line.text)
      }
      ticks += Math.round(seconds * 10)
    }
    const total = movies + ticks / 10
    totals.push(total)
    console.log(witness, beds, movies, 'film +', ticks / 10, 'speech =', total, 's')
  }
  assert.ok(Math.max(...totals) < 105)
  console.log('Optional meal', exchange(dialogue.meal).seconds, 'lamp', exchange(after.light).seconds,
    'player-paced lines', before.sign.length + before.lamp.length)
})
