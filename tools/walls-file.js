// The walls of walls-written.js, worked out by hill-kit.js itself, in a process of its own (as tools/ground-file.js). For build.js.
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
export const wallsFile = (source) => execFileSync(process.execPath, [fileURLToPath(import.meta.url)], { input: source, env: { ...process.env, ROME_MAP: '2' }, maxBuffer: 1 << 26 }).toString()
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const source = (await import('node:fs')).readFileSync(0, 'utf8')
  console.log = console.warn
  const { packWalls } = await import('../src/city/walls-written.js')
  await import('../art.js') // (it sets things down on the ground first, as in the game)
  const { atOnce } = await import('../src/streaming/turns.js'), { wallSteps } = await import('../src/buildings/hill-kit.js'), { plantGardens } = await import('../src/terrain/garden-view.js')
  plantGardens()
  const was = 'export const WALLS = null'
  if (source.split(was).length !== 2) throw Error('walls-written.js is not as tools/walls-file.js expects')
  process.stdout.write(source.replace(was, () => 'export const WALLS = ' + JSON.stringify(packWalls(atOnce(wallSteps(null)), [0xffffff, 0xffffff, 0xffffff]))))
}
