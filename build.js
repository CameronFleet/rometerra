import { mkdir, readFile, writeFile, rm } from 'node:fs/promises'
import { dirname } from 'node:path'
import { publicFiles } from './files.js'

const vendor = (path) => path.replaceAll('node_modules/', 'vendor/')
await rm('dist', { recursive: true, force: true })
for (const file of [
  ...publicFiles,
  ...['three', '@fontsource/cinzel', '@fontsource/lora'].map((pkg) => 'node_modules/' + pkg + '/LICENSE'),
]) {
  const output = 'dist/' + vendor(file)
  await mkdir(dirname(output), { recursive: true })
  const bytes = await readFile(file)
  await writeFile(output, /\.(html|css)$/.test(file) ? vendor(bytes.toString()) : bytes)
}
console.log('Static site ready in dist/')
