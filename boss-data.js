import { seeded } from './foes.js'
export const arena = { type: 'boss', name: 'Cacus · Aventine fire pit', x: -191, z: 308 }
export const mapExtras = [arena]
export function bounty(seed) {
  const roll = seeded(seed)()
  return { gold: 12, item: roll < 0.025 ? 'fulmen' : roll < 0.125 ? 'clinker' : null }
}
