// The small bath house by the Sacra Via, from outside (tools/street/models/kit-baths.js, kit-view.js). Its rooms are the game's own
// (art.js publicHall and vaults, view.js balneum): while he is in there those are drawn, and this one isn't (kit-view.js bathWalls).
// Nothing here closes any ground.
import { bathOrigin } from '../city/world.js'
export const on = true // false: the old hall again, in and out
const W = 0xffffff
export const places = () => on ? [{
  id: 'baths', name: 'baths', x: bathOrigin.x, z: bathOrigin.z - 10, yaw: 0, colours: [0xfff0d8, W, W], parts: [{ k: 'baths-balneum' }],
  boxes: [
    [0, 11.85, 6.8, 6.1, 0, 6.3], [-8.2, 11.6, 9.6, 5.6, 0, 4.9], [8.2, 11.6, 9.6, 5.6, 0, 4.9], // the way in, the front on each side
    [4.5, 5.2, 17, 7.2, 0, 6.2], [4.5, -2.2, 17, 7.6, 0, 6.8], [4.5, -10.5, 17, 9, 0, 7.8], // the three vaults
    [-8.5, 5.1, 9, 7.4, 0, 5.4], [-8.5, 5.1, 5, 5, 5.4, 7], [-8.5, -1.6, 9, 6, 0, 5.3], // the round rooms
    [-6.3, -10.3, 4.4, 3.5, 0, 3.6], [-5.4, -11.1, 1.5, 1.5, 3.6, 11.4], // the furnace and its chimney
    [-12.8, -13.9, 0.4, 2, 0, 2.2], [-12.8, -7, 0.4, 4.8, 0, 1.6], [-8.5, -14.8, 9, 0.4, 0, 2.3], // the yard's walls
  ],
}] : []
// Where somebody belongs, in the same metres (as in kit-bigbaths.js). He is still drawn with the house.
export const people = [{ id: 'baths-stoke-1', building: 'baths', x: -8.6, z: -6.9, yaw: 2.7, y: 0.04, does: 'stoke', look: { dress: 'tunic', c: 0x7a4a2a }, first: true }] // for work
