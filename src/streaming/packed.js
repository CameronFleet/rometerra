// The large models' files, read as text rather than as modules. A module's text is kept as long as the page is open, even once
// what it held was handed over (81 MB of it on 26 Dec 2026); a text that was fetched goes when its arrays are made. They stay
// scripts, from the same address, which the browser may keep: tools can still import them, and the build and the bakers know them.
export async function partsOf(file, name = 'parts') {
  const r = await fetch(new URL('../../models/' + file, import.meta.url))
  if (!r.ok) throw Error(r.status)
  const text = await r.text(), start = `\nlet ${name} = `, at = text.indexOf(start)
  if (at < 0) throw Error(file + ' is not as expected')
  const from = at + start.length
  return JSON.parse(text.slice(from, text.indexOf('\n', from)))
}
// As the module gives it: take() hands it over once.
export async function modelOf(file, name = 'kit') {
  let held = await partsOf(file, name)
  return { take: () => { const t = held; held = null; return t } }
}
// Only these pieces of a kit's file: want { mid: [ids], near: [ids] } -> { mid: { id: piece }, near }. Each is read out of the text by
// itself (a piece has no brackets of its own within it): the whole file would be parsed, and thrown away, for two gates.
export async function piecesOf(file, want) {
  const r = await fetch(new URL('../../models/' + file, import.meta.url))
  if (!r.ok) throw Error(r.status)
  const text = await r.text(), out = {}
  for (const v in want) {
    out[v] = {}
    const from = text.indexOf(`"${v}":{`)
    for (const id of want[v]) {
      const name = `"${id}":`, at = from < 0 ? -1 : text.indexOf(name + '{', from)
      if (at < 0) throw Error(`${file}: no ${v} ${id}`)
      out[v][id] = JSON.parse(text.slice(at + name.length, text.indexOf('}', at) + 1))
    }
  }
  return out
}
// The fine models of the whole city: one lot after the other, with a breath between. All at once, in the very second in which the first
// picture goes to the graphics chip, they made the page hold the most it ever does. job: a promise of its end; its faults are its own.
let line = Promise.resolve()
export const oneByOne = (job) => (line = line.then(job).catch(() => {}).then(() => new Promise((go) => setTimeout(go, 250))))
