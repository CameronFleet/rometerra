import { items, upgrades, level, pay, rank } from './game.js'
import { xpFor, MAX_LEVEL } from '../player/xp.js' // M1: new curve, cap 60
import { equipment } from '../player/kit.js'
import { contents, stackable, glyph, title } from '../player/satchel.js'
import { icon } from '../ui/icons.js'
export const catalog = ['coin', ...Object.keys(items), ...Object.keys(equipment), ...Object.keys(upgrades)]
function mark(s) {
  s.test = true
  s.testSince ??= Date.now()
}
export function give(s, id, n) {
  if (!catalog.includes(id) || !Number.isInteger(n) || n < 1 || n > 9999) return 'Choose 1–9999'
  if (upgrades[id] && (n > 1 || s.gear.includes(id))) return 'Only one upgrade allowed'
  const bag = contents(s)
  if (bag.length + (stackable(id) ? Number(!bag.includes(id)) : n) > 30)
    return 'Inventory full · Make space first'
  if (id === 'coin') pay(s, n)
  else if (equipment[id]) s.kit.owned.push(...Array(n).fill(id))
  else if (upgrades[id]) s.gear.push(id)
  else s.bag[id] = (s.bag[id] || 0) + n
  mark(s)
  return ''
}
export function setLevel(s, k, v) {
  if (!Object.hasOwn(s.xp, k) || !Number.isFinite(v)) return
  const n = Math.min(MAX_LEVEL, Math.max(1, Math.round(v)))
  s.xp[k] = xpFor(n)
  mark(s)
  return n
}
export const badge = (s) => (s.test ? '<strong class="testBadge">TEST SAVE</strong>' : '')
export function laboratory(s, { display, btn, save, hud, refresh, menu }) {
  function browser() {
    display(
      'browser',
      'Give items',
      '<input type="search" id="filter" placeholder="Search items or category" aria-label="Search items"><div class="catalog">' +
        catalog
          .map(
            (k) =>
              '<button data-act="selectItem ' +
              k +
              '">' +
              glyph(k) +
              '<span>' +
              title(k) +
              '</span><small>' +
              (equipment[k]?.slot ||
                (upgrades[k] ? 'upgrade' : k === 'coin' ? 'money' : stackable(k) ? 'stack' : 'cargo')) +
              '</small></button>',
          )
          .join('') +
        '</div>',
    )
    document.querySelector('#filter').oninput = (e) =>
      document
        .querySelectorAll('.catalog button')
        .forEach((b) => (b.hidden = !b.textContent.toLowerCase().includes(e.target.value.toLowerCase())))
  }
  function levels() {
    display(
      'levels',
      'Skill levels',
      '<p id="sum"></p>' +
        Object.keys(s.xp)
          .map(
            (k) =>
              '<div class="editor">' +
              icon(k) +
              '<b>' +
              k +
              '</b><button data-act="adjust ' +
              k +
              ' -1">−</button><input aria-label="' +
              k +
              '" id="lv' +
              k +
              '" type="number" min="1" max="' + MAX_LEVEL + '" value="' +
              level(s.xp[k]) +
              '"><button data-act="adjust ' +
              k +
              ' 1">+</button></div>',
          )
          .join('') +
        btn('Settings', 'settingsBack'),
    )
    sum()
    for (const k in s.xp) document.querySelector('#lv' + k).onchange = (e) => update(k, +e.target.value)
  }
  function sum() {
    document.querySelector('#sum').innerHTML =
      badge(s) + ' Total ' + Object.values(s.xp).reduce((a, x) => a + level(x), 0) + ' · Civic ' + rank(s)
  }
  function update(k, v) {
    document.querySelector('#lv' + k).value = setLevel(s, k, v)
    refresh()
    save()
    hud()
    sum()
  }
  return (a, k, x) => {
    switch (a) {
      case 'settingsBack':
        menu('Settings')
        break
      case 'browser':
        browser()
        break
      case 'levels':
        levels()
        break
      case 'adjust':
        update(k, level(s.xp[k]) + +x)
        break
      case 'selectItem':
        display(
          'give',
          title(k),
          '<div class="giveIcon">' +
            glyph(k) +
            '</div><p>' +
            (stackable(k) ? 'Stacks in one slot' : 'One slot per item') +
            '</p><div class="actions">' +
            [1, 5, 10].map((n) => btn(n, 'amount ' + n)).join('') +
            '<input id="amount" type="number" min="1" max="9999" value="1" aria-label="Custom quantity"></div><p id="giveError"></p><div class="actions">' +
            btn('Give', 'give ' + k, true) +
            btn('Back', 'browser') +
            '</div>',
        )
        break
      case 'amount':
        document.querySelector('#amount').value = k
        break
      case 'give': {
        const error = give(s, k, +document.querySelector('#amount').value)
        if (error) document.querySelector('#giveError').textContent = error
        else {
          refresh()
          save()
          hud()
          menu('Inventory')
        }
        break
      }
      default:
        return false
    }
    return true
  }
}
