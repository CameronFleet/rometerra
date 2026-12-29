// What the baked buildings (stream-bake.js) belong to: the plan, and which great buildings stand in place of plain ones.
// The bake writes it down and build.js compares. A process of its own, so it is always the bigger map's.
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
const me = fileURLToPath(import.meta.url)
export const bakedFor = () => execFileSync(process.execPath, [me], { env: { ...process.env, ROME_MAP: '2' }, cwd: fileURLToPath(new URL('..', import.meta.url)), encoding: 'utf8' }).trim()
if (process.argv[1] === me) {
  const { greats } = await import('../src/landmarks/great.js'), { planSign } = await import('../src/streaming/stream-plan.js')
  console.log(planSign() + ' with ' + greats.map((o) => o.id).sort().join(' '))
  process.exit(0)
}
