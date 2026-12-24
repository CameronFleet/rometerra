// Where a button or a line of the old journal has gone when it isn't there under the same name (tests/journal-count.js).
// `now`: all that the new places have, { what: [where, ...] }. Returns the new place, or nothing: then it is lost.
export function moved(kind, k, now) {
  const has = (x) => now[x] && now[x].join(', ') + ' (' + x + ')'
  if (kind === 'acts') {
    const [a, id] = [k.slice(0, k.indexOf(' ')), k.slice(k.indexOf(' ') + 1)]
    if (a === 'follow' || a === 'track') return has('track ' + id) || has('follow ' + id) || has('untrack') // (Untrack: he follows it now)
    if (a === 'walk' || a === 'visit') return has('visit ' + id) || has('walk ' + id) || (id === 'watch' && (has('guide') || has('resume')))
    if (k === 'unpark') return has('unpark') || has('resumeJob')
  }
}
