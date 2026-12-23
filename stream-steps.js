// The corner numbers of a baked building, written as the step from the one before, low bytes first and then the higher
// ones: gzip makes about half as much of the file, and undoing it gives the same bytes back. build.js does the one, the page the other.
export function toSteps(bytes, at, count, wide) {
  const w = wide ? 4 : 2, end = at + count * w, from = new (wide ? Uint32Array : Uint16Array)(bytes.slice(at, end).buffer)
  for (let i = 0, last = 0; i < count; i++) {
    const step = from[i] - last
    last = from[i]
    for (let k = 0; k < w; k++) bytes[at + k * count + i] = step >> (8 * k)
  }
}
export function fromSteps(bytes, at, count, wide) {
  const w = wide ? 4 : 2, all = bytes.slice(at, at + count * w), to = new (wide ? Uint32Array : Uint16Array)(count)
  const b = all.subarray(count), c = all.subarray(2 * count), d = all.subarray(3 * count)
  let n = 0
  if (wide) for (let i = 0; i < count; i++) to[i] = n = (n + (all[i] | (b[i] << 8) | (c[i] << 16) | (d[i] << 24))) | 0
  else for (let i = 0; i < count; i++) to[i] = n = (n + (all[i] | (b[i] << 8))) & 65535
  bytes.set(new Uint8Array(to.buffer), at)
}
