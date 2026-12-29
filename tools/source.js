// Where the game's own files lie. Gameplay modules live in src/<feature>/ and styles in styles/. Also separate are the models and data that tools write (models/), and the
// three biggest scripts, which are cut into parts by subject (main/, view/, art/; the map of it all is docs/CODE-MAP.md).
// The finished game knows nothing of this: there every file is whole and has its plain name, byte for byte as before.
//   node tools/source.js               joins main.js, view.js and art.js anew (build.js, server.js and npm test do it by themselves)
//   node tools/source.js where game.js     locate a module by its public name
//   node tools/source.js where main 2740   which part a line of main.js is in
//   node tools/source.js take main     main.js was changed as a whole (an older branch): puts the changes into its parts
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { join as joinPath } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createHash } from 'node:crypto'
const root = new URL('../', import.meta.url), at = (f) => new URL(f, root)
export const PARTED = ['main', 'view', 'art']
export const partsOf = (name) => readdirSync(at(name + '/')).filter((f) => /^\d\d-.*\.js$/.test(f)).sort().map((f) => name + '/' + f)
// The parts are pieces of one text: put one after the other they are the script.
export const joined = (name) => Buffer.concat(partsOf(name).map((f) => readFileSync(at(f))))
const sum = (bytes) => createHash('sha256').update(bytes).digest('hex').slice(0, 16)
// (On the first line, so that line numbers stay true. In node it looks whether the parts have changed since; a browser skips it.)
const head = (name, bytes) => `/* made from ${name}/*, don't edit */ globalThis.process?.getBuiltinModule?.('node:module').createRequire(import.meta.url)('./tools/joined.cjs')('${name}', '${sum(bytes)}'); `
const bare = (text) => text.replace(/^\/\* made from [^\n]*?'\); /, '')
export function join() {
  for (const name of PARTED) {
    const bytes = joined(name), text = head(name, bytes) + bytes, file = at(name + '.js')
    if (!existsSync(file) || readFileSync(file, 'utf8') !== text) writeFileSync(file, text)
  }
}
// Node imports use source paths. The server and static build share a flat public namespace.
export const publicName = (path) => path.replace(/^(?:src\/[^/]+|styles|models)\//, '')
const paths = new Map()
const features = readdirSync(at('src/'), { withFileTypes: true }).filter(d => d.isDirectory())
for (const dir of ['styles', ...features.map(d => 'src/' + d.name)]) {
  for (const file of readdirSync(at(dir + '/'))) {
    if (!/\.(js|css)$/.test(file)) continue
    if (paths.has(file) || existsSync(at(file)) || existsSync(at('models/' + file))) throw Error('Duplicate public filename: ' + file)
    paths.set(file, dir + '/' + file)
  }
}
function flat(text, moved = false) {
  // A module in src/<feature>/ loses two directory levels in the browser.
  if (moved) text = text
    .replace(/new URL\('\.\.\/\.\.\/(?:models\/)?' \+ /g, 'new URL(')
    .replace(/new URL\('\.\.\/\.\.\/(?!models\/|styles\/)/g, "new URL('")
    .replace(/(\b(?:from\s*|import\s*(?:\(\s*)?|new URL\(\s*)['"`])\.\.\/(?:\.\.\/|[\w-]+\/)/g, '$1./')
  return text.replace(/((?:\.\.?\/)+)(?:src\/[\w-]+|styles|models)\//g, '$1')
}
// Comparison tools may also open older checkouts with scripts at the root.
export function sourcePath(file, checkout) {
  const path = paths.get(file)
  if (!path) return file
  return !checkout || existsSync(joinPath(checkout, path)) ? path : file
}
// A file as the finished game has it. file: its plain name there.
export function source(file) {
  const name = file.replace(/\.js$/, '')
  if (PARTED.includes(name)) return Buffer.from(flat(joined(name).toString()))
  if (existsSync(at('models/' + file))) return readFileSync(at('models/' + file))
  const bytes = readFileSync(at(sourcePath(file)))
  if (!/\.(js|html)$/.test(file) || file.startsWith('node_modules/')) return bytes
  const text = bytes.toString(), out = flat(text, paths.has(file))
  return out === text ? bytes : Buffer.from(out)
}
function where(name, line) {
  let from = 1
  for (const f of partsOf(name)) {
    const n = readFileSync(at(f), 'utf8').split('\n').length - 1
    if (line < from + n) return f + ':' + (line - from + 1)
    from += n
  }
  return 'behind the end of ' + name + '.js'
}
// The changed whole, cut where the parts begin: each beginning goes along with the lines round it (diff says how far).
function take(name) {
  const files = partsOf(name), was = joined(name).toString().split('\n'), now = bare(readFileSync(at(name + '.js'), 'utf8')).split('\n')
  let hunks = ''
  const old = fileURLToPath(at(name + '/.was')), fresh = fileURLToPath(at(name + '/.now'))
  writeFileSync(old, was.join('\n')), writeFileSync(fresh, now.join('\n'))
  try { execFileSync('diff', [old, fresh], { encoding: 'utf8', maxBuffer: 1e8 }) } catch (e) { if (e.status !== 1) throw e; hunks = e.stdout }
  const list = [...hunks.matchAll(/^(\d+)(?:,(\d+))?([acd])(\d+)(?:,(\d+))?$/gm)].map((m) => ({ a: +m[1], b: +(m[2] || m[1]), kind: m[3], c: +m[4], d: +(m[5] || m[4]) }))
  const cuts = [0]
  let line = 1
  for (const f of files.slice(0, -1)) {
    line += readFileSync(at(f), 'utf8').split('\n').length - 1
    let shift = 0
    for (const h of list) {
      const from = h.kind === 'a' ? h.a + 1 : h.a, gone = h.kind === 'a' ? 0 : h.b - h.a + 1, come = h.kind === 'd' ? 0 : h.d - h.c + 1
      if (from + gone <= line && !(h.kind === 'a' && from === line)) shift += come - gone
      else if (from < line) throw Error(`${name}.js: the change at line ${h.c} goes across the beginning of a part (${files[files.indexOf(f) + 1]}): put it in by hand`)
    }
    cuts.push(line - 1 + shift)
  }
  files.forEach((f, i) => { const text = now.slice(cuts[i], cuts[i + 1] ?? now.length).join('\n') + (i < files.length - 1 ? '\n' : ''); if (readFileSync(at(f), 'utf8') !== text) writeFileSync(at(f), text), console.log('changed', f) })
  execFileSync('rm', [old, fresh])
  if (joined(name).toString() !== now.join('\n')) throw Error('the parts do not make up the changed ' + name + '.js')
  join()
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [, , what, name, line] = process.argv
  if (what === 'where') console.log(line ? where(name.replace(/\.js$/, ''), +line) : sourcePath(name))
  else if (what === 'take') take(name.replace(/\.js$/, ''))
  else join(), console.log('joined ' + PARTED.map((n) => n + '.js').join(', '))
}
