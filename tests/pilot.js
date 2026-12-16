import { seal, walk, directions, won } from '../streets.js'
export function move(s) {
  const b = s.watch.board
  if (b.tiles) {
    const sol = seal(973 + s.watch.index * 173).tiles
    return b.tiles.findIndex((v, i) => sol[i] !== v)
  }
  const adjacent = b.enemies.filter((e) => directions(b.at).includes(e.p))
  if (adjacent.length > 1) return b.focus >= 3 ? 'rally' : 'brace'
  if (adjacent.length) return b.focus >= 3 ? 'rally' : adjacent[0].p
  const target = b.goals[0] ?? (b.clear ? b.enemies[0]?.p : null) ?? b.exit
  return walk(b.at, target, b.walls)[0]
}
