// The same journey open in two tabs (23 Dec 2026): an old tab used to write over newer progress with its own save, every 15
// seconds and on leaving. Now the tab that was begun last counts. Any other stops, says so, and never writes again.
//  - No clock and no counter: a tab remembers the exact text it last read or wrote. Another text in the store is another
//    tab's, also one still running an older build. The save itself is as it was, so every build reads it.
//  - Begin and Continue put the tab's own mark beside the save (`:tab`): two tabs may hold the very same text.
//  - An empty store (cleared by the browser) holds nothing newer: the tab writes.
//  - A tab that stops puts its own state aside once (`:stopped`, one copy, the newest), in case it was ever wrong to.
export const words = {
  title: 'Your journey went on in another tab',
  text: 'Your latest progress is there.',
  here: 'Go on here',
  leave: 'Leave it',
  left: 'You can close this tab.',
}
export const markKey = (key) => key + ':tab'
export const stoppedKey = (key) => key + ':stopped'

// `store`: () => localStorage, which may throw when it is blocked: then there is nothing to guard.
const MOMENT = 3000 // ms: how long after Begin the other tab's last save may still come in
export function oneTab(store, key, id = Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2), now = () => performance.now()) {
  let mine = null, // the text this tab last read or wrote
    mark, // the mark that stood there once this tab had put its own; undefined before Begin
    since = -Infinity, // when it was put (the page's own time, which never jumps)
    stopped = false
  const get = (k) => {
    try {
      return store().getItem(k)
    } catch {
      return null
    }
  }
  return {
    get stopped() {
      return stopped
    },
    knows(text) {
      mine = text
    },
    // Has another tab written, or been begun, since?
    stale() {
      const text = get(key)
      if (text !== null && text !== mine) return true
      if (mark === undefined) return false
      const by = get(markKey(key))
      return by !== null && by !== mark
    },
    claim() {
      try {
        store().setItem(markKey(key), id)
      } catch {} // (no room: the text alone tells)
      mark = get(markKey(key))
      since = now()
    },
    // Both wrote in the same moment, and this is the one begun last: nobody has gone on elsewhere. It loads again, with
    // what the other wrote as it stopped.
    get crossed() {
      return !stopped && now() - since < MOMENT && get(markKey(key)) === id
    },
    // Once. `text`: what this tab would have saved.
    stop(text) {
      if (stopped) return false
      stopped = true
      try {
        if (text != null && text !== get(key)) store().setItem(stoppedKey(key), text)
      } catch {}
      return true
    },
  }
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
export function notice({ here, close = () => window.close() }) {
  const { fontFamily, color } = getComputedStyle(document.body)
  document.body.inert = true
  const box = document.createElement('div')
  box.id = 'otherTab'
  box.innerHTML = `<style>#otherTab{position:fixed;inset:0;z-index:9000;display:grid;place-items:center;background:#101922d9;pointer-events:auto}#otherTab p{font-size:16px}#otherTab .actions{margin-top:18px}</style><section role="alertdialog" aria-modal="true" aria-labelledby="otherTabTitle" aria-describedby="otherTabText"><h1 id="otherTabTitle">${words.title}</h1><hr><p id="otherTabText">${words.text}</p><div class="actions"><button class="action primary">${words.here}</button><button class="action">${words.leave}</button></div></section>`
  for (const type of ['pointerdown', 'pointerup', 'click', 'touchstart', 'keydown', 'keyup', 'wheel']) box.addEventListener(type, (e) => e.stopPropagation())
  const [go, leave] = box.querySelectorAll('button')
  go.onclick = here
  leave.onclick = () => {
    leave.remove()
    box.querySelector('p').textContent = words.left
    close() // (the browser allows it only to some tabs)
  }
  Object.assign(box.style, { fontFamily, color })
  document.documentElement.append(box)
  go.focus({ preventScroll: true })
  return box
}
