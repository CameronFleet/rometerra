// The text of a state with every position said as the game itself writes it: on the bigger map a file holds the smaller
// map's metres, with the real ones beside them (mapsave.js). Everything else goes in as it is, so a test can still hand
// restore() something broken. (The bare text of a state has no such marks, and the bigger map would move him.)
import { MAP } from '../src/map/extent.js'
import { saveFile } from '../src/map/mapsave.js'
export function saveText(s) {
  if (MAP.version === 1) return JSON.stringify(s)
  const file = saveFile(s), out = { ...s, x: file.x, z: file.z, maps: file.maps }
  if (Array.isArray(s.ground)) out.ground = s.ground.map((q, i) => ({ ...q, ...(file.ground?.[i]?.id === q?.id && { x: file.ground[i].x, z: file.ground[i].z }) }))
  if (file.watch?.board?.foes) out.watch = { ...s.watch, board: { ...s.watch.board, foes: file.watch.board.foes } }
  return JSON.stringify(out)
}
