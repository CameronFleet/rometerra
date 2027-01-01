// Complete the standalone build for upload. The platform holds the reviewed GameKit integration.
import {readFile, readdir, writeFile, mkdir, rm} from 'node:fs/promises'
import {createHash} from 'node:crypto'
const [build] = await readdir('dist/b')
if (!/^[a-f0-9]{12}$/.test(build)) throw Error('Run npm run build first')
// The hosted integration removes the manifest link from index.html. Leave
// the link for that patch, but omit both standalone-only files before upload.
for (const dir of ['dist', 'dist/b/' + build]) await rm(dir + '/app.webmanifest')
const list = await readFile('dist/b/' + build + '/music-files.txt', 'utf8')
await mkdir('dist/music', {recursive:true})
for (const row of list.trim().split('\n')) {
  const [hash, name] = row.split('  ')
  if (!/^[^/\\]+\.[a-f0-9]{12}\.mp3$/.test(name)) throw Error('Invalid release path')
  const bytes = await readFile('music/' + name.replace(/\.[a-f0-9]{12}\.mp3$/, '.mp3'))
  if (createHash('sha256').update(bytes).digest('hex') !== hash) throw Error('Changed asset ' + name)
  await writeFile('dist/music/' + name, bytes)
}

// These development-only Node fallbacks evaluate scripts from disk. The
// browser already gets both scripts from index.html. Vibetropolis owns rooms.
for (const file of ['city-plan.js', 'house-kit.js', 'multiplayer.js']) {
  const path = 'dist/b/' + build + '/' + file
  const source = await readFile(path, 'utf8')
  const browser = file === 'multiplayer.js'
    ? source.replace('const url = serverUrl()', 'const url = null')
        .replace(/  function connect\(\) \{[\s\S]*?\n  \}\n  function lost\(/, '  function connect() {}\n  function lost(')
    : source.replace(/  if \(!globalThis\.ROME_(?:PLAN|HOUSES) && typeof process !== 'undefined'\) \{\n[^\n]+\n[^\n]+\n  \}\n/, '')
  if (browser === source || /new (Function|WebSocket)\(/.test(browser)) throw Error('Check the browser adapter for ' + file)
  await writeFile(path, browser)
}
// Keep the MIT notice with the hosted copy, including when the entry page is patched.
const html = await readFile('dist/index.html', 'utf8')
const notice = (await readFile('LICENSE', 'utf8')).trim()
if (!html.includes('<head>') || !notice.startsWith('MIT License') || notice.includes('--')) throw Error('Check the release notice')
await writeFile('dist/index.html', html.replace('<head>', () => '<head>\n    <!--\n' + notice + '\n    -->'))
console.log('Rometerra ' + build + ' ready for Vibetropolis')
