import { splat } from '../arena/impact.js'
import { interval, gangs, challenge, tick, healItem, eat, fighter, approach } from '../arena/brawl.js'
import { route, distance, nearest } from '../city/world.js'
import { items } from '../game/game.js'
import { mission } from '../game/chronicle.js'
import { won } from '../city/streets.js'
import { watch as watchVow, vows } from '../quests/vows.js' // M2: vows in the street brawls
import { TUNE } from '../player/tuning.js'

export function streetView(s, p, view, { save, stop, close, hud, walk, act, sound, notify }) {
  const layer = document.createElement('div')
  layer.id = 'street'
  document.body.append(layer)
  let b,
    engaged = false,
    target = -1,
    clock = 0,
    finish = 0,
    marks = [],
    message
  const active = () => !!b
  let vw = null // M2: this brawl's vow watcher
  function sync() {
    const next = s.watch.board
    if (next === b) return
    if (vw && !vw.over) {
      // Left before it was settled (withdrawn): out of the fighting ring.
      vw.event({ type: 'retreat', t: (b?.turn || 0) * interval })
      vw.end(false)
    }
    vw = null
    b = null
    layer.replaceChildren()
    document.body.classList.remove('duel')
    if (!next?.foes || won(next) || !next.hp) return
    b = next
    vw = watchVow(s, {
      now: (b.turn || 0) * interval,
      ring: TUNE.vows.ring.brawl,
      centre: { x: p.x, z: p.z },
      weapon: s.kit.weapon,
      onBreak: (id) => (notify(vows[id].name + ' broken · the protection lapses', 3000), save()),
    })
    engaged = false
    target = -1
    finish = clock = 0
    view.reset()
    document.body.classList.add('duel')
    layer.innerHTML =
      '<div id="fixture"><small>Clodius &amp; Milo · The old gangs</small><br>' +
      mission(s).name +
      '</div><div id="orders"><div></div><button data-act="eat"></button><button data-act="withdraw">Withdraw</button></div>'
    message = layer.querySelector('#orders div')
    message.textContent = 'Tap a rival to attack. Tap paving to break off.'
    marks = [...b.foes, b].map((e, i) => {
      const el = document.createElement(i === 2 ? 'div' : 'button')
      el.className = 'mark ' + (i === 2 ? 'self' : e.side ? 'blue' : 'red')
      if (i !== 2) el.dataset.act = 'attack ' + i
      el.innerHTML = '<span>' + (i === 2 ? 'Lucius' : gangs[e.side]) + '</span><i><b></b></i>'
      layer.append(el)
      return el
    })
    refresh()
  }
  function refresh() {
    const k = healItem(s)
    const snack = layer.querySelector('[data-act=eat]')
    snack.textContent = k ? 'Eat · ' + items[k][0] : 'No spare food'
    snack.disabled = !k || b.hp === b.max || !!finish
    marks.forEach((el, i) => {
      const e = b.foes[i] || b
      el.querySelector('b').style.width = (100 * e.hp) / e.max + '%'
      el.classList.toggle('locked', target === i)
      if (i === 2) el.querySelector('span').textContent = 'Lucius · ' + b.hp + '/' + b.max
    })
  }
  function start() {
    stop()
    if (!challenge(s, nearest(p), 0.39)) return notify('Try the tactical board here.')
    close()
    hud()
    save()
  }
  function attack(i) {
    const e = b.foes[i]
    if (!e?.hp || finish) return
    const path = approach(p, e, view.yaw, false, fighter(s).reach)?.path ?? route(p, e)?.slice(0, -1)
    if (!path) return
    engaged = true
    target = i
    walk(path)
    const f = fighter(s)
    message.textContent = gangs[e.side] + ' · Max hit ' + f.hit + ' · Every ' + f.speed + ' ticks'
    refresh()
  }
  function tap(x, y) {
    if (finish) return
    const hits = b.foes
      .map((e, i) => {
        const [u, v] = view.screen(e, 1.25)
        return { i, d: e.hp ? Math.hypot((x - u) * 1.25, y - v) : Infinity }
      })
      .sort((a, b) => a.d - b.d)
    if (hits[0].d < Math.max(32, innerHeight / 20)) return attack(hits[0].i)
    const q = view.paving(x, y)
    if (!q) return
    const path = route(p, q)
    if (path?.length && b.foes.some((e) => e.hp && !distance(path.at(-1), e))) path.pop()
    if (!path) return
    target = -1
    engaged = true
    message.textContent = 'Tap a rival to rejoin the fight.'
    refresh()
    walk(path)
  }
  function update(dt, moving) {
    if (finish) {
      finish -= dt
      if (finish <= 0) {
        stop()
        b = null
        layer.replaceChildren()
        document.body.classList.remove('duel')
        hud()
        act('resume')
      }
      return
    }
    // Loading a checkpoint must not run down health before the next input.
    if (!engaged) return
    clock += dt
    if (clock < interval) return
    clock -= interval
    const events = tick(s, p, moving ? -1 : target, Math.random, vw)
    if (vw && !vw.over) {
      const t = b.turn * interval
      vw.move(t, p)
      vw.weapon(t, s.kit.weapon)
      vw.tick(t)
    }
    for (const { from, to, damage, kind } of events) {
      const delay = view.blow(from, to, damage, !(b.foes[to] || b).hp)
      splat(layer, to, damage, kind, delay)
      setTimeout(() => sound(damage ? 'hit' : 'miss'), delay)
      if (from === -1 && damage)
        message.textContent = 'Brawling +' + damage + ' XP · ' + s.xp.Brawling + ' XP earned'
    }
    if (target >= 0 && !b.foes[target].hp) {
      target = -1
      message.textContent = 'One down. Tap the remaining rival.'
    }
    if (!b.hp || won(b)) {
      if (vw && !vw.over) vw.end(!!b.hp)
      finish = 1.12
      message.textContent = b.hp ? 'Both gangs give ground.' : 'You fall back.'
    }
    if (events.length) {
      refresh()
      save()
    }
  }
  function position() {
    for (const el of layer.querySelectorAll('em')) {
      const who = b.foes[el.dataset.to] || p
      const [u, v] = view.screen(who, 1.34)
      el.style.left =
        Math.round(
          u - 20 + (u > view.screen(who === p ? b.foes[target] || b.foes[0] : p, 1.34)[0] ? 35 : -35),
        ) + 'px'
      el.style.top = Math.round(v - 20) + 'px'
    }
    const pts = [...b.foes, p].map((q) => view.screen(q, 2.75))
    const x = pts.map(([x]) => Math.min(innerWidth - 57, Math.max(57, x)))
    const y = pts.map(([, y]) => Math.min(innerHeight - 145, Math.max(135, y)))
    // Keep nameplates legible when fighters line up beneath the camera.
    for (const i of [0, 1]) {
      for (const j of [2, 0]) {
        if (i === j || Math.abs(x[i] - x[j]) > 112) continue
        if (Math.abs(y[i] - y[j]) < 42) y[i] = y[j] - 44
      }
    }
    marks.forEach((el, i) => {
      const prev = el.y ?? y[i]
      el.y = prev + (y[i] - prev) * 0.37
      el.style.transform =
        'translate3d(' + Math.round(x[i]) + 'px,' + Math.round(el.y) + 'px,0) translate(-50%,-100%)'
      if (i !== 2 && !b.foes[i].hp) el.classList.add('fallen')
    })
  }
  function snack() {
    if (!finish && eat(s)) {
      refresh()
      save()
      sound([329, 440])
    }
  }
  return {
    active,
    sync,
    start,
    tap,
    update,
    position,
    attack,
    snack,
    get target() {
      return target
    },
  }
}
