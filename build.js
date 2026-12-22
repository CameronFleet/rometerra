import { createHash } from 'node:crypto'
import { mkdir, readFile, writeFile, rm } from 'node:fs/promises'
import { dirname } from 'node:path'
import { manifest, publicFiles } from './files.js'

// dist/ holds the page and the few files with fixed names, and everything else in b/<build>/, so that a page can only
// ever load the files it was built with. The build's name comes from what is in it: the same files, the same name.
const out = process.env.OUT || 'dist'
const fixed = ['index.html', 'seal.png', 'app.webmanifest']
const vendor = (path) => path.replaceAll('node_modules/', 'vendor/')
const files = new Map()
for (const file of [...publicFiles, ...['three'].map((pkg) => 'node_modules/' + pkg + '/LICENSE')]) files.set(file, await readFile(file))
files.set('voice-index.js', Buffer.from(manifest))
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
console.log('Static site ready in ' + out + '/, build ' + build)
