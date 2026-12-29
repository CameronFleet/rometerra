import { facts } from '../game/facts.js'
import { conversation } from './stories.js'
import { speakerOf } from '../ui/presentation.js'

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
    '<div class="speaker"><i></i><div><small></small><strong></strong><em class="role"></em></div><button id="skipLine" aria-label="Skip conversation" title="Skip conversation">Skip ›</button></div><p id="line"></p><p class="factNote" hidden><b>History</b> <span></span></p><div class="answers"></div>'
  const $ = (q) => panel.querySelector(q)
  $('.speaker small').textContent = title
  let timer
  function paint() {
    clearInterval(timer)
    const lucius = who ? who[dialog.at] === 'Lucius' : dialog.at === replyAt
    const speaker = notes.has(dialog.line) ? 'History' : lucius ? 'Lucius' : who?.[dialog.at] || name
    // F4: every speaker shows a role; the narrator (Lucius's later account) has no
    // avatar letter but a wax mark, and an italic line.
    const sp = speakerOf(speaker)
    panel.dispatchEvent(new CustomEvent('speaker', { detail: speaker })) // the street camera follows the voices (view.js frameTalk)
    $('.speaker i').textContent = sp.kind === 'narrator' ? '' : (sp.name[0] || '')
    $('.speaker strong').textContent = sp.name
    $('.speaker .role').textContent = sp.role
    $('.speaker .role').hidden = !sp.role
    panel.classList.toggle('reply', lucius)
    panel.classList.toggle('narrator', sp.kind === 'narrator')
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
