// The bigger city's ground, metre by metre, written down: build.js puts it here (tools/ground-file.js), so that a page need not work it
// out (world.js). null: it is worked out, as in development and in the tests.
export const GROUND = null
// 0 closed, 1 open, 2 closed by nothing but a landmark, 3 open but with no way to it. As a text, in runs: how many metres are
// the same as those a row before, then how many that are not lie side by side, and what they are.
const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/'
export function packGround(cells, wide) {
  const bytes = [], put = (v) => { while (v > 127) bytes.push((v & 127) | 128), (v >>>= 7); bytes.push(v) }
  const up = (i) => (i < wide ? 0 : cells[i - wide])
  for (let i = 0; i < cells.length; ) {
    let a = i
    while (i < cells.length && cells[i] === up(i)) i++
    put(i - a)
    if (i >= cells.length) break
    a = i
    const v = cells[i]
    while (i < cells.length && cells[i] === v && v !== up(i)) i++
    put((i - a) * 4 + v)
  }
  let text = ''
  for (let i = 0; i < bytes.length; i += 3) {
    const v = (bytes[i] << 16) | ((bytes[i + 1] || 0) << 8) | (bytes[i + 2] || 0)
    text += LETTERS[v >> 18] + LETTERS[(v >> 12) & 63] + (i + 1 < bytes.length ? LETTERS[(v >> 6) & 63] : '=') + (i + 2 < bytes.length ? LETTERS[v & 63] : '=')
  }
  return text
}
export function readGround(text, wide, deep) {
  const raw = atob(text), out = new Uint8Array(wide * deep)
  let at = 0, i = 0
  const take = () => { let v = 0, by = 0, b; do { b = raw.charCodeAt(at++); v |= (b & 127) << by; by += 7 } while (b & 128); return v }
  // The same as the row above: copied a row at a time at most, or it would read what it has not written yet.
  const same = (n) => { while (n > 0) { const k = Math.min(n, wide); if (i >= wide) out.copyWithin(i, i - wide, i - wide + k); i += k; n -= k } }
  while (i < out.length) {
    same(take())
    if (i >= out.length) break
    const q = take()
    out.fill(q & 3, i, (i += q >> 2))
  }
  if (i !== out.length || at !== raw.length) throw new Error('the ground is cut short')
  return out
}
