import { sites, walkable, route, distance, shopAt } from './world.js'
import { equipment } from './kit.js'
import { level, items } from './game.js'
import { chapters } from './chronicle.js'

// Routes are available on foot from the outset. Each completed chapter earns
// a concession to run a local post, with a permanent shortcut to that ward.
export const posts = [
  ['Forum', 'flavia', 'Harvest', 1, 'bread', 3],
  ['Subura', 'gaius', 'Pottery', 2, 'gloves'],
  ['Campus Martius', 'flax', 'Weaving', 2, 'vest'],
  ['Tiber ferry', 'nia', 'Cooking', 2, 'stew', 4],
  ['Aventine', 'herbs', 'Medicine', 2, 'indigo'],
  ['Sacred Way', 'sacra', 'Oratory', 2, 'hide'],
  ['Palatine', 'palatine', 'Pottery', 3, 'lamp', 5],
  ['Theatre', 'theatre', 'Weaving', 3, 'prize'],
  ['Capitol', 'capitol', 'Scribing', 3, 'bronze'],
  ['South gardens', 'livia', 'Cooking', 3, 'feast', 5],
  ['North road', 'rufus', 'Medicine', 3, 'kit', 6],
  ['Curia', 'curia', 'Streetwise', 5, 'vase', 7],
]
export const fee = (i) => 45 + 20 * i
const reward = (i) => equipment[posts[i][4]]?.name || posts[i][5] + ' × ' + items[posts[i][4]][0]
export function charter(s, i) {
  if (
    !Number.isInteger(i) ||
    !posts[i] ||
    s.posts.includes(i) ||
    s.watch.index < (i + 1) * 8 ||
    s.gold < fee(i)
  )
    return false
  const [name, , skill, lv, k, n] = posts[i]
  if (level(s.xp[skill]) < lv) return false
  s.posts.push(i)
  s.gold -= fee(i)
  if (n) s.bag[k] = (s.bag[k] || 0) + n
  else if (!s.kit.owned.includes(k)) s.kit.owned.push(k)
  else s.gold += 35
  return name + ' post opened · ' + reward(i)
}
export function ledger(s, btn) {
  const complete = Math.floor(s.watch.index / 8)
  return (
    '<h2>Courier posts · ' +
    s.posts.length +
    ' / 12</h2><p>Finish eight dispatches in each chapter to earn a charter. Fund a post to unlock express travel and collect its goods. Duplicate kit returns 35 denarii.</p>' +
    posts
      .map(([name, , skill, lv], i) => {
        const done = s.posts.includes(i),
          ready = i < complete,
          have = level(s.xp[skill])
        return (
          '<div class="row"><div><b>' +
          (i + 1) +
          ' · ' +
          name +
          '</b><small>' +
          chapters[i][0] +
          ' · ' +
          Math.max(0, Math.min(8, s.watch.index - i * 8)) +
          '/8</small>' +
          (done ? '' : '<small>' + skill + ' ' + have + '/' + lv + ' · ' + reward(i) + '</small>') +
          '</div>' +
          (done
            ? btn('Ride', 'ride ' + i, true)
            : btn(fee(i) + ' d', 'charter ' + i, ready, ready && have >= lv && s.gold >= fee(i))) +
          '</div>'
        )
      })
      .join('') +
    '<hr>'
  )
}
export const episodes = [
  [
    'Spilled grain',
    'The axle has split. A porter is trying to save the wheat before the dogs get it.',
    'Fill sacks',
    'Harvest',
    'grain',
    'Carry a sack home',
    'Give it to the baker',
  ],
  [
    'Public auction',
    'The potter is selling the last tray from her kiln. Three bidders crowd the table.',
    'Count lots',
    'Pottery',
    'lamp',
    'Buy a lamp · 2 denarii',
    'Take a clerk’s fee',
  ],
  [
    'A lost message',
    'The herald has torn his list of families. Match the names before he reads them aloud.',
    'Match names',
    'Scribing',
    'tablet',
    'Keep a blank tablet',
    'Read for the herald',
  ],
  [
    'A cut purse',
    'The watch caught the thief. Two traders claim the coins. Check the marks pressed into the leather.',
    'Check marks',
    'Streetwise',
    'band',
    'Accept a linen band',
    'Return the whole purse',
  ],
  [
    'Oven fire',
    'The baker is calling for a bucket line. Sparks are reaching the awning.',
    'Pass water',
    'Cooking',
    'stew',
    'Accept hot stew',
    'Feed the neighbours',
  ],
  [
    'A street funeral',
    'The mourners need a clear path. Help the family through the market.',
    'Clear a path',
    'Oratory',
    'herbs',
    'Take a sprig of mint',
    'Stand with the family',
  ],
]
export function resolve(s, i, choice) {
  const e = episodes[i]
  if (!e || ![0, 1].includes(choice)) return false
  const [, , , skill, key] = e
  if (!choice && i === 1) {
    if (s.gold < 2) return false
    s.gold -= 2
  }
  const xp = choice ? 24 : 12
  s.xp[skill] += xp
  s.helped++
  if (!choice) s.bag[key] = (s.bag[key] || 0) + 1
  else if (i === 1) s.gold += 5
  else s.xp.Oratory += 10
  if (s.helped % 3 === 0) s.gold += 15
  return (
    '+' +
    xp +
    ' ' +
    skill +
    ' XP · ' +
    (choice ? (i === 1 ? '+5 denarii' : '+10 Oratory XP') : items[key][0]) +
    (s.helped % 3 === 0 ? ' · +15 denarii' : '')
  )
}
export function streetEvents(s, p, view, { btn, display, travel, change, close, notify, sound }) {
  const chip = document.createElement('button')
  chip.id = 'encounter'
  chip.hidden = true
  document.body.append(chip)
  let clock = 18 + Math.random() * 11,
    remaining = 0,
    current = null,
    index = -1,
    step = 0,
    joining = false
  function clear(arriving = false) {
    current = null
    step = 0
    joining = false
    chip.hidden = true
    clock = arriving ? 8 + Math.random() * 9 : 30 + Math.random() * 47
    view.stage(null)
  }
  // The witness describes three lots in order. Read their marks and identify
  // them on shuffled counters before deciding who receives the proceeds.
  const marks = [
    ['Tie the sacks in order', 'Barley', 'Wheat', 'Spelt'],
    ['Record the bids in order', 'II', 'IV', 'VI'],
    ['Restore the list in order', 'Nysa', 'Livia', 'Gaius'],
    ['Match the owner’s seals', 'Dolphin', 'Olive', 'Eagle'],
    ['Form the bucket line', 'Well', 'Steps', 'Oven'],
    ['Guide the mourners', 'Gate', 'Shrine', 'Road'],
  ]
  let order,
    board,
    wrong = false
  function shuffle(words) {
    const pool = words.slice()
    return words.map(() => pool.splice(Math.floor(Math.random() * pool.length), 1)[0])
  }
  function join() {
    if (!current) return
    const e = episodes[index],
      prompt = marks[index][0]
    const task =
      '<small>' +
      prompt +
      '</small><p class="sequence">' +
      order.map((v, i) => (i < step ? '<s>' + v + '</s>' : i === step ? '<b>' + v + '</b>' : v)).join(' → ') +
      '</p>'
    display(
      'happening',
      e[0],
      '<p>' +
        e[1] +
        '</p>' +
        (step < 3 ? task + (wrong ? '<small>Try again from the first mark.</small>' : '') : '') +
        '<div class="actions">' +
        (step < 3
          ? board.map((v, i) => btn(v, 'help ' + i, false, !order.slice(0, step).includes(v))).join('')
          : btn(e[5], 'decide 0', true, index !== 1 || s.gold >= 2) + btn(e[6], 'decide 1')) +
        btn('Leave', 'depart') +
        '</div>',
    )
  }
  chip.onclick = () => {
    if (!current) return
    joining = true
    travel({
      ...current.approach,
      arrival() {
        joining = false
        join()
      },
    })
  }
  function update(dt, available, moving) {
    if (!available) {
      chip.hidden = true
      return
    }
    if (joining && moving) {
      chip.hidden = true
      return
    }
    joining = false
    if (!current) {
      clock -= dt
      if (clock > 0 || moving) return
      clock = 2
      for (let j = 0; j < 24; j++) {
        const angle = view.yaw + (Math.random() - 0.5) * 1.14
        const q = { x: Math.round(p.x - 7 * Math.sin(angle)), z: Math.round(p.z - 7 * Math.cos(angle)) }
        if (
          !walkable(q.x, q.z) ||
          shopAt(q) ||
          !walkable(q.x + 1, q.z) ||
          !walkable(q.x - 1, q.z) ||
          (Math.abs(q.x - 85) < 15 && q.z >= 9 && q.z <= 43)
        )
          continue
        const path = route(p, q)
        if (!path || path.length > 13) continue
        const approach = path.at(-3)
        if (!approach || distance(approach, q) < 1.8 || shopAt(approach)) continue
        current = { ...q, approach }
        break
      }
      if (!current) return
      index =
        (index + 1 + Math.floor(Math.random() * (episodes.length - (index >= 0 ? 1 : 0)))) % episodes.length
      const words = marks[index].slice(1)
      order = [4, 5].includes(index) ? words : shuffle(words)
      board = shuffle(words)
      if (board[0] === order[0]) board.push(board.shift())
      wrong = false
      view.stage(current, index)
      remaining = 34
      sound([293, 392])
    }
    remaining -= dt
    if (remaining <= 0 || distance(p, current) > 29) return clear()
    const [x, y, z] = view.screen(current, 3.35)
    if (z < 0 || z > 1 || y < 136 || y > innerHeight - 170 || x < 0 || x > innerWidth) {
      chip.hidden = true
      return
    }
    chip.textContent = episodes[index][0] + ' · Join'
    chip.hidden = false
    // The prompt is anchored at bottom centre. Reserve the courier's
    // projected silhouette including the helmet crest, even at pinch zoom.
    const left = Math.min(innerWidth - 97, Math.max(97, x))
    const [hx, top] = view.screen(p, 2.95)
    const [, feet] = view.screen(p, 0)
    const radius = Math.max(28, Math.abs(feet - top) * 0.36)
    let bottom = y
    if (Math.abs(left - hx) < 97 + radius && y > top - 9 && y - 46 < feet + 9) {
      bottom = top - 10
      if (bottom < 154) bottom = feet + 58
      if (bottom > innerHeight - 158) chip.hidden = true
    }
    chip.style.left = left + 'px'
    chip.style.top = bottom + 'px'
  }
  function handle(a, k) {
    if (!current) return false
    if (a === 'help') {
      wrong = board[Number(k)] !== order[step]
      step = wrong ? 0 : step + 1
      sound([wrong ? 135 : 330 + step * 90])
      join()
    } else if (a === 'decide' && step === 3) {
      if (change(() => resolve(s, index, +k))) {
        clear()
        close()
      }
    } else if (a === 'depart') {
      clear()
      close()
    } else return false
    return true
  }
  return { update, handle, clear }
}
