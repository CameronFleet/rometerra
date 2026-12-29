import { consume, spare, healing } from '../../src/game/game.js'
import { carried, equip } from '../../src/player/kit.js'

export function loan(s, id) {
  if (id === 'meal') return s.meal < healing.bread && !spare(s, 'bread')
  return id === 'shield' && !carried(s.kit).includes('parma')
}

// A practice ration belongs to the porter. Apply the real food rules on
// a copy so neither a reserved loaf nor a full stomach spends a stack.
export function practise(s, id, choice, flags) {
  if (id === 'meal' && choice === 'eat') {
    if (s.meal >= healing.bread) {
      flags.ate = false
      return true
    }
    const borrowed = loan(s, id)
    const copy = { ...s, bag: { ...s.bag } }
    if (borrowed) copy.bag.bread = (copy.bag.bread || 0) + 1
    if (!consume(copy, 'bread')) return false
    s.meal = copy.meal
    if (!borrowed) s.bag = copy.bag
    flags.ate = true
  }
  if (id === 'shield') {
    // A banked parma stays in the bank. The porter's shield is worn only
    // for this practice, never recorded as an equipped piece of player kit.
    const kit = { ...s.kit }
    if (loan(s, id)) {
      flags.borrowedShield = true
      flags.equipped = false
    } else {
      if (!equip(kit, 'parma')) return false
      s.kit = kit
      flags.equipped = true
    }
  }
  return true
}
