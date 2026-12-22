// Things on the map by 60 m square, so that whatever is done every frame looks at those round a place and not at all six
// thousand. One lookup for everybody: the houses' batch (town-batch.js), their boards and shopkeepers (houses-view.js) and
// the fading of what stands before Lucius (view.js). Pure.
export const SQUARE = 60
const MOVE = 12 // a list holds until its middle has moved this far; it reaches that much further to make up for it
export class Squares {
  constructor(all = []) {
    this.all = all
    this.grid = new Map()
    this.lists = new Map()
    for (const o of all) this.add(o)
  }
  add(o) {
    const k = Math.floor(o.x / SQUARE) * 4096 + Math.floor(o.z / SQUARE)
    if (!this.grid.has(k)) this.grid.set(k, [])
    this.grid.get(k).push(o)
  }
  // Everything within r of (x, z), and a little more. The same list object comes back until it would be another list.
  // who: each asker's own name, so that two places looked at in turn do not undo each other's list.
  near(x, z, r, who = '') {
    const was = this.lists.get(who)
    if (was && r <= was.r && r > was.r - 60 && Math.abs(x - was.x) < MOVE && Math.abs(z - was.z) < MOVE) return was.list
    const list = [], far = r + 20 + MOVE * 1.5, R = far * far
    for (let i = Math.floor((x - far) / SQUARE); i <= Math.floor((x + far) / SQUARE); i++)
      for (let j = Math.floor((z - far) / SQUARE); j <= Math.floor((z + far) / SQUARE); j++)
        for (const o of this.grid.get(i * 4096 + j) || []) if ((o.x - x) ** 2 + (o.z - z) ** 2 < R) list.push(o)
    this.lists.set(who, { x, z, r: r + 20, list })
    return list
  }
}
