import { facts } from './facts.js'
import { conversation } from './stories.js'

const notes = new Set(Object.values(facts).map(([line]) => line))
// Trailing History lines (stories.js withFact) are not spoken: they are shown as a
// footnote under the last spoken line, the ask, so Skip lands on the ask with its
// answers and the fact still shows beside it.
export function splitFacts(lines) {
  let end = lines.length
  while (end > 1 && notes.has(lines[end - 1])) end--
  return { spoken: lines.slice(0, end), notes: lines.slice(end) }
}
// M1: `who` (optional) names the speaker of each line, for scenes with several voices;
// a line spoken by 'Lucius' is shown as his reply.
export function speak(panel, lines, name, title, choices, side, replyAt = 1, who = null) {
  const { spoken, notes: footnotes } = splitFacts(lines)
  const dialog = conversation(spoken)
  const action = document.createElement('div')
  action.innerHTML = choices
  const controls = [...action.querySelectorAll('button')].map((b) => b.outerHTML).join('')
  panel.className = 'speech ' + side
  panel.innerHTML =
    '<div class="speaker"><i></i><div><small></small><strong></strong></div><button id="skipLine">Skip conversation ›</button></div><p id="line"></p><p class="factNote" hidden><b>History</b> <span></span></p><div class="answers"></div>'
  const $ = (q) => panel.querySelector(q)
  $('.speaker small').textContent = title
  let timer
  function paint() {
    clearInterval(timer)
    const lucius = who ? who[dialog.at] === 'Lucius' : dialog.at === replyAt
    const speaker = notes.has(dialog.line) ? 'History' : lucius ? 'Lucius' : who?.[dialog.at] || name
    $('.speaker i').textContent = speaker[0]
    $('.speaker strong').textContent = speaker
    panel.classList.toggle('reply', lucius)
    $('#skipLine').disabled = dialog.last
    const text = dialog.line
    const line = $('#line')
    line.textContent = ''
    const note = $('.factNote')
    note.hidden = !(dialog.last && footnotes.length)
    note.querySelector('span').textContent = footnotes.join(' ')
    if (document.body.classList.contains('still')) line.textContent = text
    else {
      let i = 0
      timer = setInterval(() => {
        line.textContent = text.slice(0, (i += 2))
        if (i >= text.length || !line.isConnected) clearInterval(timer)
      }, 26)
    }
    $('.answers').innerHTML = dialog.last
      ? controls
      : '<button id="nextLine" class="action primary">Next ›</button>'
  }
  panel.onclick = (e) => {
    if (e.target.closest('[data-act],[data-go]')) return
    e.stopPropagation()
    if (e.target.closest('#skipLine')) dialog.skip()
    else if (!dialog.last) dialog.next()
    else return
    paint()
  }
  paint()
}
