// The same journey open in two tabs (23 Dec 2026): an old tab used to write over newer progress with its own save, every 15
// seconds and on leaving. Now the tab that was begun last counts. Any other stops, says so, and never writes again.
//  - No clock and no counter: a tab remembers the exact text it last read or wrote. Another text in the store is another
//    tab's. The save itself is as it was, so every build reads it.
//  - Begin and Continue put the tab's own mark beside the save (`:tab`): two tabs may hold the very same text.
//  - An empty store (cleared by the browser) holds nothing newer: the tab writes.
//  - A tab that stops puts its own state aside once (`:stopped`, one copy, the newest), in case it was ever wrong to.
//  - A tab still running a build without all this writes and never says so (no `:by` with it). Who has the further journey
//    then? If it wrote only what this tab has known before, this tab goes on. If not, he is asked, and sees both.
//  - A tab that goes to the background keeps a copy of its save (`:kept`), dropped with the next save of any tab that knows
//    of it. If it is still there at the next start and is not what is stored, such an older tab has written in between.
export const words = {
  title: 'This game is open in another tab',
  text: 'Go on here?',
  here: 'Go on here',
  leave: 'Leave it',
  left: 'You can close this tab.',
  which: 'Which journey do you want to go on with?',
  both: 'This game was saved by two tabs. You can only go on with one of them.',
  thisTab: 'In this tab',
  otherTab: 'From another tab',
  lastTime: 'From your last visit',
}
export const markKey = (key) => key + ':tab'
export const stoppedKey = (key) => key + ':stopped'
export const keptKey = (key) => key + ':kept'
export const byKey = (key) => key + ':by'

const hash = (text) => {
  let a = 0xdeadbeef,
    b = 0x41c6ce57
  for (let i = 0; i < text.length; i++) {
    const c = text.charCodeAt(i)
    a = Math.imul(a ^ c, 2654435761)
    b = Math.imul(b ^ c, 1597334677)
  }
  a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909)
  b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909)
  return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36)
}
// What there is to lose in a journey: everything but where he stands and how long he has played.
const PASSING = new Set(['x', 'z', 'maps', 'played'])
const sorted = (k, v) => (v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.keys(v).sort().map((q) => [q, v[q]])) : v)
export const gist = (s) => s && hash(JSON.stringify(Object.fromEntries(Object.entries(s).filter(([k]) => !PASSING.has(k))), sorted))
const SEEN = 400 // how many earlier states go with the copy

// `store`: () => localStorage, which may throw when it is blocked: then there is nothing to guard.
// `read`: the journey in a text, or null if this build can't read it.
export function oneTab(store, key, read, id = Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2)) {
  let mine = null, // the text this tab last read or wrote
    mark, // the mark that stood there once this tab had put its own; undefined before Begin
    kept = null, // the copy as it stood when this tab was loaded
    first, // what the journey was when it was begun here
    stopped = false
  const seen = new Set() // what this tab has read or written
  const get = (k) => {
    try {
      return store().getItem(k)
    } catch {
      return null
    }
  }
  const put = (k, v) => {
    try {
      store().setItem(k, v)
      return true
    } catch {
      return false
    }
  }
  const drop = (k) => {
    try {
      if (store().getItem(k) !== null) store().removeItem(k)
    } catch {}
  }
  const known = (text) => {
    const g = gist(read(text))
    if (g) seen.delete(g), seen.add(g)
    return g
  }
  const tab = {
    pending: null, // at the title: the copy that is not what is stored, if he has to be asked
    get stopped() {
      return stopped
    },
    // The page loads: `raw` is what is stored. Gives the text to go on with.
    open(raw) {
      mine = raw
      kept = get(keptKey(key))
      if (raw === null) return raw
      if (kept) {
        const cut = kept.indexOf('\n'),
          text = kept.slice(cut + 1)
        if (cut >= 0 && read(text)) {
          const before = kept.slice(0, cut).split(' '),
            same = text === raw
          // An older tab has only written again what the journey once was, or what he has chosen against: the copy counts.
          if (same || before.includes(gist(read(raw)))) {
            for (const g of before) seen.add(g)
            known(text)
            return text
          }
          tab.pending = text
        }
      }
      known(raw)
      return raw
    },
    // Before Begin: has anything been written since the page was loaded? (Not if an older tab only wrote again what this one has
    // long known: side by side it does so every 15 seconds.)
    moved() {
      const text = get(key)
      if (get(keptKey(key)) !== kept) return true
      if (text === null || text === mine) return false
      return get(byKey(key)) === hash(text) || !seen.has(gist(read(text)))
    },
    // Is there more to it than where he stands and how long he has played? An older tab that stands idle saves too.
    changed(text) {
      const now = get(key)
      return now !== null && now !== text && gist(read(now)) !== gist(read(text))
    },
    // Since Begin: null if nobody else has written or begun. 'begun': another tab counts now. 'known': an older tab wrote what
    // this one has long known. 'late': a tab that is stopping wrote as this one was begun, and nothing has been done here yet.
    // 'unclear': he must be asked. `now`: () => the text this tab would save.
    other(now) {
      const by = get(markKey(key)),
        text = get(key)
      if (mark !== undefined && by !== null && by !== mark) return 'begun'
      if (text === null || text === mine) return null
      const g = gist(read(text))
      if (g && seen.has(g)) return 'known'
      if (mark === id && get(byKey(key)) === hash(text) && (first === undefined || first === gist(read(now())))) return 'late'
      return 'unclear'
    },
    claim() {
      put(markKey(key), id) // (no room: `mark` is then whoever stood there)
      mark = get(markKey(key))
      first = undefined
    },
    // The save itself. It comes before any copy. Throws if there is no room even so.
    write(text) {
      put(byKey(key), hash(text))
      if (!put(key, text)) {
        const copy = get(keptKey(key))
        drop(keptKey(key))
        drop(stoppedKey(key))
        try {
          store().setItem(key, text)
        } catch (e) {
          if (copy !== null) put(keptKey(key), copy)
          throw e
        }
      }
      mine = text
      const g = known(text)
      first ??= g
      drop(keptKey(key))
    },
    // The copy: `text` is this tab's journey as it goes to the background, or as he is asked.
    keep(text) {
      if (stopped) return
      known(text)
      drop(keptKey(key))
      put(keptKey(key), [...seen].slice(-SEEN).join(' ') + '\n' + text)
    },
    forget: () => drop(keptKey(key)),
    aside: (text) => text != null && put(stoppedKey(key), text),
    // He has chosen against this text: it is not asked about again.
    accept: known,
    stored: () => get(key),
    // He wants to go on in this tab: whoever plays may save once more first. `then` comes when that is done, or after `wait` ms
    // if nobody answers (asleep, closed, or an older build).
    request(then, on, wait = 1000) {
      put(markKey(key), 'ask ' + id)
      let gone = false
      const go = () => {
        if (gone) return
        gone = true
        then()
      }
      on((e) => e.key === markKey(key) && e.newValue?.startsWith('left ') && go())
      setTimeout(go, wait)
    },
    // Once. `text`: what this tab would have saved.
    stop(text) {
      if (stopped) return false
      const by = get(markKey(key)),
        asked = by?.startsWith('ask ')
      let saved = false
      if (asked && text != null && get(key) === mine)
        try {
          tab.write(text)
          saved = true
        } catch {}
      stopped = true
      if (!saved && text !== get(key)) tab.aside(text)
      if (asked && get(markKey(key)) === by) put(markKey(key), 'left ' + id)
      return true
    },
  }
  return tab
}

// He goes on here: the page loads again with the newer state, and begins by itself. Counted, so it can't go round for ever.
const GO = 'rometerra.go'
export const goes = (store) => {
  try {
    return +store().getItem(GO) || 0
  } catch {
    return 0
  }
}
export function goAgain(store, reload) {
  try {
    store().setItem(GO, goes(store) + 1)
  } catch {}
  reload()
}
export const arrived = (store) => {
  try {
    store().removeItem(GO)
  } catch {}
}

// The notice lies over everything, and nothing behind it can be reached. It stands beside the body, not in it: a film, the
// vault and the Lemuria hide whatever else is in the body.
function over(title, text, buttons) {
  document.querySelector('#otherTab')?.remove()
  const { fontFamily, color } = getComputedStyle(document.body)
  document.body.inert = true
  const box = document.createElement('div')
  box.id = 'otherTab'
  box.innerHTML = `<style>#otherTab{position:fixed;inset:0;z-index:9000;display:grid;place-items:center;background:#101922d9;pointer-events:auto}#otherTab p{font-size:16px}#otherTab .actions{margin-top:18px}#otherTab .which{display:grid;gap:12px}#otherTab .which button{display:grid;gap:4px;width:100%;height:auto;padding:12px 14px;text-align:left}#otherTab .which small{font-size:14px}</style><section role="alertdialog" aria-modal="true" aria-labelledby="otherTabTitle" aria-describedby="otherTabText"><h1 id="otherTabTitle">${title}</h1><hr><p id="otherTabText">${text}</p>${buttons}</section>`
  for (const type of ['pointerdown', 'pointerup', 'click', 'touchstart', 'keydown', 'keyup', 'wheel']) box.addEventListener(type, (e) => e.stopPropagation())
  Object.assign(box.style, { fontFamily, color })
  document.documentElement.append(box)
  return box
}
export function notice({ here, close = () => window.close() }) {
  const box = over(words.title, words.text, `<div class="actions"><button class="action primary">${words.here}</button><button class="action">${words.leave}</button></div>`)
  const [go, leave] = box.querySelectorAll('button')
  go.onclick = () => {
    go.disabled = true // (the other may save once more first)
    here()
  }
  leave.onclick = () => {
    leave.remove()
    box.querySelector('p').textContent = words.left
    close() // (the browser allows it only to some tabs)
  }
  go.focus({ preventScroll: true })
  return box
}
export const time = (s) => (s < 3600 ? '' : Math.floor(s / 3600) + ' h ') + (Math.floor(s / 60) % 60) + ' min'
// `mine` and `theirs`: { level, gold, played }. No button has the focus: a key pressed in the game must not choose.
export function question({ mine, theirs, from = words.thisTab, choose }) {
  const one = (o, where) => `<button class="action"><b>Level ${o.level} · ${o.gold.toLocaleString('en-GB')} ${o.gold === 1 ? 'denarius' : 'denarii'}</b><small>${where} · ${time(o.played)} played</small></button>`
  const box = over(words.which, words.both, `<div class="actions which">${one(mine, from)}${one(theirs, words.otherTab)}</div>`)
  box.querySelectorAll('button').forEach((b, i) => (b.onclick = () => choose(i === 0)))
  return box
}
export function lift() {
  document.querySelector('#otherTab')?.remove()
  document.body.inert = false
}
