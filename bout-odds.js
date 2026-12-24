// How each type does against each man in a free bout, in wins of 100: the average of an average and a clumsy player of
// tests/bout-sim.js, 400 bouts each (4.6 m/s). The words "a hard match" and the advice after a loss come from here, never from
// a guess; tests/bout-types.test.js plays the bouts again and fails if the table is out of date.
export const ODDS = {
  samnite: { samnite: 53, gaul: 85, thracian: 41, murmillo: 58, secutor: 60, retiarius: 42 },
  gaul: { samnite: 38, gaul: 76, thracian: 66, murmillo: 53, secutor: 61, retiarius: 43 },
  thracian: { samnite: 64, gaul: 38, thracian: 58, murmillo: 57, secutor: 45, retiarius: 43 },
  murmillo: { samnite: 47, gaul: 67, thracian: 60, murmillo: 48, secutor: 76, retiarius: 44 },
  secutor: { samnite: 53, gaul: 58, thracian: 51, murmillo: 42, secutor: 56, retiarius: 66 },
  retiarius: { samnite: 55, gaul: 71, thracian: 49, murmillo: 72, secutor: 44, retiarius: 49 },
}
// What the line says of him against that man: 'good', 'even' or 'bad'. HARD and GOOD are the two edges.
export const HARD = 45, GOOD = 62
export const suits = (style, foe) => { const n = ODDS[style]?.[foe]; return n === undefined ? 'even' : n < HARD ? 'bad' : n > GOOD ? 'good' : 'even' }
// Who does best against that man, if that is clearly better than this (15 of 100 more); else nobody.
export const rather = (style, foe) => { const [best, n] = Object.keys(ODDS).map((k) => [k, ODDS[k][foe] || 0]).sort((a, b) => b[1] - a[1])[0]; return n >= (ODDS[style]?.[foe] ?? 50) + 15 ? best : null }
