// Made by tools/landmarks/great.mjs from tools/street/models. Do not edit.
let parts = [{"corners":16,"count":24,"unit":0.0000423139134,"mid":[-8.375,0.347,10.7],"low":[-9.7615,0.347,9.553208],"high":[-6.9885,0.347,11.846792],"data":"ARoA5gAaAObkGgDmABoA5oB1AIoAdQCKinUAigB1AIoAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAH6HpHnph6N5HYejeemHpHnvCab2vgmm9v8Jpva+Cab2rbi4ra24uK2tuLitrbi4rZagoJaWoKCWlqCglpagoJZ6goJ6eoKCenqCgnp6goJ6AAAAAAAAAAAAAAAAAAAAAAAAAAMBAAAAAAMBAAAAAAMBAAAAAAMBAA=="}]
// Handed over once, so the text is not kept beside the arrays made from it.
export const take = () => {
  const p = parts
  parts = null
  return p
}
