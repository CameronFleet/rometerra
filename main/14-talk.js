const remarks = {
  flavia: 'A clerk is just a person who knows where the spare key is.',
  rufus: 'Every road out of Rome is suddenly very popular.',
  nia: 'Sixteen crossings yesterday. Not one passenger coming back.',
  gaius: 'A dropped pot sings one clear note. That’s how I know when the apprentices are awake.',
  livia: 'When the Senate sits late we sell out of honey cakes. Make of that what you will.',
}
function talk(n) {
  if (stories?.meets?.(n.id)) return stories.advance() // (the story he is on has something to say to them)
  if (s.intro === 2 && n.id === 'flavia') {
    display('flavia', 'Flavia', '')
    view.frameTalk(n, p)
    // M1 hook: the round of twelve letters (text-slice.js prologue)
    return speak(panel, flaviaLesson.lines, 'Flavia', 'First Day in Rome', btn(flaviaLesson.button, 'train', true), '', 1, flaviaLesson.who)
  }
  person = n
  if (m1.talk(n) || ink.talk(n) || ink2.talk(n)) return // M1 hook: a quest step here runs first; then the opening's people (M2: Aquila's copy work)
  if (n.id === 'flavia') s.tips |= 2
  if (!view.place) view.frameTalk(n, p) // the street two-shot: whoever he talks to is in the picture
  const name = n.name,
    id = n.id
  function chat(key, title, choices) {
    display(id, name, '')
    speak(
      panel,
      scene(s, key, id),
      key === 'watch' ? mission(s).c[1] : name,
      title,
      choices,
      key === 'watch' ? 'crew' : id === 'nia' ? 'water' : '',
      key === 'watch' && mission(s).leg ? 2 : 1,
    )
  }
  const i = tales.findIndex(
    (q, i) =>
      taleStep(s, i)?.[0] === id &&
      (s.focus === 'story' + i ||
        (!s.focus && !s.errand && !s.tales?.[i] && n.type === 'voice' && !available(s, id))),
  )
  if (i >= 0) {
    const final = s.tales?.[i] === tales[i][1].length - 1
    return chat(
      'story' + i,
      tales[i][0],
      btn(final ? 'Collect · 6 d' : 'I’ll go', 'tale ' + i, true) + btn('Later', 'close'),
    )
  }
  if (!s.focus && s.errand && destination(s).id === id) {
    const j = jobs[s.errand]
    return chat('deliver', j[0], btn('Deliver · ' + j[4] + ' d', 'deliver', true) + btn('Later', 'close'))
  }
  if (s.track === 'watch' && mission(s)?.site === id && !s.focus && !s.errand)
    return chat('watch', mission(s).name, feud.card(mission(s), true))
  let html = '<small>' + n.job + '</small>'
  if (n.type === 'voice') {
    if (!s.heard.includes(id)) {
      s.heard.push(id)
      s.xp.Oratory += 4
      save()
      hud()
    }
    if (available(s, id)) {
      const [name, to, desc, skill, pay] = jobs[id]
      return chat(
        id,
        name,
        btn('Accept · ' + pay + ' d · 6 ' + skill + ' XP', 'accept ' + id, true) + btn('Later', 'close'),
      )
    }
    if (id === 'soldier') return legion.offer() // Round 13 legion hook: Decimus starts the drill
    notify(name + ' · ' + n.job + ' — “' + residents[id][4] + '”', 6500)
    return
  } else if (n.type === 'gather') {
    const need = NODES[n.job]?.[0] || 1 // M2 hook: madder, myrtle and ash need Harvest 10, 15, 20
    html = level(s.xp.Harvest) < need ? '<p>Needs Harvest ' + need + '.</p>' + btn('Harvest ' + need, 'gather', true, false) : btn('Gather ' + items[n.job][0], 'gather')
  } else if (n.type === 'land') {
    html = '<p>' + n.job + '</p>' + actions(btn('Return to the street', 'close'))
  } else if (n.type === 'trade') {
    html += '<h2>Market · ' + coins(money(s)) + '</h2><small>Upgrades take effect immediately.</small>'
    for (const [k, [label, cost, desc]] of Object.entries(upgrades)) {
      html += row(
        k,
        label,
        desc,
        s.gear.includes(k) ? '✓' : btn(cost + ' d', 'trade ' + k, true, s.gold >= cost),
        k,
      )
    }
    html += '<h2>Provisions</h2>'
    for (const [id, n] of Object.entries(provisions)) {
      const cost = n * retail(s, id)
      html += row(
        id,
        title(id) + (n > 1 ? ' × ' + n : ''),
        (s.bag[id] || 0) + ' carried · ' + (healing[id] ? '+' + healing[id] + ' HP' : provisionUse[id] || 'Supplies'), // M2-W10 hook: each its own use
        btn(coins(cost), 'provision ' + id, true, money(s) >= cost),
        id,
      )
    }
    html += importsHtml(s, { row, btn }) + outfitterHtml(s, { row, btn }) // M2 hook: imports and tier gates
    html +=
      '<h2>Sell goods</h2>' +
      (Object.keys(s.bag).length
        ? Object.entries(s.bag)
            .map(([k, count]) =>
              row(k, items[k][0] + ' × ' + count, '', btn('Sell · ' + coins(price(s, k)), 'trade ' + k), k),
            )
            .join('')
        : '<small>Come back with produce or wares to sell.</small>')
  } else if (n.type === 'craft') {
    html += workshopHtml(s, n.job, { row, btn, actions, needs }) // M2 hook: the ladder, locked rows greyed
  } else {
    const all = options(s, id)
    const opts = [all.find(([k]) => k === s.track) || all[0]].filter(Boolean)
    if (s.choice) {
      const epilogue = {
        flavia:
          s.choice === 'rufus'
            ? 'Someone got our grain back. Pity about the ledger.'
            : 'The senator’s taken to the back streets. People keep asking him about dolphins.',
        livia: 'The price of flour fell again. Look, I can afford to burn a loaf!',
        gaius: 'Someone asked me to cut a seal in the shape of a dolphin. I suggested a nice, honest turnip.',
        nia: 'Hear that? Ropes creaking. Grain boats, right here at my pier.',
        rufus:
          s.choice === 'rufus'
            ? 'The millers are paid and the senator owes us a favour. A good day’s work.'
            : 'You’ve made an enemy of a senator. I suppose there are plenty to spare.',
      }
      if (epilogue[id]) html += '<p>“' + epilogue[id] + '”</p>'
    }
    if (!opts.length)
      html += (s.choice ? '' : '<p>“' + remarks[id] + '”</p>') + actions(btn('Farewell', 'close'))
    for (const [key, t] of opts) {
      const req = nextSupply(s, t[5] || {})
      if (req) {
        const ask = [
          '',
          '',
          'Cut wheat in the gardens and draw water in the Forum. My oven is yours.',
          'A loaf first, please. I haven’t eaten since dawn.',
          'Bring clay from the Tiber bank to my kiln. I can press the dolphin into a fresh tablet.',
          'Fetch an oil lamp so I can read the ledger.',
        ]
        html +=
          '<h2>' +
          t[1] +
          '</h2><p>' +
          (key === 'main' ? ask[s.step] : t[2]) +
          '</p>' +
          actions(needs(t[5])) +
          actions(
            btn(
              (req[2] || (sites[req[0]].type === 'craft' ? 'Make' : 'Gather')) + ' ' + items[req[1]][0],
              'visit ' + key,
              true,
            ),
          )
        continue
      }
      html +=
        '<h2>' +
        t[1] +
        '</h2><p>' +
        t[3] +
        '</p>' +
        (t[6] ? '<small>Reward · ' + t[6] + ' denarii</small>' : '') +
        actions(needs(t[5] || {})) +
        actions(
          btn(t[4], 'finish ' + key, true, has(s, t[5] || {})) +
            (s.track === key && isTracked(s) && (key !== 'orders' || chosen(s)) ? '' : btn('Track', 'track ' + key)),
        )
      if (s.step === 6 && key === 'main')
        html +=
          '<p><small>This decides the fate of the ledger.</small></p>' +
          (id === 'flavia'
            ? btn('Visit Rufus to bargain', 'go rufus')
            : btn('Take it to Flavia', 'go flavia'))
    }
  }
  const m = mission(s)
  if (m?.site === id) {
    const story = feud.card(m, true) + '<hr>'
    if (s.track === 'watch') html = story
  }
  const q = options(s, id).find(([k]) => s.track === k) || options(s, id)[0]
  if (q && html.includes('finish ' + q[0])) return chat(q[0], q[1][1], html)
  display(id, name, html, n.type === 'talk' ? 'dialogue' : '')
}
function stop() {
  patrol.clear()
  planned = null
  document.body.classList.remove('moving')
  repeat = null
  $('#repeat').hidden = true
  cancelPath(path)
  pending = work = null
  $('#progress').style.display = 'none'
}
// The bigger city's map opens on a walk without ending it: he waits while he looks, and walks on when it shuts.
const walksOn = (name) => name === 'Map' && grand() && path.length > 0 && !work && !patrol.target
// A button never walks him away: what it would have walked to is marked instead, and he goes there himself. A tap on the street, a few steps to
// somebody beside him, a fight and the games' own steps are walks as ever.
let pressed = false
function marks(dest) {
  if (!dest || globalThis.__go || !(pressed || dest.mark) || dest.sand || dest.across || page === 'inspect' || inFight() || patrol.target) return false
  const at = Number.isFinite(dest.x) ? dest : null
  if (!at || (!leg(p, at) && distance(p, at) <= SPOT + 3)) return false
  close()
  const goal = currentGoal(), to = pickedPlace({ x: at.x, z: at.z, name: at.name || sites[at.id]?.name || (at.item && items[at.item]?.[0]) }, goal, 'Marked place')
  mapWalk.pick(to)
  pill.step()
  hud()
  return true
}
