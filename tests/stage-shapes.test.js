// The people and things of the Hearth and the Ink quests are made in steps while the game loads: the same shapes as made all at once, and only once.
import test from 'node:test'
import assert from 'node:assert/strict'
process.env.ROME_MAP = '2'
const any = new Proxy(function () {}, { get: (t, k) => (k === Symbol.toPrimitive ? () => 0 : any), set: () => true, apply: () => any })
globalThis.innerWidth ??= 393
globalThis.innerHeight ??= 659
globalThis.document ??= { createElement: () => ({ getContext: () => any, style: {}, width: 1, height: 1 }), body: { classList: { contains: () => false } }, fonts: { load: async () => {}, add() {} } }
const { quests } = await import('../quests/index.js'), { atOnce } = await import('../src/streaming/turns.js')
const shapesOf = (stage, more) => { const out = [], view = { add: (m) => out.push(m), showActor() {} }; try { stage({ quests: {} }, view, { p: { x: 0, z: 0 }, m1: {}, ...more }) } catch (e) { if (!out.length) throw e } return out.map((m) => [m.name, m.geometry.attributes.position.array.join(), m.geometry.attributes.color.array.join()]) }
test('made in steps or at once: the same shapes, and nobody twice', async () => {
  assert.ok(quests)
  for (const [file, stage, steps, many] of [['hearth-view.js', 'hearthStage', 'hearthSteps', 7], ['ink2-view.js', 'ink2Stage', 'ink2Steps', 1]]) {
    const a = await import('../src/quests/' + file), b = await import('../src/quests/' + file + '?again')
    const all = [...b[steps]()]
    assert.ok(all.length >= 2 && all.every((k) => k === 'pause'), 'pauses that nobody counts')
    const people = b.stood?.length, now = shapesOf(a[stage]), then = shapesOf(b[stage])
    assert.equal(b.stood?.length, people)
    assert.equal(now.length, many)
    assert.deepEqual(then, now)
  }
})
