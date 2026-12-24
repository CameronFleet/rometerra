// Where a button or a line of the old journal has gone when it isn't there under the same name (tests/journal-count.js).
// `now`: all that the new places have, { what: [where, ...] }. Returns the new place, or nothing: then it is lost.
const state = { Done: 'Hide done', 'In progress': 'Started', 'Not started': 'Ready' }
export function moved(kind, k, now, all) {
  const has = (x) => now[x] && now[x].join(', ') + ' (' + x + ')'
  const holds = (x) => { const q = Object.keys(now).find((t) => t.includes(x)); return q && now[q].join(', ') + ' (“' + (q.length > 60 ? q.slice(0, 57) + '…' : q) + '”)' }
  if (kind === 'acts') {
    const [a, id] = [k.slice(0, k.indexOf(' ')), k.slice(k.indexOf(' ') + 1)]
    if (a === 'follow' || a === 'track') return has('track ' + id) || has('follow ' + id) || has('untrack') // (Untrack: he follows it now)
    if (a === 'walk' || a === 'visit') return has('visit ' + id) || has('walk ' + id) || (id === 'watch' && (has('guide') || has('resume')))
    if (k === 'unpark') return has('unpark') || has('resumeJob')
    if (k === 'go baths') return has('walk bath') || 'Map · Sights (the investigation is over)'
    if (/^go north/.test(k)) return holds('go ') && 'Map · one errand (Witnesses of Rome: the three nearest, not the first three of the list)'
    if (k === 'guide') return has('resume') || (all.texts['Finish News from the Rubicon'] && 'One quest (The Feud waits for News from the Rubicon, as its story does)')
    if (k === 'm1 hide') return has('m1 show locked')
    return { 'm1 tab papers': has('m1 papers'), 'm1 tab standing': has('m1 standing'), 'm1 tab quests': has('m1 list'), 'm1 tab commentarii': all.texts['From his journal'] && 'One quest (From his journal, on each finished quest)' }[k]
  }
  let m
  if (/^\d+ done · \d+ in progress/.test(k)) return has('Hide done') && 'Quests (the count on each of the four buttons)'
  if (['✓ A City Divided'].includes(k) || k.startsWith('By noon')) return 'not told any more before that story has opened (the old journal called it finished to a new player)'
  const plain = k.replace(/^[✓◆◐○✕▶·] /, '')
  if (plain !== k && holds(plain)) return holds(plain)
  // The state in words: the four buttons say it for the list, the quest's page for one.
  if ((m = k.match(/^(?:.* · )?(Not started|In progress|Done)( · .*|$)/))) {
    const date = k.match(/\d+ [A-Z][a-z]+(?= ·|$)/)?.[0], said = has(state[m[1]]) && (/locked/.test(k) ? has('Locked') : true)
    if (all.texts['Replay tutorial'] === undefined || !has('Hide done')) return date && holds(date) && 'One quest (the First Day alone, until it is done)'
    return said && (!date || holds(date)) && 'Quests (the four buttons and the marks), One quest (state, rank and date in one line)'
  }
  if ((m = k.match(/^(.*) · (\d+) m$/)) && holds(m[1]) && holds(m[2] + ' m')) return 'One quest (Next or Begins, with the distance)'
  if ((m = k.match(/^(\d+) contracts filled/))) return holds(m[1] + ' filled')
  if (/street events/.test(k)) return holds('street event')
  if ((m = k.match(/^Papers · (\d+)/))) return m[1] === '0' ? holds('Papers · ') : has(k)
  if ((m = k.match(/^Courier posts · (\d+)/))) return holds('Courier posts · ' + m[1])
  if ((m = k.match(/^Story · (\d) of 7/))) return holds('step ' + (+m[1] + 1) + ' of 7')
  if ((m = k.match(/neighbours heard|Witnesses of Rome ·/))) return m[0].startsWith('n') ? holds('neighbours heard') && holds('Seek out') : holds(' heard · ')
  if ((m = k.match(/^THE FEUD (\d+) .*STOP (\d)/))) return holds('Part ' + m[1]) && holds('Stop ' + m[2]) || lockedFeud()
  if ((m = k.match(/^✓ \d+ earlier/))) return holds(' done')
  if ((m = k.match(/^(?:◆ )?(.*) · Potter’s kiln/)) && holds(m[1])) return 'One quest (The Feud, Next)'
  if (/^(Dispatches|Track dispatches|The road out of Rome|Flavia · “)/.test(k)) return holds('Dispatches · ') || lockedFeud()
  if (/^◆ Public contract/.test(k)) return holds('Public contract')
  if (/Kal\.|Id\.|Non\./.test(k)) return holds(k)
  function lockedFeud() { return holds('Finish News from the Rubicon') && 'One quest (The Feud, once it opens)' }
  // Headings and labels, whose words have changed with the place.
  const label = {
    'Quest journal': 'Quests', 'Commentarii': 'From his journal', 'Standing': 'Standing and vows', 'Requirements': 'What it needs', 'Where it begins': 'Begins:', 'Show on map': 'Map', 'Sand and Blood': 'The Games', 'Current quest': 'Next:',
    'Open quest log': 'Go', 'Next best quest': 'Ready', 'Completed.': 'Hide done', 'You can start this quest now.': 'Begin', 'You can’t start this quest yet.': 'What it needs', 'Hide quests I can’t start yet': 'Locked', '✕ Locked': 'Locked', '◐': 'Started', '○': 'Ready', '◐ In progress': 'Started', '○ Not started': 'Ready',
    'Gather Flax': 'First: Gather Flax', 'Active storylines': 'stories, odd jobs', 'Odd jobs': 'odd jobs', 'Other work · storylines, errands and contracts': 'Errands · ', 'Ferry errand': 'Ferry errand', 'Courier errand': 'Courier errand',
    'Local work · Earn 6 XP and a few denarii': 'and 6 XP in', 'Search the baths for a collector’s missing list.': 'Search the baths', 'Tutorial · First Day in Rome': 'Replay tutorial', 'The other quests, jobs and papers are listed here once The First Day is done.': 'The other quests are listed here',
    'Walk to the fire pit': 'Go', '✓ The tally is settled.': 'The tally is settled.',  '✓ Prima': 'Speak to Prima', '✓ Sextus': 'Speak to Sextus',
  }[k]
  if (k === 'Balneum') return holds(k) || 'Map · Sights (the investigation is over)'
  if (k === 'Requirements' || k === 'None.') return holds('What it needs') || 'left out where a quest needs nothing'
  if (label) return holds(label)
  if (/^(More stories|Completed) · /.test(k)) return holds(k.startsWith('C') ? 'Hide done' : 'stories, odd jobs')
  if (/^(Visit |Walk there · )/.test(k)) return holds('Go')
  if (/^(Field Muster|Javelin Range|Temple of Flora|Riverward Benches|Turning Posts)$/.test(k)) return holds(' heard · ')
}
