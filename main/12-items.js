function purpose(k) {
  if (k === 'glandes')
    return 'Equip a sling to fire automatically. Each bullet adds 3 accuracy and 2 max hit. When empty you throw pebbles.'
  if (healing[k])
    return (
      'Heals ' + healing[k] + ' HP in a brawl or prepares up to ' + Math.min(12, healing[k]) + ' extra HP.'
    )
  return (
    {
      band: 'Give to tenants for Oratory XP or use in sailcloth and care kits.',
      lamp: 'Offer in a temple for a harvest bonus.',
      vase: 'Deliver to a domus for 52 denarii.',
      sail: 'Supply a dispatch or sell to Titus.',
      tablet: 'Bring to Gaius, fill a contract or sell to Titus.',
    }[k] ||
    'Ingredient for ' +
      Object.values(recipes)
        .flatMap((set) =>
          Object.entries(set)
            .filter(([, r]) => r[1][k])
            .map(([out]) => named(out).toLowerCase()), // M2 hook
        )
        .join(', ') +
      '.'
  )
}
function itemMenu(k, extra) {
  const gear = equipment[k],
    worn = gear && !extra && s.kit[gear.slot] === k
  const use = gear
    ? btn(worn ? 'Remove' : 'Equip', (worn ? 'remove ' : 'equip ') + k, true)
    : items[k]
      ? btn(['bread', 'stew', 'feast'].includes(k) ? 'Eat' : 'Use', 'use ' + k, true)
      : ''
  display(
    'itemMenu',
    title(k),
    '<div class="inspectItem">' +
      glyph(k) +
      '<p>' +
      (k === 'coin' ? coins(money(s)) : quantity(s, k) + ' carried') +
      '</p></div>' +
      actions(
        use +
          btn('Examine', 'item ' + k + (extra ? ' spare' : '')) +
          btn('Drop', 'drop ' + k + (extra ? ' spare' : '')) +
          (quantity(s, k) > 1 ? btn('Drop all', 'all ' + k) : '') +
          btn('Back', 'bag'),
      ),
    'compact',
  )
}
// A mouse over an item, or the keyboard on it: what it is, beside the panel (item-tip.js).
hideTip = itemTips([panel, dockBody], (act) => { const a = itemAbout(s, act, purpose); return a && (crossing || about.riding) ? { ...a, click: '' } : a }, () => ui) // (on the barge a click does nothing)
const pageOf = (el) => (el.closest('#dock') ? dockPage : page)
for (const root of [panel, dockBody]) root.addEventListener('contextmenu', (e) => {
  const slot = e.target.closest('[data-act^="item "]')
  if (!slot) return
  e.preventDefault()
  clearTimeout(pressTimer)
  itemMenu(...slot.dataset.act.split(' ').slice(1))
})
function inspectItem(k, extra) {
  const gear = equipment[k],
    own = gear && !extra && s.kit[gear.slot] === k
  const desc = gear
    ? slots[gear.slot] +
      ' · ' +
      rating(k, s) + // M1 hook: level fit
      '. ' +
      (gear.cost ? 'Sold at Titus’s market.' : '') + // M2 hook: forged and woven kit
      (jobFor(k) ? ' Made at the ' + sites[source(k)].name + ' (' + jobFor(k) + ' ' + recipes[jobFor(k)][k][0] + ').' : gear.cost ? '' : 'Recover from a street purse or courier post.') +
      (k === 'sling'
        ? ' Uses glandes first, then pebbles.'
        : k === 'pilum'
          ? ' Reusable set of throwing spears. Each cast includes four ticks to rearm. No spare ammunition required.'
          : ' Wear in a street fight.')
    : items[k]
      ? items[k][2] + ' ' + purpose(k) + ' Sell to Titus for ' + coins(price(s, k)) + '.'
      : upgrades[k]
        ? upgrades[k][2] + ' A permanent market upgrade while carried.'
        : 'Sixteen asses make a denarius. Spend them at shops and courier posts.'
  const use = gear
    ? btn(own ? 'Remove' : 'Equip', (own ? 'remove ' : 'equip ') + k, true)
    : items[k]
      ? btn(['bread', 'stew', 'feast'].includes(k) ? 'Eat' : 'Use', 'use ' + k, true) + // M2-W10 hook: the tutorial says Eat
        btn(s.pin === k ? 'Unpin' : 'Pin', 'pin ' + k) +
        btn('Find', 'go ' + source(k))
      : ''
  display(
    'detail',
    title(k),
    '<div class="inspectItem">' +
      glyph(k) +
      '<p>' +
      desc +
      '</p></div>' +
      actions(use + btn('Drop one', 'drop ' + k + (extra ? ' spare' : '')) + btn('Back', 'bag')),
  )
}
function bank() {
  const rack = (stored) =>
    (stored ? s.kit.stored || [] : unworn(s.kit))
      .map((id) =>
        row(
          equipment[id].slot,
          title(id),
          rating(id, s), // M1 hook: level fit
          btn(
            stored ? 'Take' : 'Store',
            (stored ? 'fetchKit ' : 'storeKit ') + id,
            true,
            !stored || contents(s).length < 30,
          ),
          id + ' spare', // (never the piece he has on)
        ),
      )
      .join('')
  const rows = (stock, action) =>
    Object.entries(stock)
      .map(([k, n]) =>
        row(
          k,
          items[k][0] + ' × ' + n,
          '',
          btn(
            action,
            action + ' ' + k,
            true,
            action === 'Store' ? spare(s, k) : contents(s).length < 30 || (stackable(k) && s.bag[k]),
          ),
          k,
        ),
      )
      .join('')
  display(
    'bank',
    view.region ? ostiaText.bank.title : 'Bankers’ tables', // M3: one account, two counters
    '<small>' + (view.region ? ostiaText.bank.note : 'Forum · Deposits are free. Excess goods arrive here automatically.') + '</small><h2>Stored</h2>' +
      (rows(s.bank, 'Take') + rack(true) || 'Nothing on deposit.') +
      '<h2>Carried</h2>' +
      rows(s.bag, 'Store') +
      rack(false),
  )
}
function slotPage(slot) {
  const list = Object.keys(equipment).filter((k) => equipment[k].slot === slot && carried(s.kit).includes(k))
  display(
    'slot',
    slots[slot],
    list
      .map((k) =>
        row(
          slot,
          title(k),
          rating(k, s), // M1 hook: level fit
          btn(s.kit[slot] === k ? 'Remove' : 'Equip', (s.kit[slot] === k ? 'remove ' : 'equip ') + k, true),
          k,
        ),
      )
      .join('') +
      (list.length ? '' : '<p>Check Titus’s stock or look for this slot in the rival districts.</p>') +
      actions(btn('Visit Titus', 'go titus') + btn('Find rivals', 'danger') + btn('Back', 'doll')),
  )
}
let pressTimer
for (const root of [panel, dockBody]) root.addEventListener('pointerdown', (e) => {
  const target = e.target.closest('[data-act^="item "],[data-act^="skill "]')
  if (!target || e.button !== 0) return
  clearTimeout(pressTimer)
  pressTimer = setTimeout(() => {
    if (target.isConnected && pageOf(target) === 'Skills') return act(target.dataset.act)
    if (target.isConnected && pageOf(target) === 'Inventory') {
      sound('tap')
      itemMenu(...target.dataset.act.split(' ').slice(1))
    }
  }, 440)
})
for (const name of ['pointerup', 'pointercancel', 'scroll', 'pointerleave'])
  for (const root of [panel, dockBody]) root.addEventListener(name, () => clearTimeout(pressTimer))
const journalAt = { key: '', y: 0 }
