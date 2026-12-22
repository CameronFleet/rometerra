// Adds a building to the gallery's picker (or keeps it), in the agreed order.  node tools/refresh-list.mjs
import { readdirSync, writeFileSync, existsSync } from 'node:fs'
const root = new URL('../gallery/', import.meta.url).pathname
const ORDER = ['portunus', 'tabularium', 'round', 'street', 'insula', 'domus', 'thermopolium', 'bakery', 'fullonica', 'baths', 'workshop', 'horreum', 'aedes', 'taberna', 'pantheon', 'pompey', 'jupiter', 'colosseum', 'circus', 'caracalla', 'trajan', 'palace']
const ids = readdirSync(root + 'data').filter((f) => f.endsWith('.js')).map((f) => f.slice(0, -3)).filter((id) => existsSync(root + `plan/${id}.js`)).sort((a, b) => ORDER.indexOf(a) - ORDER.indexOf(b))
const rows = []
for (const id of ids) {
  const kinds = (await import(root + `plan/${id}.js`)).default.kinds?.map((k) => k.name)
  rows.push({ id, name: (await import(root + `data/${id}.js`)).default.about.name, ...(kinds?.length > 1 ? { kinds } : {}) })
}
writeFileSync(root + 'list.js', '// The buildings in the gallery, in the order of the picker. Made by tools/refresh-list.mjs.\nexport default ' + JSON.stringify(rows) + '\n')
console.log(rows.map((r) => r.name).join(', '))
