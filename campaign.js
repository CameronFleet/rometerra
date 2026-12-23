import { sources } from './facts.js'
import { mission, history, chapters, count } from './chronicle.js'
import { payment, won, turn, start, retreat, settle, connected, directions } from './streets.js'
import { nextSupply, items, has, level, list } from './game.js'
import { isTracked } from './quest-pill.js'
import { sites } from './world.js'
import { icon } from './icons.js'

const bulletins = [
  'The meeting has broken up. Milo’s men killed Clodius three years ago. Milo is in exile. Now veterans of Clodius’s gang and Milo’s gang are seizing papers from departing households. Carry the warnings past both crews.',
  'At the Rostra a man shouts that Caesar is already at the gates. The rider knows better. Find him and the copies of his report.',
  'The consuls have gone south with Pompey. Many senators follow. A clerk needs you to retrieve the names left on the benches.',
  'The lock on the treasury bears a seal. Piece together the impression before a rumour empties the street.',
  'A cart has lost a wheel on the Sacred Way. Two rival gangs are collecting tolls to pass it. Get the families through.',
  'Rufus has room for one more passenger. The people still waiting have nowhere to sleep.',
  'A porter has smashed a wax tablet underfoot. Restore the directions to the meeting place.',
  'You reach the last cart, on the Aventine. The consuls are long gone. Only one place remains.',
]
const detail = [
  'The red crew claims Clodius would have shared the spoils. The indigo crew still shouts Milo’s name. Get the seals out before either side can keep them.',
  'Neighbours are sheltering inside. Reach the marked doors and show them a way out of the feud.',
  'Both crews have blocked the street. They will turn on one another if they meet. Break up the fight.',
  'Spilled water has turned the lane to mud. The broken paving will cost you two health. Bring the parcels home.',
  'The message is split between several runners. Each carries directions to the next. Follow the numbers in order.',
  'Pickpockets are working both edges of the crowd. Return the missing purses to their owners.',
]
const keyline = (m) =>
  '<small class="rubric">THE FEUD &nbsp; ' +
  (m.chapter + 1) +
  ' / 12 &nbsp; · &nbsp; STOP ' +
  (m.leg + 1) +
  ' / 8</small>'
const report = (m) =>
  m.chapter === 0
    ? bulletins[m.leg]
    : m.puzzle
      ? 'Someone has cut the message into pieces. Turn the fragments until the lines meet.'
      : detail[m.mode]
const historyText = () => history.map(([h, t]) => '<h2>' + h + '</h2><p>' + t + '</p>').join('') + sources()
const countText = (s) => s.watch.turns + ' moves · ' + s.watch.trust + ' neighbourhood allies'
function nextLabel(s, m) {
  const req = nextSupply(s, m.need)
  if (req)
    return (
      (req[2] ? req[2] + ' · ' : sites[req[0]].type === 'gather' ? 'Gather ' : 'Make ') + items[req[1]][0]
    )
  if (s.watch.board) return 'Resume · ' + m.name
  return m.name + ' · ' + sites[m.site].name
}
function roads(b, p) {
  const tile = b.tiles[p]
  let d = ''
  for (const [mask, path] of [
    [1, 'V0'],
    [2, 'H40'],
    [4, 'V40'],
    [8, 'H0'],
  ])
    if (tile & mask) d += 'M20 20' + path
  return (
    '<svg viewBox="0 0 40 40"><path d="' +
    d +
    '" fill="none" stroke="currentColor" stroke-width="5"/><circle cx="20" cy="20" r="' +
    (p === 20 ? 10 : 4) +
    '" fill="currentColor"/>' +
    (p === 20 ? '<circle cx="20" cy="20" r="5" fill="#92251d"/>' : '') +
    '</svg>'
  )
}
function board(s, m, b) {
  const lit = b.tiles ? connected(b) : null
  const faces = ['<span class="chip red">C</span>', '<span class="chip blue">M</span>']
  const cells = Array.from({ length: 42 }, (_, p) => {
    let body = '',
      style = '',
      label = ''
    const near = directions(b.at).includes(p),
      e = b.enemies?.find((a) => a.p === p),
      i = b.goals?.indexOf(p)
    if (lit) {
      body = roads(b, p)
      style = lit.has(p) ? 'lit' : 'wax'
      label = 'Rotate ' + (p + 1)
    } else if (p === b.at) {
      body = icon('portrait')
      style = 'player'
      label = 'Lucius'
    } else if (e) {
      body = faces[e.side] + '<sup>' + e.hp + '</sup>'
      style = 'enemy'
      label = (e.side ? 'Milonian' : 'Clodian') + ' ' + e.hp + ' HP'
    } else if (b.walls.includes(p)) {
      style = 'wall'
      label = 'Wall'
    } else if (p === b.exit) {
      body = '➜'
      style = 'gate'
      label = 'Gate'
    } else if (i >= 0) {
      body =
        m.mode === 4
          ? '<b>' + (i + 1) + '</b>'
          : icon(['medal', 'bag', '', 'bread', 'scroll', 'coin'][m.mode])
      style = 'goal'
      label = 'Collect'
    } else if (b.traps.includes(p)) {
      body = '!'
      style = 'hazard'
      label = 'Hazard'
    }
    const can = lit || (near && style !== 'wall')
    return (
      '<button data-act="turn ' +
      p +
      '" aria-label="' +
      (label || 'Move') +
      '" class="' +
      style +
      (can && !lit ? ' near' : '') +
      '" ' +
      (can ? '' : 'disabled') +
      '>' +
      body +
      '</button>'
    )
  }).join('')
  return '<div class="grid ' + (lit ? 'puzzle' : '') + '">' + cells + '</div>'
}
export function campaign(s, { btn, actions, display, close, travel, save, hud, sound, change, stop, needs }) {
  function card(m, here = false) {
    const b = s.watch.board,
      req = nextSupply(s, m.need)
    const caption = here && !req ? (m.puzzle ? 'Restore seal' : 'Tactics') : nextLabel(s, m)
    return (
      (here
        ? '<p>' +
          (m.index === 0
            ? '“Caesar crossed the Rubicon. Pompey is leaving Rome. The old gangs of Clodius and Milo are seizing our dispatches. Get these through.”'
            : report(m)) +
          '</p>'
        : keyline(m) +
          '<h2>' +
          m.c[0] +
          '</h2><p>' +
          (!m.leg ? m.c[1] + ' · “' + m.c[2] + '”' : m.name + ' · ' + sites[m.site].name) +
          '</p>' +
          '') +
      (Object.keys(m.need).length ? '<small>Supplies for this stop</small>' + actions(needs(m.need)) : '') +
      actions(
        (here && !b && !req && !m.puzzle ? btn('Fight', 'challenge', true) : '') +
          btn(
            b ? 'Resume encounter' : caption,
            b ? 'resume' : here && !req ? 'enter' : 'guide',
            !!b || !here || !!req || m.puzzle,
          ) +
          btn('History', 'history'),
      ) +
      (here && !m.leg
        ? '<details><summary>Full dispatch</summary><p>' + m.c[2] + '</p><p>' + report(m) + '</p></details>'
        : '')
    )
  }
  function journal() {
    const m = mission(s)
    let out = m
      ? card(m) + (s.track !== 'watch' || s.focus || s.errand || !isTracked(s) ? btn('Track dispatches', 'track watch') : btn('Untrack', 'untrack'))
      : '<h2>✓ The Feud</h2><p>' + countText(s) + '</p>' + actions(btn('History', 'history'))
    if (s.watch.decisions.length)
      out +=
        '<details><summary>Decisions · ' +
        s.watch.decisions.length +
        '</summary>' +
        s.watch.decisions.map((v, i) => '<h2>' + chapters[i][0] + '</h2>' + chapters[i][8 + v]).join('') +
        '</details>'
    return out + '<hr>'
  }
  function encounter() {
    const b = s.watch.board,
      m = mission(s)
    if (!b || !m) return
    if (b.hp === 0) {
      display(
        'loss',
        'Driven back',
        '<p>The crews take up to ten denarii. Your supplies and your experience are safe.</p>' +
          btn('Regroup', 'retire', true),
      )
      return
    }
    if (won(b)) {
      let out = keyline(m) + '<p>' + m.name + ' · ' + sites[m.site].name + ' secured.</p>'
      out += '<small>Payment · ' + payment(s) + ' denarii</small>'
      if (!has(s, m.need)) out += actions(needs(m.need)) + '<p>Replace these supplies to finish.</p>'
      else if (m.leg === 7)
        out +=
          '<p>' +
          m.c[5] +
          '</p>' +
          actions(btn(m.c[6] + ' · Ally & tonic', 'settle 0', true) + btn(m.c[7] + ' · +45 d', 'settle 1')) +
          '<small>Allies add starting health, up to six extra points.</small>'
      else out += actions(btn('Collect reward', 'settle 0', true))
      display('result', m.leg === 7 ? 'Your decision' : 'Street secured', out, 'dialogue')
      return
    }
    if (b.foes) return close()
    const heal = ['kit', 'salve', 'tonic', 'feast', 'stew', 'bread'].find((k) => s.bag[k] > (m.need[k] || 0))
    const stats = b.tiles
      ? '<span>Seal ' + connected(b).size + '/42</span><span>Hints ' + b.hints + '</span>'
      : '<span>♥ ' +
        b.hp +
        '/' +
        b.max +
        '</span><span>Focus ' +
        b.focus +
        '/4</span><span>' +
        s.gold +
        ' d</span>'
    const controls = b.tiles
      ? btn('Align piece', 'turn hint') + btn('Undo', 'turn undo', false, !!b.last)
      : btn('Brace', 'turn brace') +
        btn('Rally', 'turn rally', true, b.focus >= 3) +
        btn(heal ? 'Heal' : 'No food', 'turn heal', false, heal && b.hp < b.max) +
        btn('Pay 12', 'turn pay', false, b.enemies.length && s.gold >= 12)
    const html =
      '<div class="stats">' +
      stats +
      '</div><div class="order">' +
      m.objective +
      '</div>' +
      board(s, m, b) +
      '<div class="recap">' +
      b.log +
      '</div><div class="commands">' +
      controls +
      '</div><div class="foot">' +
      btn(b.tiles ? 'Seal rules' : 'Fight rules', 'rules') +
      btn('Withdraw', 'withdraw') +
      '</div>'
    display('fight', m.name, html, 'fight')
  }
  function guide() {
    stop()
    s.track = 'watch'
    save()
    hud()
    const m = mission(s),
      req = nextSupply(s, m.need)
    if (s.watch.board && (!won(s.watch.board) || !req)) return encounter()
    const target = sites[req?.[0] || m.site]
    if (req && target.type === 'craft') travel(target, req[1])
    else travel(target)
  }
  function handle(a, k) {
    const m = mission(s),
      w = s.watch,
      b = w.board
    if (a === 'history') {
      display('history', 'What really happened', historyText() + btn('Close', 'close'))
      return true
    }
    if (!m) return false
    switch (a) {
      case 'guide':
        guide()
        break
      case 'enter':
        s.track = 'watch'
        if (start(s)) {
          save()
          hud()
          sound([246, 330, 294])
          encounter()
        }
        break
      case 'resume':
        encounter()
        break
      case 'turn':
        if (turn(s, k)) {
          save()
          hud()
          sound(b.tiles ? [430] : [b.log.includes('HP') ? 116 : 233], 0.08)
          encounter()
        }
        break
      case 'withdraw':
        display(
          'withdraw',
          'Leave this street?',
          '<p>The encounter resets. You keep experience and unspent supplies.</p>' +
            actions(btn('Stay', 'resume', true) + btn('Leave', 'retire')),
        )
        break
      case 'retire':
        change(() => retreat(s))
        close()
        break
      case 'settle':
        if (change(() => settle(s, Number(k)))) {
          close()
          const next = mission(s)
          if (m.leg === 7) {
            display(
              'chapter',
              next ? 'Chapter complete' : 'Rome remembers',
              '<p>' +
                m.c[8 + Number(k)] +
                '</p><small>' +
                countText(s) +
                '</small>' +
                (!next
                  ? '<p>' +
                    (w.trust >= 6
                      ? 'The neighbourhoods choose Lucius as their spokesman.'
                      : 'The guilds make Lucius their broker.') +
                    ' No decree ends an old feud. But for the first time in years the two crews leave by the same door.</p>'
                  : '<h2>Next · ' + next.c[0] + '</h2>') +
                actions(
                  (next ? btn('Continue', 'guide', true) : '') +
                    btn('Back to Rome', 'close') +
                    btn('New courier post', 'posts'),
                ) +
                (m.chapter < 2
                  ? '<h2>What really happened</h2><p>' + history[m.chapter + 1][1] + '</p>'
                  : ''),
            )
          }
        }
        break
      case 'rules':
        display(
          'rules',
          b.tiles ? 'The wax seal' : 'Street rules',
          (b.tiles
            ? '<p>Tap to turn a fragment clockwise. Gold lines connect to the central seal. Join every fragment with no loose ends. Begin at the corners.</p><p>Align piece restores one wrong fragment. Your first ' +
              level(s.xp.Scribing) +
              ' hints are free. Further hints cost one denarius from the reward, down to four.</p>'
            : '<p>Tap a glowing neighbour to move or hit a rival. Red C means Clodian. Blue M means Milonian. Their numbers show health. They chase you, and fight one another when they meet. Avoid red hazards.</p><p>Brace counters adjacent rivals and builds focus. Rally costs three focus and hits everyone within two steps. Pay dismisses the closest rival. Heal uses spare medicine or food, keeping mission supplies aside.</p><p>Complete the objective, then step on the green arrow. Losing costs up to ten denarii. Close to pause or withdraw to restart.</p>') +
            btn('Resume', 'resume', true),
        )
        break
      default:
        return false
    }
    return true
  }
  return { handle, journal, card, nextLabel }
}
