// The Music tab: Ambient on top, then every song, a line to each. A tap plays it, another stops it.
import { musicOn, musicVolume, singable, songLength } from './music.js'
const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
const time = (n) => (n ? Math.floor(n / 60) + ':' + String(Math.round(n % 60)).padStart(2, '0') : '')
const PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10.5" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M9.6 7.4L17 12L9.6 16.6Z" fill="currentColor"/></svg>',
  STOP = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11.3" fill="currentColor"/><rect x="8" y="8" width="8" height="8" rx="1" fill="#141e26"/></svg>',
  PLACE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 22Q4.5 13.5 4.5 9.2A7.5 7.5 0 0 1 19.5 9.2Q19.5 13.5 12 22Z" fill="none" stroke="currentColor" stroke-width="1.7"/><circle cx="12" cy="9.3" r="2.6" fill="currentColor"/></svg>',
  BARS = '<i class="mbars" aria-hidden="true"><i></i><i></i><i></i></i>'
// The slider and the switch: here and in Settings.
export const musicPrefs = (s) =>
  '<label>Music <input id="musicVolume" type="range" min="0" max="100" value="' + musicVolume(s) + '" aria-label="Music volume"></label>'
export const musicSwitch = (s) => '<button class="action" data-act="music switch" aria-pressed="' + musicOn(s) + '">Music ' + (musicOn(s) ? 'on' : 'off') + '</button>'
export function musicPage(s, box) {
  const off = !s.sound || !musicOn(s),
    { list, picked, playing, trouble } = box
  const row = (id, icon, title, line, on, end) =>
    '<button class="mr' + (on ? ' on' : '') + '" data-act="music ' + (id ? 'play ' + esc(id) : 'ambient') + '" aria-pressed="' + on + '"' + (off ? ' disabled' : '') + '>' + icon +
    '<span><b>' + esc(title) + '</b><small>' + esc(line) + '</small></span><span class="e">' + end + '</span></button>'
  const here = !picked && playing && list?.find((q) => q.id === playing)
  let html = '<div class="mset">' + musicSwitch(s) + musicPrefs(s) + '</div>'
  if (!s.sound) html += '<p class="mnote">All sound is off. <button class="action" data-act="music sound">Sound on</button></p>'
  html += '<div class="ms">' + row('', PLACE, 'Ambient', here ? 'Now: ' + here.title : 'Follows the place and the moment', !off && !picked, !off && !picked ? (here ? BARS : '') + 'On' : '')
  if (list)
    for (const q of list) {
      if (!singable(q)) continue
      const on = !off && picked === q.id
      html += row(q.id, on ? STOP : PLAY, q.title, on && trouble === q.id ? 'Couldn’t load it. Tap to try again' : q.line || '', on, on && trouble !== q.id ? (playing ? BARS + 'Playing' : 'Loading') : time(songLength(q)))
    }
  return html + '</div>' + (list ? '' : '<p class="mnote">The songs can’t be loaded now.</p>')
}
