// One big notice at a time (blind test, 21 Dec 2026: at the end of a quest the reward, a level-up, "New
// storyline" and a street name sat on top of each other). The quest-complete line, the level stamp, the
// storyline card and the street name all go through this queue; small everyday notices don't.
// Pure: main.js calls tick(dt seconds) every frame. blocked() holds the queue while a story card or a
// panel covers the street, and the notice that was up comes back after it.
export const GAP = 0.18
export const SHORT = 2.4 // seconds each gets while others wait
// How long a long note stays up: 0.3 seconds a word, at least LEAST and at most 11.
export const LEAST = 5.2
export const readSecs = (text) => Math.min(11, Math.max(LEAST, 0.3 * (String(text).match(/[^\s·]+/g) || []).length))
export function noticeQueue({ blocked = () => false } = {}) {
  const list = []
  let cur = null,
    rest = 0,
    held = false
  const end = () => {
    cur?.hide()
    cur = null
    rest = GAP
  }
  const next = () => {
    if (blocked()) return
    while (!cur) {
      const i = list.findIndex((n) => !n.wait?.())
      if (i < 0) return
      const [n] = list.splice(i, 1)
      if (n.valid && !n.valid()) continue
      cur = { ...n, left: n.secs }
      cur.show()
    }
  }
  return {
    get current() {
      return cur?.id || null
    },
    get waiting() {
      return list.map((n) => n.id)
    },
    // { id, secs, show, hide, valid?, cover?, wait?, away? }. away: once it has been up for LEAST seconds,
    // it goes as soon as away() is true (he has walked on). cover: puts it away while the queue is held, until show again.
    // While wait() is true it lets the others go first, and one that is up steps aside until it is not. A newer
    // notice with the same id takes the older one's place.
    push(n) {
      if (cur?.id === n.id) {
        cur.hide()
        cur = { ...n, left: n.secs }
        if (blocked()) held = true // comes up when the panel closes
        else cur.show()
        return
      }
      const i = list.findIndex((q) => q.id === n.id)
      i < 0 ? list.push(n) : (list[i] = n)
      if (!cur && rest <= 0) next()
    },
    // Keep the one that is up for at least this long (a street fact being read).
    keep(id, secs) {
      if (cur?.id === id) (cur.left = Math.max(cur.left, secs)), (cur.kept = true)
    },
    drop(id) {
      const i = list.findIndex((q) => q.id === id)
      if (i >= 0) list.splice(i, 1)
      if (cur?.id === id) end()
    },
    tick(dt) {
      if (blocked()) {
        if (!held) cur?.cover?.()
        return void (held = true)
      }
      if (cur?.wait?.()) {
        cur.hide()
        list.unshift({ ...cur, secs: Math.max(cur.left, SHORT) })
        cur = null
      }
      if (held && cur) cur.show()
      held = false
      if (cur) {
        if (list.some((n) => !n.wait?.()) && !cur.kept) cur.left = Math.min(cur.left, SHORT)
        cur.left -= dt
        cur.up = (cur.up || 0) + dt
        if (cur.up >= LEAST && cur.away?.()) cur.left = 0
        if (cur.left <= 0) end()
      } else if ((rest -= dt) <= 0) next()
    },
  }
}

// Keep short messages and chat in the same order as cards while a story
// owns the screen. Give each delivery its own ID, even for identical words.
// again: shown anew after a talk has covered it (without it, it is told once and only `hide` puts it away).
export function storyNotices(presenting, blocked = () => false) {
  const queue = noticeQueue({ blocked: () => presenting() || blocked() })
  let serial = 0
  queue.defer = (show, hide = () => {}, secs = .01, again = null) => {
    if (!presenting()) return false
    let shown = false
    queue.push({ id: 'story ' + ++serial, secs, hide, ...(again && { cover: hide }), show() {
      if (shown) return void again?.()
      shown = true
      show()
    } })
    return true
  }
  return queue
}
