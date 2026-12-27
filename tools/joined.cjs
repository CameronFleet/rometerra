// Asked by main.js, view.js and art.js as they are read in node: are they still what their parts make? (tools/source.js)
const { readFileSync, readdirSync } = require('node:fs'), { createHash } = require('node:crypto'), { join } = require('node:path')
module.exports = (name, sum) => {
  const dir = join(__dirname, '..', name), h = createHash('sha256')
  for (const f of readdirSync(dir).filter((f) => /^\d\d-.*\.js$/.test(f)).sort()) h.update(readFileSync(join(dir, f)))
  if (h.digest('hex').slice(0, 16) !== sum) throw Error(name + '.js is older than its parts in ' + name + '/: run node tools/source.js')
}
