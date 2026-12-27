// node tests/film/seen-all.mjs <built folder> <out> [story ...]: goes through all the stories in the street by itself, one after another, without a film
// (storyrun.mjs with NOFILM=1), and says of every spoken line and every fight what could not be seen: <out>/seen.txt, with a picture of each fault in
// <out>/<story>. A story that breaks off does not hold up the rest. It stops by itself below DISK (9) GB free, and after HOURS (5.5).
// HEAVY=<heavy.sh>: every story waits its turn there. MOST: minutes for one story once it has begun (15).
import { spawn } from 'node:child_process'
import { statfsSync, mkdirSync, writeFileSync } from 'node:fs'
import { resolve, join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
const [dir, out, ...asked] = process.argv.slice(2), here = dirname(fileURLToPath(import.meta.url)), root = resolve(here, '../..')
const stories = asked.length ? asked : ['post', 'saturn', 'widow', 'baths', 'breakfast', 'water', 'horse', 'hands', 'feud', 'jupiter', 'beans', 'wall']
const least = +(process.env.DISK || 9), end = Date.now() + +(process.env.HOURS || 5.5) * 3600e3, most = +(process.env.MOST || 15) * 60e3
const free = () => { const q = statfsSync(resolve(out)); return (q.bavail * q.bsize) / 1e9 }
mkdirSync(out, { recursive: true })
const told = [], tell = (l) => { told.push(l); console.log(l); writeFileSync(join(out, 'seen.txt'), told.join('\n') + '\n') }
let stop = ''
for (const story of stories) {
  if (!stop && free() < least) stop = 'only ' + free().toFixed(1) + ' GB of disk left'
  if (!stop && Date.now() > end) stop = 'out of time'
  if (stop) { tell('STOPPED before ' + story + ': ' + stop); break }
  const began = Date.now(), lines = []
  let playing = 0, why = ''
  await new Promise((done) => {
    const run = [process.execPath, join(here, 'storyrun.mjs'), resolve(dir), resolve(out, story), story, 'phone']
    // (A group of its own, so that all of this one run, and nothing else, can be ended.)
    const child = spawn(...(process.env.HEAVY ? [process.env.HEAVY, run] : [run[0], run.slice(1)]), { cwd: root, detached: true, env: { ...process.env, NOFILM: '1', NOCHECK: '' }, stdio: ['ignore', 'pipe', 'pipe'] })
    const quit = (w) => { if (why) return; why = w; for (const [s, ms] of [['SIGTERM', 0], ['SIGKILL', 8000]]) setTimeout(() => { try { process.kill(-child.pid, s) } catch {} }, ms).unref() }
    const watch = setInterval(() => {
      if (free() < least) (stop = 'less than ' + least + ' GB of disk left'), quit(stop)
      else if (Date.now() > end) (stop = 'out of time'), quit(stop)
      else if (playing && Date.now() - playing > most) quit('longer than ' + most / 60e3 + ' minutes')
    }, 5000)
    let rest = ''
    const hear = (d) => { rest += d; const l = rest.split('\n'); rest = l.pop(); for (const q of l) { if (/^begins at|^seeded/.test(q)) playing ||= Date.now(); lines.push(q) } }
    child.stdout.on('data', hear), child.stderr.on('data', hear)
    child.on('error', (e) => lines.push(String(e)))
    child.on('close', () => { clearInterval(watch); if (rest) lines.push(rest); done() })
  })
  for (const l of lines) if (/ (FAULT|SEEN|note |STUCK|LOST|THE CHECK)/.test(l) && !/ note: /.test(l)) tell(l)
  const whole = lines.some((l) => / DONE/.test(l)), errors = lines.find((l) => / errors \[/.test(l) && !/errors \[\]/.test(l))
  if (errors) tell(story + ': ' + errors)
  if (!whole) tell('BROKE OFF ' + story + ': ' + (why || lines.filter((l) => l.trim() && !/^\s+at |lens |frames /.test(l)).slice(-3).join(' / ').slice(0, 400)))
  tell('--- ' + story + ', ' + Math.round((Date.now() - (playing || began)) / 1000) + ' s, ' + free().toFixed(1) + ' GB free')
}
tell('END: ' + told.filter((l) => / SEEN /.test(l)).length + ' of ' + stories.length + ' stories looked through, ' + told.filter((l) => / FAULT /.test(l)).length + ' faults')
