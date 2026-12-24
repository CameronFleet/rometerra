// How each type does against each man in a free bout, in wins of 100: the average of an average and a clumsy player of
// tests/bout-sim.js, 400 bouts each (4.6 m/s). The words "a hard match" and the advice after a loss come from here, never from
// a guess; tests/bout-types.test.js plays the bouts again and fails if the table is out of date.
export const ODDS = {
  samnite: { samnite: 62, gaul: 75, thracian: 33, murmillo: 67, secutor: 65, retiarius: 40 },
  gaul: { samnite: 34, gaul: 71, thracian: 66, murmillo: 56, secutor: 45, retiarius: 39 },
  thracian: { samnite: 72, gaul: 41, thracian: 63, murmillo: 58, secutor: 45, retiarius: 47 },
  murmillo: { samnite: 58, gaul: 73, thracian: 62, murmillo: 55, secutor: 79, retiarius: 40 },
  secutor: { samnite: 52, gaul: 68, thracian: 44, murmillo: 39, secutor: 47, retiarius: 70 },
  retiarius: { samnite: 60, gaul: 77, thracian: 48, murmillo: 72, secutor: 40, retiarius: 56 },
}
// What the line says of him against that man: 'good', 'even' or 'bad'. HARD and GOOD are the two edges.
export const HARD = 45, GOOD = 59
export const suits = (style, foe) => { const n = ODDS[style]?.[foe]; return n === undefined ? 'even' : n < HARD ? 'bad' : n > GOOD ? 'good' : 'even' }
// Who does best against that man, if that is clearly better than this (15 of 100 more); else nobody.
export const rather = (style, foe) => { const [best, n] = Object.keys(ODDS).map((k) => [k, ODDS[k][foe] || 0]).sort((a, b) => b[1] - a[1])[0]; return n >= (ODDS[style]?.[foe] ?? 50) + 15 ? best : null }
