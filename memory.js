// Memory while loading (22 Dec 2026). A big array nobody needs any more still counts until the browser next collects its
// rubbish, which it seldom does while the city is being built. Handing its memory over (ArrayBuffer.transfer, Safari 17.4
// and later) lets it go at once. Only for arrays nobody else can still be holding: they read as empty afterwards.
const can = typeof ArrayBuffer.prototype.transfer === 'function'
const whole = (a) => a.byteOffset === 0 && a.byteLength === a.buffer.byteLength
export function free(...arrays) {
  if (can) for (const a of arrays) if (a && whole(a)) a.buffer.transfer(0)
}
// The same numbers in an array of another length (noughts at the end if longer), and the old one gone.
export function resized(a, length) {
  if (can && whole(a)) return new a.constructor(a.buffer.transfer(length * a.BYTES_PER_ELEMENT))
  const b = new a.constructor(length)
  b.set(length < a.length ? a.subarray(0, length) : a)
  return b
}
