// Which city does this page draw? A test asked for the bigger one that looks at today's passes and says nothing (that
// happened: 22 Dec 2026). So every browser run opens its page with `asked`, and calls onMap(page) once it stands: the
// answer comes from the page's own extent.js and plan, is printed, and a wrong one ends the test.
//   ROME_MAP=2 node tests/<test>.js   the bigger city; without it, the map in extent.js LIVE
import { MAP } from '../extent.js'
if (process.env.ROME_MAP && +process.env.ROME_MAP !== MAP.version) throw new Error('there is no map ' + process.env.ROME_MAP)
export const asked = 'map=' + MAP.version // for the page's address
const told = new Set()
export async function onMap(page, want = MAP.version) {
  const got = await page.evaluate(async () => {
    const main = document.querySelector('script[type=module][src]').src
    const { MAP } = await import(new URL('extent.js', main).href)
    return { version: MAP.version, bounds: MAP.bounds.join(' '), plan: globalThis.ROME_PLAN?.meta.version || 'none' }
  })
  const text = 'on map ' + got.version + ' (bounds ' + got.bounds + ', plan ' + got.plan + ')'
  if (got.version !== want) throw new Error('WRONG MAP: this page is ' + text + ', the test is for map ' + want)
  if (!told.has(text)) console.log(text), told.add(text)
  return got
}
