// M2-W4: the workshop ladders (Weaving, Medicine, Cooking, Pottery, Metalwork) and Titus's
// imports and tiered outfitter, as HTML for main.js. The helpers (row, btn, actions, needs)
// are main.js's own, passed in. No state of its own.
import { level, list, has, coins, money, retail, imports, named, recipes } from './game.js'
import { equipment } from './kit.js'
import { ladder, USES } from './ladders.js'
import { outfitter, tierNote } from './gear.js'
import { rating } from './satchel.js'

const uses = (k) =>
  USES[k]?.light > 1
    ? ' · burns long in dark places'
    : USES[k]?.cures
      ? ' · cures poison'
      : equipment[k]
        ? ' · ' + tierNote(k)
        : ''

// The picture for a row: goods by key, kit by its own art or its slot (as satchel.glyph).
const own = ['pilum', 'pugio', 'gladius', 'mail', 'coolus', 'scutum', 'subarmalis']
const pic = (k) => (equipment[k] && !own.includes(k) ? equipment[k].slot : k)
// The ladder of one workshop: every row, the locked ones greyed with their level.
export function workshopHtml(s, job, { row, btn, actions, needs }) {
  const lv = level(s.xp[job])
  let html =
    '<h2>' +
    job +
    ' · level ' +
    lv +
    '</h2><small>Recipes open at levels 1, 5, 10, 15 and 20. Select an ingredient to go to its source.</small>'
  for (const rung of ladder(s, job)) {
    html +=
      '<h3 class="rung' +
      (rung.open ? '' : ' locked') +
      '">Level ' +
      rung.level +
      (rung.open ? '' : ' · locked') +
      '</h3>'
    for (const k of rung.recipes) {
      const need = recipes[job][k][1]
      html += rung.open
        ? row(pic(k), named(k), list(need) + uses(k), btn('Make', 'craft ' + k, true, has(s, need))) +
          actions(needs(need))
        : '<div class="lockedRow">' +
          row(pic(k), named(k), 'Opens at ' + job + ' ' + rung.level + ' · ' + list(need), btn('Level ' + rung.level, 'craft ' + k, true, false)) +
          '</div>'
    }
  }
  if (job === 'Metalwork')
    html +=
      '<small>Copper, tin and iron come in through Ostia: buy them from Titus. Repairs open with the named smiths later.</small>'
  return html
}

// Titus's imports (metals, dyes, garum), a unit at a time.
export function importsHtml(s, { row, btn }) {
  let html = '<h2>Imports from Ostia</h2><small>Rome has no mines. Metal for the forge comes in by ship.</small>'
  for (const [id, n] of Object.entries(imports)) {
    const cost = n * retail(s, id)
    html += row(
      id,
      named(id) + (n > 1 ? ' × ' + n : ''),
      (s.bag[id] || 0) + ' carried · for ' + (['copper', 'tin', 'iron'].includes(id) ? 'the forge' : id === 'garum' ? 'the oven' : 'the loom'),
      btn(coins(cost), 'provision ' + id, true, money(s) >= cost),
    )
  }
  return html
}

// The outfitter: up to one tier above Lucius's own; higher tiers greyed with their level.
export function outfitterHtml(s, { row, btn }) {
  let html = '<h2>Outfitter</h2><small>Titus stocks kit up to one tier above yours.</small>'
  for (const { id, item, sale, note } of outfitter(s))
    html +=
      '<div class="' +
      (sale ? '' : 'lockedRow') +
      '">' +
      row(
        item.slot,
        item.name,
        sale ? rating(id, s) : note + ' · Titus keeps it back for now',
        s.kit.owned.includes(id) ? '✓' : sale ? btn(item.cost + ' d', 'buyKit ' + id, true, s.gold >= item.cost) : btn(note, 'buyKit ' + id, false, false),
      ) +
      '</div>'
  return html
}
