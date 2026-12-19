import { facts } from './facts.js'
import { conversation } from './stories.js'

const notes = new Set(Object.values(facts).map(([line]) => line))
// names (optional): a speaker per line, for scenes with several voices; 'Lucius' lines show as replies.
export function speak(panel, lines, name, title, choices, side, replyAt = 1, names = null) {
  const dialog = conversation(lines)
  const action = document.createElement('div')
  action.innerHTML = choices
  const controls = [...action.querySelectorAll('button')].map((b) => b.outerHTML).join('')
  panel.className = 'speech ' + side
  panel.innerHTML =
    '<div class="speaker"><i></i><div><small></small><strong></strong></div><button id="skipLine">Skip conversation ›</button></div><p id="line"></p><div class="answers"></div>'
  const $ = (q) => panel.querySelector(q)
  $('.speaker small').textContent = title
  let timer
  function paint() {
    clearInterval(timer)
    const lucius = names ? names[dialog.at] === 'Lucius' : dialog.at === replyAt
    const who = notes.has(dialog.line) ? 'History' : names?.[dialog.at] || (lucius ? 'Lucius' : name)
    $('.speaker i').textContent = who[0]
    $('.speaker strong').textContent = who
    panel.classList.toggle('reply', lucius)
    $('#skipLine').disabled = dialog.last
    const text = dialog.line
    const line = $('#line')
    line.textContent = ''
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
