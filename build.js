import { createHash } from 'node:crypto'
import { mkdir, readFile, readdir, writeFile, rm } from 'node:fs/promises'
import { dirname } from 'node:path'
import { gunzipSync, gzipSync } from 'node:zlib'
import { manifest, publicFiles, songs } from './files.js'
import { LIVE } from './extent.js'
import { fromSteps, toSteps } from './stream-steps.js'
import { loadList } from './tools/load-list.js'

// dist/ holds the page and the few files with fixed names, and everything else in b/<build>/, so that a page can only
// ever load the files it was built with. The build's name comes from what is in it: the same files, the same name.
const out = process.env.OUT || 'dist'
const fixed = ['index.html', 'seal.png', 'app.webmanifest']
const vendor = (path) => path.replaceAll('node_modules/', 'vendor/')
const PLAN = '<script src="city-data.js"></script><script src="city-houses.js"></script>'
const files = new Map()
for (const file of [...publicFiles, ...['three'].map((pkg) => 'node_modules/' + pkg + '/LICENSE')]) files.set(file, await readFile(file))
files.set('voice-index.js', Buffer.from(manifest))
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
const hash = createHash('sha256').update(await readFile('build.js')) // (it changes what is written, too)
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
  const own = file.endsWith('.js') && !file.startsWith('node_modules/')
  await put(folder + vendor(file), own ? stamp + (file === 'three-core.js' ? vendor(bytes.toString()) : bytes) : file.endsWith('.css') ? vendor(bytes.toString()) : bytes)
}
let page = files.get('index.html').toString()
// The loading screen goes into the page itself, so that it is there before anything is fetched, with what there is to fetch
// and to build: true figures, counted here.
const inline = (tag, text) => {
  if (page.split(tag).length !== 2) throw Error('index.html is not as build.js expects: ' + tag)
  page = page.replace(tag, () => text)
}
const wanted = Object.entries(loadList(files)), scripts = wanted.filter(([f]) => f.endsWith('.js'))
const list = { files: Object.fromEntries(scripts.map(([f, n]) => [vendor(f), n])), mb: Math.round(wanted.reduce((n, [, b]) => n + b, 0) / 1e6) }
if (live === 2 && LIVE === 2) {
  list.houses = (await import('./houses.js')).homes.length
  list.greats = Object.keys((await import('./great.js')).greats).length
}
inline('<link rel="stylesheet" href="loading.css" />', '<style>' + files.get('loading.css') + '</style>')
inline('<script src="loading.js"></script><script src="dawn.js"></script>', '<script>rome.list=' + JSON.stringify(list) + '</script><script>' + files.get('loading.js') + '</script><script>' + files.get('dawn.js') + '</script>')
inline("romeDawn('assets/loading/')", "romeDawn('" + folder + "assets/loading/')")
page = page
  .replace(/(href|src)="([^"]+)"/g, (all, at, file) => (files.has(file) && !fixed.includes(file) ? at + '="' + folder + file + '"' : all))
  .replaceAll('./node_modules/', './' + folder + 'vendor/')
  .replace("build: 'dev'", "build: '" + build + "'")
// Every script is asked for at once, where otherwise each would only be found once the one that needs it is read; and the game
// starts one drawn picture after the last is here (loading.js ready), for running them all holds up the page. A browser that
// can't do this, or a file that won't come, starts it in the ordinary way, which knows what to do about a missing file.
const ahead = scripts.map(([f]) => vendor(f)).filter((f) => !['city-data.js', 'city-houses.js', 'voice-index.js'].includes(f)) // (those three stand in the page)
const hold = `<script>
      rome.left = ${ahead.length}
      rome.start = () => {
        const tag = document.querySelector('script[data-src]')
        if (!tag || rome.begun) return
        rome.begun = true
        const run = () => { const s = document.createElement('script'); s.type = 'module'; s.src = tag.dataset.src; s.onerror = () => rome.again(); tag.replaceWith(s) }
        window.romeWait ? romeWait.then(run) : run()
      }
      rome.here = () => { if (rome.left < 1 && !rome.begun && document.querySelector('script[data-src]')) rome.load ? rome.load.ready(rome.start) : rome.start() }
      rome.bad = () => { rome.left = -1e9; rome.start() }
    </script>
    ` + ahead.map((f) => `<link rel="modulepreload" href="${folder}${f}" onload="rome.left--;rome.here()" onerror="rome.bad()">`).join('') + '\n    '
inline('<script src="' + folder + 'city-data.js">', hold + '<script src="' + folder + 'city-data.js">')
inline('<script type="module" src="' + folder + 'main.js" onerror="rome.again()"></script>', `<script type="module-later" data-src="${folder}main.js"></script>
    <script>rome.left < 0 || !rome.load || !document.createElement('link').relList?.supports?.('modulepreload') ? rome.start() : rome.here()</script>`)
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
