// Whole numbers written small: each as its difference from the one before, in as few bytes as it needs. For the bigger
// city's plan (tools/new-city/convert.mjs writes it, city-plan.js reads it). No imports.
const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/'
export function pack(list) {
  const bytes = []
  let last = 0, still = 0
  const put = (v) => { while (v > 127) bytes.push((v & 127) | 128), (v = Math.floor(v / 128)); bytes.push(v) }
  // A nought is followed by how many more there are, so level ground costs almost nothing.
  const flush = () => { if (still) put(0), put(still - 1), (still = 0) }
  for (const n of list) {
    const d = n - last
    last = n
    if (!d) { still++; continue }
    flush()
    put(d > 0 ? d * 2 : -d * 2 - 1)
  }
  flush()
  let text = ''
  for (let i = 0; i < bytes.length; i += 3) {
    const v = (bytes[i] << 16) | ((bytes[i + 1] || 0) << 8) | (bytes[i + 2] || 0)
    text += LETTERS[v >> 18] + LETTERS[(v >> 12) & 63] + (i + 1 < bytes.length ? LETTERS[(v >> 6) & 63] : '=') + (i + 2 < bytes.length ? LETTERS[v & 63] : '=')
  }
  return text
}
// into: an array to fill (Float64Array, Uint16Array...) of the right length.
export function unpack(text, into) {
  const raw = atob(text)
  let at = 0, last = 0, n = 0
  const take = () => { let v = 0, by = 1, b; do { b = raw.charCodeAt(at++); v += (b & 127) * by; by *= 128 } while (b & 128); return v }
  while (at < raw.length) {
    const v = take()
    if (v) into[n++] = last += v % 2 ? -(v + 1) / 2 : v / 2
    else for (let k = take(); k >= 0; k--) into[n++] = last
  }
  if (n !== into.length) throw new Error('the plan is cut short: ' + n + ' of ' + into.length)
  return into
}
// A height out of a grid of them: { origin, step, columns, rows, up (counts to the metre), data }.
export function heightIn({ origin, step, columns, rows, up, data }, x, z) {
  const a = Math.min(columns - 1.001, Math.max(0, (x - origin[0]) / step)), b = Math.min(rows - 1.001, Math.max(0, (z - origin[1]) / step))
  const i = Math.floor(a), j = Math.floor(b), u = a - i, v = b - j, k = j * columns + i
  return ((data[k] * (1 - u) + data[k + 1] * u) * (1 - v) + (data[k + columns] * (1 - u) + data[k + columns + 1] * u) * v) / up
}
// The height of a street's bed: the plan's, smoothed over the ground round it, so that where streets meet they agree.
export function bedIn(grid, x, z) {
  let sum = heightIn(grid, x, z)
  for (const r of [3, 6, 9]) for (let k = 0; k < 8; k++) sum += heightIn(grid, x + r * Math.cos((k * Math.PI) / 4), z + r * Math.sin((k * Math.PI) / 4))
  return sum / 25
}
