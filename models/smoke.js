import { walls, shop, door, win, pitched, P, lamp } from '../kit/parts.js'
export default { id: 'smoke', kind: 'street', name: 'Smoke', sub: 'test', notes: [{ kind: 'known', text: 'test' }], pieces: { a: { w: 10, d: 12, draw(b) { walls(b, 0, 0, 9, 9, 0, 4, P.plaster, { f: [shop(0, 3)], b: [door(0)], l: [win(0, 2)] }); pitched(b, 0, 0, 9, 9, 4); lamp(b, 0, 2, 5) } } } }
