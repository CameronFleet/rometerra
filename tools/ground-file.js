// The bigger city's ground written down (ground-cells.js), worked out by world.js itself, so it always fits the plan it is built with. For build.js.
// In a process of its own: other modules set things down on the ground as soon as they are read (yards.js, compita.js), and build.js has read some.
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
export const groundFile = (source) => execFileSync(process.execPath, [fileURLToPath(import.meta.url)], { input: source, env: { ...process.env, ROME_MAP: '2' }, maxBuffer: 1 << 26 }).toString()
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const source = (await import('node:fs')).readFileSync(0, 'utf8')
  const { packGround, readGround } = await import('../src/terrain/ground-cells.js'), { groundCells, groundSize } = await import('../src/city/world.js')
  const cells = groundCells(), text = packGround(cells, groundSize[0]), back = readGround(text, ...groundSize)
  if (Buffer.compare(Buffer.from(back.buffer), Buffer.from(cells.buffer))) throw Error('the ground does not unpack to what was worked out')
  const was = 'export const GROUND = null'
  if (source.split(was).length !== 2) throw Error('ground-cells.js is not as tools/ground-file.js expects')
  process.stdout.write(source.replace(was, () => 'export const GROUND = ' + JSON.stringify(text)))
}
