// Multiplayer, round 13: other citizens walking the same Rome, with name tags and chat.
// Presence only. Saves, money, quests and fights stay in this browser, exactly as before.
// The server (wss://<this host>/mp, little-stalling-server/server/rome-mp) keeps everything in memory and logs nothing.
// If it can't be reached, the game carries on alone with a small "offline" badge.
import { regionOf } from '../map/regions.js'
import { person, spot } from '../../art.js'
import { animate, turn } from '../graphics/animation.js'
import { dressed, isType } from '../arena/bout-types-view.js' // games
import { NAME_KEY, EMOTES, CHAT_MAX, nameProblem, tidyName, serverUrl, alone, SOON, lookOf, kitOf, busy, busyWith, packPos, readSnapshot, sample } from './presence.js'

const esc = (t) => String(t).replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';')

export function multiplayer({ s, p, view, notify, defer }) {
  const url = serverUrl()
  const scene = view.rootAt({ x: 0, z: 0 }) // M3: the others are all in Rome until M4's server
  // M3: this server only knows the city, so while he is in a region the others see him at the quay he left from.
  const wire = () => busy.at || busy.shore || regionOf(p)?.city || p // games: racing, he stays at the stables for the others
  const others = new Map() // id -> { name, fig, shade, track, tag, bubble, emote }
  let ws = null,
    state = url ? 'off' : 'disabled', // off | connecting | online | offline | refused | full | disabled
    me = null,
    count = 0,
    tries = 0,
    retry = null,
    away = null,
    lastSent = null,
    lastSentAt = 0,
    lastAny = 0,
    lookKey = '',
    lookAt = 0,
    facing = 0,
    myBubble = null,
    who = []
  // Round 13: other modules listen for server messages here (shared rivals in field.js, the boss). mp.on('fs', fn).
  // 'online' fires when the server accepts us, 'offline' when the link drops.
  const handlers = new Map()
  const emit = (t, m) => handlers.get(t)?.forEach((fn) => fn(m))
  const name = () => {
    try {
      return localStorage.getItem(NAME_KEY) || ''
    } catch {
      return ''
    }
  }

  // ---- The HUD: badge, chat button, log, chat bar, tags ----
  const bar = document.createElement('div')
  bar.id = 'mp'
  bar.innerHTML =
    '<button id="mpChat" type="button" title="Chat (Enter)" aria-label="Chat"><span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16v11h-9l-5 4v-4H4z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg></span></button><button id="mpBadge" type="button"><span></span></button>'
  const logEl = document.createElement('div')
  logEl.id = 'mpLog'
  logEl.setAttribute('aria-live', 'polite')
  const form = document.createElement('form')
  form.id = 'mpSay'
  form.hidden = true
  form.innerHTML =
    '<input id="mpText" maxlength="' +
    CHAT_MAX +
    '" autocomplete="off" enterkeyhint="send" placeholder="Say something to Rome" aria-label="Chat message"><button type="submit" class="primary">Say</button>' +
    '<div class="emotes">' +
    Object.keys(EMOTES)
      .map((e) => '<button type="button" data-emote="' + e + '">' + e[0].toUpperCase() + e.slice(1) + '</button>')
      .join('') +
    '<button type="button" data-close>Close</button></div>'
  const tags = document.createElement('div')
  tags.id = 'mpTags'
  document.body.append(tags, bar, logEl, form)
  const input = form.querySelector('input')
  function badge() {
    document.body.classList.toggle('mp-on', (state !== 'disabled' || alone) && !!name())
    const b = bar.querySelector('#mpBadge')
    b.className = alone ? 'offline' : state
    // Small under the map: a dot, and a number or one short word. The whole of it is in the label.
    const short = alone ? 'Solo' : { online: String(count), connecting: '…', full: 'Full', busy: 'Name', refused: 'Name' }[state] || 'Off'
    const words = alone ? 'Playing alone' :
      state === 'online'
        ? count + (count === 1 ? ' citizen online' : ' citizens online')
        : state === 'connecting'
          ? 'Joining Rome…'
          : state === 'full'
            ? 'Rome is full · offline'
            : state === 'busy'
              ? 'Name in use · offline'
            : state === 'refused'
              ? 'Name refused · offline'
              : 'Offline'
    b.firstChild.textContent = short
    b.title = words
    b.setAttribute('aria-label', words)
    bar.querySelector('#mpChat').hidden = state !== 'online'
    if (state !== 'online') closeChat()
  }
  function line(who, text, mine) {
    const row = document.createElement('div')
    if (mine) row.className = 'mine'
    row.innerHTML = (who ? '<b>' + esc(who) + '</b> ' : '') + esc(text)
    logEl.append(row)
    while (logEl.children.length > 5) logEl.firstChild.remove()
    setTimeout(() => row.classList.add('old'), 12000)
  }
  // iPhone: the on-screen keyboard covers fixed elements, so lift the bar above it while it's open.
  const vv = window.visualViewport
  function lift() {
    if (!vv || form.hidden) return
    const covered = innerHeight - vv.height - vv.offsetTop
    form.style.bottom = covered > 40 ? covered + 8 + 'px' : ''
  }
  vv?.addEventListener('resize', lift)
  vv?.addEventListener('scroll', lift)
  function openChat() {
    if (state !== 'online') return false
    form.hidden = false
    document.body.classList.add('mp-typing')
    input.focus()
    lift()
    return true
  }
  function closeChat() {
    if (form.hidden) return
    form.hidden = true
    form.style.bottom = ''
    document.body.classList.remove('mp-typing')
    input.blur()
  }
  bar.querySelector('#mpChat').onclick = () => (form.hidden ? openChat() : closeChat())
  bar.querySelector('#mpBadge').onclick = () => {
    if (alone) return notify(SOON)
    if (state === 'online') {
      ask()
      notify(count === 1 ? 'Only you in Rome right now' : count + ' citizens online · Settings lists them')
    } else if (state === 'refused' || !name()) notify('Choose a name in Settings to join other players')
    else connect()
  }
  form.onsubmit = (e) => {
    e.preventDefault()
    const text = input.value.trim()
    if (text) say(text)
    input.value = ''
    closeChat()
  }
  form.addEventListener('click', (e) => {
    const b = e.target.closest('button')
    if (!b) return
    if (b.dataset.emote) {
      emote(b.dataset.emote)
      closeChat()
    } else if ('close' in b.dataset) closeChat()
  })
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      e.preventDefault()
      e.stopPropagation()
      closeChat()
    }
  })

  // ---- The connection ----
  function send(o) {
    if (ws?.readyState !== 1) return false
    ws.send(typeof o === 'string' || o instanceof Uint8Array ? o : JSON.stringify(o))
    lastAny = performance.now()
    return true
  }
  function connect() {
    clearTimeout(retry)
    const n = name()
    if (!url || !n || ws) return
    state = 'connecting'
    badge()
    let sock
    try {
      sock = new WebSocket(url)
    } catch {
      return lost()
    }
    sock.binaryType = 'arraybuffer'
    ws = sock
    sock.onopen = () => {
      sock.send(JSON.stringify({ t: 'hi', v: 1, n, k: lookOf(s), c: s.gear.includes('cloak') ? 1 : 0, x: wire().x, z: wire().z, y: facing }))
      lookKey = JSON.stringify([lookOf(s), s.gear.includes('cloak')])
      lastSent = { x: wire().x, z: wire().z }
      lastAny = performance.now()
    }
    sock.onmessage = (e) => (typeof e.data === 'string' ? message(JSON.parse(e.data)) : moves(readSnapshot(e.data)))
    sock.onclose = (e) => {
      if (ws !== sock) return
      ws = null
      me = null
      clear()
      emit('offline')
      if (e.code === 4001) {
        state = 'refused'
        badge()
        return
      }
      // Full (or too many from this connection): wait a minute. A restart: come back soon, spread over 3 s.
      if (e.code === 4003) return lost(60000 + Math.random() * 10000)
      lost(e.code === 1012 || e.code === 4000 ? 1000 + Math.random() * 2000 : 0)
    }
    sock.onerror = () => {}
  }
  function lost(soon = 0) {
    if (state === 'refused') return
    if (soon < 60000) state = 'offline'
    badge()
    if (document.hidden || !name()) return
    // Try again, more slowly each time, up to every 30 s.
    const wait = soon || Math.min(30000, 2000 * 2 ** Math.min(tries++, 4)) * (0.8 + Math.random() * 0.4)
    retry = setTimeout(connect, wait)
  }
  function disconnect() {
    clearTimeout(retry)
    const sock = ws
    ws = null
    me = null
    sock?.close(1000)
    clear()
    emit('offline')
  }
  function clear() {
    for (const id of [...others.keys()]) drop(id)
    myBubble?.remove()
    myBubble = null
  }
  function message(m) {
    if (m.t === 'you') {
      me = { id: m.id, name: m.n }
      count = m.on
      state = 'online'
      tries = 0
      badge()
      if (m.n !== name()) notify('Another citizen is called ' + name() + ', so you are ' + m.n + ' today')
      else notify('You joined Rome as ' + m.n)
      emit('online', m)
    } else if (m.t === 'no') {
      state = m.why === 'name' ? 'refused' : m.why === 'full' || m.why === 'ip' ? 'full' : 'offline'
      notify(m.why === 'name' ? (m.say || 'That name is not allowed') + ' · change it in Settings' : m.say || 'Could not join')
      badge()
    } else if (m.t === 'on') {
      count = m.n
      badge()
    } else if (m.t === 'add') for (const e of m.l) add(...e)
    else if (m.t === 'del') for (const id of m.l) drop(id)
    else if (m.t === 'look') {
      const o = others.get(m.id)
      if (o) dress(o, m.k, m.c)
    } else if (m.t === 'say') {
      if (defer?.(() => line(m.n, m.m, m.id === me?.id))) return
      line(m.n, m.m, m.id === me?.id)
      bubble(m.id, m.m)
    } else if (m.t === 'emote') {
      const o = others.get(m.id)
      if (o) o.emote = { kind: m.e, at: performance.now() }
      bubble(m.id, '*' + EMOTES[m.e] + '*')
    } else if (m.t === 'slow') notify('Wait a moment before speaking again')
    else if (handlers.has(m.t)) emit(m.t, m)
    else if (m.t === 'who') {
      who = m.l
      const el = document.querySelector('#mpWho')
      if (el) el.innerHTML = whoHtml()
    }
  }
  function figure(look, cloak) {
    const type = busyWith(look) && look.find(isType), fig = type ? dressed('hero', type) : person('hero', !!cloak, kitOf(look)) // games: a gladiator is seen as one
    fig.g.rotation.order = 'YXZ'
    fig.g.traverse((m) => (m.frustumCulled = false))
    scene.add(fig.g)
    return fig
  }
  function add(id, n, look, cloak, x, z, yaw) {
    if (others.has(id)) drop(id)
    const fig = figure(look, cloak)
    fig.g.position.set(x, 0.092, z)
    fig.g.rotation.y = yaw
    const shade = spot(scene, x, z, 1.1, 0.9)
    const tag = document.createElement('div')
    tag.className = 'mp-tag'
    tag.innerHTML = '<span class="mp-bubble" hidden></span><b>' + esc(n) + '</b><i class="mp-busy">' + busyWith(look) + '</i>'
    tags.append(tag)
    others.set(id, { id, name: n, look, cloak, fig, shade, tag, track: [{ t: performance.now(), x, z, yaw }] })
  }
  function dress(o, look, cloak) {
    o.tag.querySelector('.mp-busy').textContent = busyWith(look) // games
    const { x, z } = o.fig.g.position,
      yaw = o.fig.g.rotation.y
    scene.remove(o.fig.g)
    o.fig.g.traverse((m) => m.geometry?.dispose())
    o.fig = figure(look, cloak)
    o.fig.g.position.set(x, 0.092, z)
    o.fig.g.rotation.y = yaw
  }
  function drop(id) {
    const o = others.get(id)
    if (!o) return
    scene.remove(o.fig.g)
    o.fig.g.traverse((m) => m.geometry?.dispose())
    scene.remove(o.shade)
    o.tag.remove()
    others.delete(id)
  }
  function moves(list) {
    const now = performance.now()
    for (const q of list) {
      const o = others.get(q.id)
      if (!o) continue
      const last = o.track.at(-1)
      // A long jump (a new game, a defeat) is drawn as a jump, not a sprint across the city.
      if (last && Math.hypot(q.x - last.x, q.z - last.z) > 40) o.track.length = 0
      o.track.push({ t: now, x: q.x, z: q.z, yaw: q.yaw })
      if (o.track.length > 12) o.track.shift()
    }
  }
  function bubble(id, text) {
    let el
    if (id === me?.id) {
      myBubble?.remove()
      el = myBubble = document.createElement('div')
      el.className = 'mp-tag mine'
      el.innerHTML = '<span class="mp-bubble"></span>'
      tags.append(el)
      el = el.firstChild
    } else el = others.get(id)?.tag.querySelector('.mp-bubble')
    if (!el) return
    el.textContent = text
    el.hidden = false
    clearTimeout(el.timer)
    el.timer = setTimeout(() => {
      el.hidden = true
      if (el.parentNode === myBubble) {
        myBubble.remove()
        myBubble = null
      }
    }, 5200)
  }
  function say(text) {
    if (!send({ t: 'say', m: String(text).slice(0, CHAT_MAX) })) notify('Offline · chat needs a connection')
  }
  function emote(kind) {
    if (EMOTES[kind]) send({ t: 'emote', e: kind })
  }
  function ask() {
    send({ t: 'who' })
  }
  const whoHtml = () =>
    state !== 'online'
      ? '<small>Not connected.</small>'
      : '<small>' +
        count +
        (count === 1 ? ' citizen' : ' citizens') +
        ' online</small><ul class="mp-who">' +
        who.map((n) => '<li' + (n === me?.name ? ' class="mine"' : '') + '>' + esc(n) + (n === me?.name ? ' (you)' : '') + '</li>').join('') +
        '</ul>'

  // Hidden for a minute (phone locked, another tab): leave, so the slot is free. Back: join again.
  document.addEventListener('visibilitychange', () => {
    clearTimeout(away)
    if (document.hidden) away = setTimeout(disconnect, 60000)
    else if (!ws && name() && state !== 'refused' && started) connect()
  })
  let started = false

  // ---- Each frame ----
  function frame(t, dt, hidden) {
    const now = performance.now()
    // Send where Lucius is, up to 10 times a second, only when he moves; a ping every 20 s keeps the seat.
    if (ws?.readyState === 1 && me) {
      const here = wire()
      const d = lastSent ? Math.hypot(here.x - lastSent.x, here.z - lastSent.z) : 99
      if (d > 0.05 && lastSent) facing = Math.atan2(here.x - lastSent.x, here.z - lastSent.z)
      if (d > 0.05 && now - lastSentAt >= 100) {
        send(packPos(here.x, here.z, facing, d > 40))
        lastSent = { x: here.x, z: here.z }
        lastSentAt = now
      } else if (now - lastAny > 20000) send('{"t":"ping"}')
      if (now - lookAt > 1000) {
        lookAt = now
        const k = JSON.stringify([lookOf(s), s.gear.includes('cloak')])
        if (k !== lookKey) {
          lookKey = k
          send({ t: 'look', k: lookOf(s), c: s.gear.includes('cloak') ? 1 : 0 })
        }
      }
    }
    for (const o of others.values()) {
      const q = sample(o.track, now)
      if (!q) continue
      const g = o.fig.g
      g.visible = o.shade.visible = !busy.at && !(busy.word && Math.hypot(q.x - p.x, q.z - p.z) < 60) // games: his bout is his alone
      const moving = Math.hypot(q.x - g.position.x, q.z - g.position.z) > 0.002
      if (moving) o.face = Math.atan2(q.x - g.position.x, q.z - g.position.z)
      g.position.set(q.x, 0.092, q.z)
      o.shade.position.set(q.x, 0.054, q.z)
      turn(o.fig, moving ? o.face : q.yaw, dt)
      animate(o.fig, t, dt, moving ? 1 : 0, false, false)
      // Emotes: a bow tips forward, a cheer hops; a wave is the bubble.
      const e = o.emote,
        u = e ? (now - e.at) / 1000 : 9
      g.rotation.x = e?.kind === 'bow' && u < 1.4 ? 0.5 * Math.sin(Math.PI * Math.min(1, u / 1.4)) : 0
      if (e?.kind === 'cheer' && u < 1.2) g.position.y += 0.45 * Math.abs(Math.sin(u * Math.PI * 2.5))
      if (u > 2) o.emote = null
      // The name tag, above the head, only when close and on screen.
      const [x, y, z] = view.screen({ x: q.x, z: q.z }, 2.75)
      const far = Math.hypot(q.x - p.x, q.z - p.z) > 42
      o.tag.style.visibility = hidden || far || !g.visible || z > 1 || z < 0 || x < 0 || x > innerWidth || y < 40 || y > innerHeight - 60 ? 'hidden' : 'visible'
      o.tag.style.transform = 'translate(' + Math.round(x) + 'px,' + Math.round(y) + 'px)'
    }
    if (myBubble) {
      const [x, y, z] = view.screen(p, 2.75)
      myBubble.style.visibility = hidden || z > 1 || z < 0 ? 'hidden' : 'visible'
      myBubble.style.transform = 'translate(' + Math.round(x) + 'px,' + Math.round(y) + 'px)'
    }
  }

  return {
    get state() {
      return state
    },
    get count() {
      return count
    },
    get me() {
      return me
    },
    get online() {
      return state === 'online' && !!me
    },
    on(t, fn) {
      if (!handlers.has(t)) handlers.set(t, new Set())
      handlers.get(t).add(fn)
      return () => handlers.get(t).delete(fn)
    },
    // Send a JSON message to the server (only while online). Returns false otherwise.
    send: (o) => !!me && send(o),
    // Where another player stands (for drawing their blows and telegraph hits), or null.
    where(id) {
      const o = others.get(id)
      return o ? o.fig.g.position : null
    },
    enabled: !!url,
    name,
    start() {
      started = true
      badge()
      connect()
    },
    // For good: another tab has the journey now (one-tab.js).
    stop() {
      started = false
      clearTimeout(away)
      disconnect()
      state = 'off'
      badge()
    },
    // Settings → Citizens: change your name (or clear it to play alone).
    rename(raw) {
      const n = tidyName(raw),
        problem = nameProblem(n)
      if (problem) return problem
      try {
        if (n) localStorage.setItem(NAME_KEY, n)
        else localStorage.removeItem(NAME_KEY)
      } catch {
        return 'This browser blocks storage'
      }
      disconnect()
      state = 'off'
      tries = 0
      badge()
      if (n && started) connect()
      return ''
    },
    others: () => [...others.values()].map((o) => o.fig.g.position),
    hash: () => [...others.values()].map((o) => Math.round(o.fig.g.position.x * 2) + ',' + Math.round(o.fig.g.position.z * 2)).join(';'),
    frame,
    openChat,
    closeChat,
    say,
    emote,
    ask,
    whoHtml,
    // Settings → Citizens
    panel() {
      if (alone) return '<h2>Citizens</h2><p id="mpSoon">' + SOON + '</p>'
      if (!url) return ''
      ask()
      return (
        '<h2>Citizens</h2><div class="mp-name"><label>Your name <input id="mpRename" maxlength="16" autocomplete="off" value="' +
        esc(name()) +
        '" placeholder="Blank to play alone"></label><button class="action" data-act="mpRename">Save</button></div><div id="mpWho">' +
        whoHtml() +
        '</div><small>Other players see your name, your kit and where you walk, and read your chat. Saves stay in this browser. Nothing is stored on the server.</small>'
      )
    },
    // The name field on the opening card. Returns false (and says why) if the name can't be used yet.
    welcome(card) {
      if (alone) {
        const soon = document.createElement('small')
        soon.id = 'mpSoonHelp'
        soon.className = 'mp-name'
        soon.textContent = SOON
        return card.querySelector('#begin')?.before(soon)
      }
      if (!url) return
      const begin = card.querySelector('#begin')
      if (!begin) return
      const box = document.createElement('label')
      box.className = 'mp-name'
      box.innerHTML =
        '<span>Your name</span><input id="mpName" maxlength="16" autocomplete="off" autocapitalize="words" spellcheck="false" placeholder="Name other players will see" value="' +
        esc(name()) +
        '"><small id="mpNameHelp">Join other players in Rome. Leave blank to play alone.</small>'
      begin.before(box)
      card.addEventListener(
        'click',
        (e) => {
          if (!e.target.closest('#begin')) return
          const n = tidyName(box.querySelector('input').value),
            problem = nameProblem(n)
          if (problem) {
            e.stopImmediatePropagation()
            e.preventDefault()
            const help = box.querySelector('small')
            help.textContent = problem
            help.classList.add('bad')
            box.querySelector('input').focus()
            return
          }
          try {
            if (n) localStorage.setItem(NAME_KEY, n)
            else localStorage.removeItem(NAME_KEY)
          } catch {}
        },
        true,
      )
      box.querySelector('input').addEventListener('keydown', (e) => {
        e.stopPropagation()
        if (e.key === 'Enter') begin.click()
      })
    },
  }
}
