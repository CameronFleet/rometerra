// M2-W4: the workshop ladders (Weaving, Medicine, Cooking, Pottery, Metalwork) and Titus's
// imports and tiered outfitter, as HTML for main.js. The helpers (row, btn, actions, needs)
// are main.js's own, passed in. No state of its own.
import { level, list, has, coins, money, imports, importPrice, named, recipes } from '../game/game.js'
import { equipment } from '../player/kit.js'
import { ladder, USES, MEND, mendBar, mendLevel, smithFee } from '../player/ladders.js'
import { outfitter, tierNote } from '../player/gear.js'
import { rating } from '../player/satchel.js'

const uses = (k) =>
  USES[k]?.light === 'underground'
    ? ' · stays lit underground'
    : USES[k]?.cures
      ? ' · cures poison'
      : USES[k]?.stamina
        ? ' · +' + USES[k].stamina + ' stamina on the road'
        : equipment[k]
          ? ' · ' + tierNote(k)
          : ''

// The picture for a row: goods by key, kit by its own art or its slot (as satchel.glyph).
const own = ['pilum', 'pugio', 'gladius', 'mail', 'coolus', 'scutum', 'subarmalis', 'padded']
const pic = (k) => (equipment[k] && !own.includes(k) ? equipment[k].slot : k)
// The ladder of one workshop: every row, the locked ones greyed with their level.
export function workshopHtml(s, job, { row, btn, actions, needs }) {
  const lv = level(s.xp[job])
  let html =
    '<h2>' +
    job +
    ' · level ' +
    lv +
    '</h2><small>New recipes open at levels 5, 10, 15 and 20. The first make of each pays a lesson. Select an ingredient to go to its source.</small>'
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
  if (job === 'Metalwork') html += mendHtml(s, { row, btn })
  return html
}
// Dented armour (a lost fight): mend it here with a bar of its own metal.
function mendHtml(s, { row, btn }) {
  let html = '<h3 class="rung">Mending</h3>'
  const dents = s.kit.dents || []
  if (!dents.length)
    return html + '<small>A lost fight dents tier 2–3 body armour. Mend it here from Metalwork ' + MEND.level + ' with one bar of its metal.</small>'
  for (const id of dents) {
    const bar = mendBar(id),
      need = mendLevel(id),
      ok = level(s.xp.Metalwork) >= need
    html += row(
      'armour',
      'Mend · ' + equipment[id].name,
      (ok ? '' : 'Needs Metalwork ' + need + ' · ') + '1 × ' + named(bar) + ' · ' + (s.bag[bar] || 0) + ' carried',
      btn(ok ? 'Mend' : 'Level ' + need, 'mend ' + id, true, ok && s.bag[bar] > 0),
    )
  }
  return html
}

// Titus's imports (metals, dyes, garum), a unit at a time.
// only, title, note: the metal seller's stall in Ostia (abroad.js) sells some of them at the same price.
export function importsHtml(s, { row, btn }, { only = null, title = 'Imports from Ostia', note = 'Rome has no mines. Metal for the forge comes in by ship.' } = {}) {
  let html = '<h2>' + title + '</h2><small>' + note + '</small>'
  const forFor = { wool: 'the loom', garum: 'the oven', honey: 'the oven', cheese: 'the oven' }
  for (const [id, n] of Object.entries(imports)) {
    if (only && !only.includes(id)) continue
    const cost = n * importPrice(id)
    html += row(
      id,
      named(id) + (n > 1 ? ' × ' + n : ''),
      (s.bag[id] || 0) + ' carried · for ' + (forFor[id] || 'the Velabrum forge'),
      btn(coins(cost), 'provision ' + id, true, money(s) >= cost),
      id,
    )
  }
  return html
}

// The outfitter: up to one tier above Lucius's own; higher tiers greyed with their level.
export function outfitterHtml(s, { row, btn }) {
  let html = ''
  // Titus's smith mends dented armour for a share of its price.
  for (const id of s.kit.dents || [])
    html += row('armour', 'Smith · mend ' + equipment[id].name, 'Dented: half its defence until mended', btn(coins(smithFee(id)), 'smith ' + id, true, money(s) >= smithFee(id)))
  html = (html ? '<h2>Smith</h2>' + html : '') + '<h2>Outfitter</h2><small>Titus stocks kit up to one tier above yours.</small>'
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
        id,
      ) +
      '</div>'
  return html
}
