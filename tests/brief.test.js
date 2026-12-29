// The number in an inventory slot stays short, however rich he is.
import test from 'node:test'
import assert from 'node:assert/strict'
import { brief, grid } from '../src/player/satchel.js'
import { fresh } from '../src/game/game.js'
test('the number in a slot is cut short, and never says more than there is', () => {
  for (const [n, t] of [[2, '2'], [9999, '9999'], [10000, '10k'], [12345, '12.3k'], [158999, '158k'], [999999, '999k'], [1000000, '1m'], [1580255, '1.58m'], [25990000, '25.9m'], [1.6e9, '1.6bn']]) assert.equal(brief(n), t)
  for (let n = 1; n < 1e9; n = Math.ceil(n * 1.07)) assert.ok(brief(n).length <= 5, n + ': ' + brief(n))
})
test('the coins of a rich man fit', () => {
  const html = grid({ ...fresh(), gold: 98765, asses: 15 }, () => '')
  assert.ok(html.includes('<b>1.58m as</b>'), html.slice(0, 400))
})
