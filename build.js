import { createHash } from 'node:crypto'
import { mkdir, readFile, readdir, writeFile, rm } from 'node:fs/promises'
import { dirname } from 'node:path'
import { gunzipSync, gzipSync } from 'node:zlib'
import { join, source } from './tools/source.js'
join() // main.js, view.js and art.js from their parts, before anything of the game is read
const { manifest, publicFiles, songs, oldStories } = await import('./files.js')
const { LIVE } = await import('./src/map/extent.js')
const { fromSteps, toSteps } = await import('./src/streaming/stream-steps.js')
const { greatBuildings } = await import('./tools/great-count.js')
const { loadList } = await import('./tools/load-list.js')
const { groundFile } = await import('./tools/ground-file.js')
const { writtenFile } = await import('./tools/written-file.js')
const { wallsFile } = await import('./tools/walls-file.js')

// dist/ holds the page and the few files with fixed names, and everything else in b/<build>/, so that a page can only
// ever load the files it was built with. The build's name comes from what is in it: the same files, the same name.
const out = process.env.OUT || 'dist'
const fixed = ['index.html', 'seal.png', 'app.webmanifest']
const vendor = (path) => path.replaceAll('node_modules/', 'vendor/')
const PLAN = '<script src="city-data.js" onerror="rome.again()"></script><script src="city-houses.js" onerror="rome.again()"></script>'
const files = new Map()
for (const file of [...publicFiles, ...['three'].map((pkg) => 'node_modules/' + pkg + '/LICENSE')]) files.set(file, source(file))
files.set('voice-index.js', Buffer.from(manifest))
const bridge = 'stories/old.js'
files.set(bridge, Buffer.from(files.get(bridge).toString().replace('const archived = null', () => 'const archived = ' + JSON.stringify(oldStories))))
// The recordings are not in here: all releases share one folder for them, /music/ on the server, each with its hash in its name, so
// a changed one is a new file and a page left open keeps its own. The list names them so; music-files.txt says what has to be there.
{
  const sums = new Map()
  const list = JSON.parse(songs.replace('export default ', ''), (k, v) => {
    if (typeof v !== 'string' || !v.endsWith('.mp3')) return v
    const bytes = files.get('music/' + v)
    if (!bytes) throw Error('music.json names ' + v + ', which is not in music/')
    const sum = createHash('sha256').update(bytes).digest('hex'), name = v.slice(0, -4) + '.' + sum.slice(0, 12) + '.mp3'
    sums.set(name, sum)
    return name
  })
  for (const f of [...files.keys()]) if (/^music\/.*\.mp3$/.test(f)) files.delete(f)
  files.set('music-list.js', Buffer.from('export default ' + JSON.stringify(list)))
  files.set('music-files.txt', Buffer.from([...sums].sort().map(([name, sum]) => sum + '  ' + name + '\n').join('')))
}
// The bigger city (extent.js: LIVE = 2, or ROME_LIVE=2 for a test build): its plan is read by the page before anything
// else, and it loads by area from what tools/stream-bake.js made. Baked for another plan, or not at all: no build.
const live = Number(process.env.ROME_LIVE) || LIVE
if (live === 2) {
  const change = (file, was, now) => {
    const s = files.get(file).toString()
    if (s.includes(now)) return
    if (s.split(was).length !== 2) throw Error(file + ' is not as build.js expects: ' + was)
    files.set(file, Buffer.from(s.replace(was, () => now)))
  }
  change('extent.js', 'export const LIVE = 1', 'export const LIVE = 2')
  const page = files.get('index.html').toString(), trial = page.match(/<script>\n\s*\/\/ The bigger city's plan, only for a trial[^]*?<\/script>/)
  if (trial) files.set('index.html', Buffer.from(page.replace(trial[0], () => PLAN)))
  else if (!page.includes(PLAN)) throw Error('index.html does not read the bigger city\'s plan')
  const { bakedFor } = await import('./tools/baked-for.js'), index = JSON.parse(await readFile('stream-baked/index.json').catch(() => '{}')), want = await bakedFor()
  if (index.for !== want) throw Error(`The buildings were baked for "${index.for}", this is "${want}". Run: ROME_MAP=2 node tools/stream-bake.js`)
  const names = ['far.bin', ...new Set(index.pieces.map((p) => p.url.split('/').pop()))].sort(), there = new Set(await readdir('stream-baked'))
  for (const f of names) if (!there.has(f)) throw Error('stream-baked/' + f + ' is missing: bake again')
  if (LIVE === 2) files.set('ground-cells.js', Buffer.from(groundFile(files.get('ground-cells.js').toString()))).set('written.js', Buffer.from(writtenFile(files.get('written.js').toString()))).set('walls-written.js', Buffer.from(wallsFile(files.get('walls-written.js').toString())))
  // Squeezed here and unpacked by the page (stream-baked.js): the server sends .bin files as they are.
  files.set('stream-baked/index.json', Buffer.from(JSON.stringify({ ...index, gzip: true, steps: true })))
  // The corner numbers go as steps, which makes about half the size. Undone here again: every byte must be as it was baked.
  const spot = (at, c, e, wide, uv) => [at + (uv ? 28 : 20) * c, e, wide]
  for (const f of names) {
    const baked = new Uint8Array(await readFile('stream-baked/' + f)), sent = baked.slice()
    const spots = f === 'far.bin' ? index.pieces.map((p) => spot(p.far[0], p.far[1], p.far[2], p.far[1] >= 65535, p.uv)) : index.pieces.filter((p) => p.url === 'stream-baked/' + f).map((p) => spot(0, p.c, p.e, p.wide, p.uv))
    for (const s of spots) toSteps(sent, ...s)
    const packed = gzipSync(sent, { level: 9 }), back = new Uint8Array(gunzipSync(packed))
    for (const s of spots) fromSteps(back, ...s)
    if (Buffer.compare(back, baked)) throw Error('stream-baked/' + f + ' does not unpack to what was baked')
    files.set('stream-baked/' + f, packed)
  }
}
// WebKit keeps a script's text as long as the page is open, and all of it at two bytes a letter once one letter in it is not Latin
// (one curly apostrophe in the plan's 1.8 MB). Written as an escape it says the same.
for (const f of ['city-data.js', 'node_modules/three/build/three.core.js']) if (files.has(f)) files.set(f, Buffer.from(files.get(f).toString().replace(/[^\0-\xff]/g, (c) => '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0'))))
// The sunrise (sunrise.js) has a list of what there is to fetch (true figures, counted here) and its pictures in it. SUNRISE=0: a build without it.
const SUN = '    <script async fetchpriority="high" src="sunrise.js"></script>\n', sun = process.env.SUNRISE !== '0'
if (!files.get('index.html').toString().includes(SUN)) throw Error('index.html is not as build.js expects: ' + SUN)
if (sun) {
  const wanted = Object.entries(loadList(files)), list = { files: Object.fromEntries(wanted.filter(([f]) => f.endsWith('.js')).map(([f, n]) => [vendor(f), n])), mb: Math.round(wanted.reduce((n, [, b]) => n + b, 0) / 1e6) }
  if (live === 2 && LIVE === 2) (list.houses = (await import('./src/buildings/houses.js')).homes.length), (list.greats = await greatBuildings())
  const art = {}
  for (const m of ['night', 'dawn']) for (const k of 'RAHEBCD') art[m + k] = 'data:image/webp;base64,' + (await readFile(`assets/loading/${m}-${k}.webp`)).toString('base64')
  files.set('sunrise.js', Buffer.from(files.get('sunrise.js').toString().replace('const LIST = null', () => 'const LIST = ' + JSON.stringify(list)).replace('const ART = null', () => 'const ART = ' + JSON.stringify(art))))
} else {
  files.delete('sunrise.js')
  files.set('index.html', Buffer.from(files.get('index.html').toString().replace(SUN, '')))
}
const hash = createHash('sha256').update(await readFile(process.env.NAMED_AS || 'build.js')) // (it changes what is written, too)
for (const file of [...files.keys()].sort()) hash.update(file + '\0' + files.get(file).length + '\0').update(files.get(file))
const build = hash.digest('hex').slice(0, 12)
const folder = 'b/' + build + '/'

const put = async (file, bytes) => {
  await mkdir(dirname(out + '/' + file), { recursive: true })
  await writeFile(out + '/' + file, bytes)
}
await rm(out, { recursive: true, force: true })
// On the first line, so line numbers stay the same; before the imports, which run first all the same.
const stamp = '(globalThis.romeFiles??=new Set()).add("' + build + '");'
for (const [file, bytes] of files) {
  if (file === 'index.html') continue
  if (file === 'seal.png' || file === 'app.webmanifest') await put(file, bytes)
  // (The sunrise unstamped: the game doesn't wait for it, so it has no say in whether the files fit.)
  const own = file.endsWith('.js') && !file.startsWith('node_modules/') && file !== 'sunrise.js'
  await put(folder + vendor(file), own ? stamp + (file === 'three-core.js' ? vendor(bytes.toString()) : bytes) : file.endsWith('.css') ? vendor(bytes.toString()) : bytes)
}
let page = files.get('index.html').toString()
page = page
  .replace(/(href|src)="([^"]+)"/g, (all, at, file) => (files.has(file) && !fixed.includes(file) ? at + '="' + folder + file + '"' : all))
  .replaceAll('./node_modules/', './' + folder + 'vendor/')
  .replace("build: 'dev'", "build: '" + build + "'")
for (const need of ["build: '" + build + "'", 'src="' + folder + 'main.js"', 'src="' + folder + 'voice-index.js"', './' + folder + 'vendor/three/'])
  if (!page.includes(need)) throw Error('index.html is not as build.js expects: no ' + need)
await put('index.html', page)

// A page kept from before 22 Dec 2026 asks for these by their old names. They fetch the new page, once, and touch nothing else.
// Where they can't remember having done so, or it didn't help, they say so instead.
const old =
  "(async()=>{if(window.romeOld)return;window.romeOld=1;const say=()=>{if(!document.querySelector('#sorry'))document.body?.insertAdjacentHTML('afterbegin','<p id=\"sorry\" role=\"alert\" style=\"position:fixed;inset:0 0 auto;z-index:9999;margin:0;padding:18px;background:#201a18;color:#f3e6c8;font:18px/1.5 Georgia,serif;text-align:center\">There is a new Rometerra. Please reload this page. Your journey is safe.</p>')};" +
  "try{if(sessionStorage.getItem('rometerra.reload'))return say();sessionStorage.setItem('rometerra.reload','old')}catch{return say()}" +
  "await Promise.allSettled(['main.js','voice-index.js','./'].map((f)=>fetch(f,{cache:'reload'})));location.reload()})()"
await put('main.js', old)
await put('voice-index.js', 'window.narrationFiles=[];' + old)
console.log('Static site ready in ' + out + '/, build ' + build + (live === 2 ? ', the bigger city' : ''))
