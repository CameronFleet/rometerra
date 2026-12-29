// The answers of written.js, worked out by building the whole city once, in a process of its own (as tools/ground-file.js). For build.js.
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
export const writtenFile = (source) => execFileSync(process.execPath, [fileURLToPath(import.meta.url)], { input: source, env: { ...process.env, ROME_MAP: '2' }, maxBuffer: 1 << 26 }).toString()
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const source = (await import('node:fs')).readFileSync(0, 'utf8'), log = console.log
  console.log = () => {}
  const any = new Proxy(function () {}, { get: (t, k) => (k === Symbol.toPrimitive ? () => 0 : any), set: () => true, apply: () => any })
  globalThis.innerWidth = 393
  globalThis.innerHeight = 659
  globalThis.document = { createElement: () => ({ getContext: () => any, style: {}, width: 1, height: 1 }), body: { classList: { contains: () => false } }, fonts: { load: async () => {}, add() {} } }
  const { packAnswers, readAnswers } = await import('../src/city/written.js'), T = await import('three'), { city } = await import('../art.js')
  const keep = (globalThis.romeAnswers = {})
  city(new T.Scene())
  const out = {}
  for (const [name, list] of Object.entries(keep)) {
    out[name] = packAnswers(list)
    if (Buffer.compare(Buffer.from(readAnswers(out[name])), Buffer.from(list))) throw Error('the answers do not unpack to what was worked out: ' + name)
  }
  if (!out.plants || !out.weeds || !out.street) throw Error('answers are missing: ' + Object.keys(out))
  out.yards = JSON.parse(execFileSync(process.execPath, [fileURLToPath(new URL('./yard-answers.js', import.meta.url))], { env: { ...process.env, ROME_MAP: '2' }, maxBuffer: 1 << 26 }))
  const was = 'export const ANSWERS = null'
  if (source.split(was).length !== 2) throw Error('written.js is not as tools/written-file.js expects')
  process.stdout.write(source.replace(was, () => 'export const ANSWERS = ' + JSON.stringify(out)))
}
