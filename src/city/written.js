// Answers that come out the same at every start, written down: build.js puts them here (tools/written-file.js), so that a page need not work
// them out: which spot of the hills has a plant (hill-kit.js), where in a street somebody may walk (art.js, crowd-pool.js).
// null: they are worked out, as in development and in the tests.
export const ANSWERS = null
// The answers to one row of questions, asked in the same order every time: small whole numbers, 0 to 15, as runs of the same one.
export function packAnswers(list) {
  const bytes = []
  for (let i = 0; i < list.length; ) {
    const from = i, v = list[i]
    while (i < list.length && list[i] === v) i++
    let n = (i - from - 1) * 16 + v
    while (n > 127) bytes.push((n & 127) | 128), (n >>>= 7)
    bytes.push(n)
  }
  return { n: list.length, text: btoa(bytes.map((b) => String.fromCharCode(b)).join('')) }
}
export function readAnswers({ n, text }) {
  const raw = atob(text), out = new Uint8Array(n)
  let at = 0, i = 0
  while (at < raw.length) {
    let v = 0, by = 0, b
    do { b = raw.charCodeAt(at++); v |= (b & 127) << by; by += 7 } while (b & 128)
    out.fill(v & 15, i, (i += (v >> 4) + 1))
  }
  if (i !== n) throw new Error('the written answers are cut short')
  return out
}
// next(work): the next answer; work() is only asked when it is not written down. end(): there must be none left, or none too few.
export function answers(name, written = ANSWERS, keep = globalThis.romeAnswers) {
  const have = !keep && written?.[name] ? readAnswers(written[name]) : null, list = keep ? (keep[name] = []) : null
  let i = 0
  return {
    next(work) {
      if (have && i < have.length) return have[i++]
      i++
      const v = Number(work())
      list?.push(v)
      return v
    },
    end() {
      if (have && i !== have.length) console.warn(`Rome's written answers do not fit: ${name}, ${i} asked, ${have.length} written`)
    },
  }
}
