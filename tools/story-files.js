// Build-time only. Compare the whole slot with its declaration, including
// lazy modules and takes. Documents and the standalone stage stay private.
import { readdirSync, readFileSync } from 'node:fs'
import { publicName } from './source.js'
import { posix } from 'node:path'

function list(root, dir) {
  const files = []
  for (const entry of readdirSync(new URL(dir, root), { withFileTypes: true })) {
    const path = dir + entry.name
    if (entry.isDirectory()) files.push(...list(root, path + '/'))
    else if (!entry.isFile()) throw Error('Invalid story file: ' + path)
    else if (!/^(stage\.(js|html|css)|.*\.md|\.DS_Store)$/i.test(entry.name)) files.push(path)
  }
  return files
}

export function storyFiles(registered, shared, root = new URL('../', import.meta.url)) {
  const out = []
  for (const { id, files } of registered) {
    const dir = 'stories/' + id + '/', actual = new Set(list(root, dir)), declared = new Set(files)
    if (!declared.has(dir + 'story.js') || declared.size !== files.length) throw Error('Invalid story manifest: ' + id)
    for (const path of declared)
      if (!actual.has(path)) throw Error('Missing or private story file: ' + path)
    for (const path of actual)
      if (!declared.has(path)) throw Error('Undeclared story file: ' + path)
    // An absent dependency could be missing from both lists. Check literal
    // imports too, without invoking a story's world or any of its scenes.
    for (const path of files) {
      if (!path.endsWith('.js')) continue
      const code = readFileSync(new URL(path, root), 'utf8')
      for (const [, ref] of code.matchAll(/\b(?:from\s*|import\s*(?:\(\s*)?)['"]([.][^'"\n]+)['"]/g)) {
        const target = publicName(posix.join(posix.dirname(path), ref)) // (plain names: files.js)
        if (!declared.has(target) && !shared.has(target)) throw Error('Undeclared dependency of ' + path + ': ' + target)
      }
    }
    out.push(...files)
  }
  return out
}

// The off build needs only the pure wage calculations and their imports.
// Never follow a lazy world import or copy a private stage.
export function wageFiles(file, shared, root = new URL('../', import.meta.url)) {
  const dir = posix.dirname(file) + '/', seen = new Set()
  function include(path) {
    if (shared.has(path) || seen.has(path)) return
    if (!path.startsWith(dir) || !path.endsWith('.js') || path.endsWith('/stage.js'))
      throw Error('Invalid wage dependency: ' + path)
    seen.add(path)
    const code = readFileSync(new URL(path, root), 'utf8')
    for (const [, ref] of code.matchAll(/\b(?:from|import)\s*['"]([.][^'"\n]+)['"]/g))
      include(publicName(posix.join(posix.dirname(path), ref)))
  }
  include(file)
  return seen
}
