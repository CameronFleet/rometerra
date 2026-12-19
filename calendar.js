// M1: the story calendar of 49 BC (spec §3.2). The year is the pre-Julian one:
// 355 days, months of 29 or 31 days (February 28), and the months named as
// Romans named them (Quinctilis and Sextilis, never July and August). A story
// date is a day of the year, 1 = 1 January. Dates are labelled the Roman way,
// counted inclusively back from the Kalends, Nones or Ides. Pure: no DOM.
export const months = [
  ['Ianuarius', 'Ian.', 'January', 29],
  ['Februarius', 'Feb.', 'February', 28],
  ['Martius', 'Mart.', 'March', 31],
  ['Aprilis', 'Apr.', 'April', 29],
  ['Maius', 'Mai.', 'May', 31],
  ['Iunius', 'Iun.', 'June', 29],
  ['Quinctilis', 'Quinct.', 'Quinctilis', 31],
  ['Sextilis', 'Sext.', 'Sextilis', 29],
  ['September', 'Sept.', 'September', 29],
  ['October', 'Oct.', 'October', 31],
  ['November', 'Nov.', 'November', 29],
  ['December', 'Dec.', 'December', 29],
]
export const YEAR_DAYS = months.reduce((a, m) => a + m[3], 0) // 355
// March, May, Quinctilis and October have late Nones (7th) and Ides (15th).
const late = (m) => [2, 4, 6, 9].includes(m)
const roman = (n) => {
  let out = ''
  for (const [v, r] of [[10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']])
    while (n >= v) {
      out += r
      n -= v
    }
  return out
}
// Day of year from month (1-12) and date: day(1, 6) = 6 (6 January).
export function day(month, date) {
  let d = date
  for (let m = 0; m < month - 1; m++) d += months[m][3]
  return d
}
export function monthDate(d) {
  d = Math.max(1, Math.min(YEAR_DAYS, Math.floor(d)))
  let m = 0
  while (d > months[m][3]) d -= months[m++][3]
  return { month: m, date: d }
}
export function romanDate(d) {
  const { month: m, date } = monthDate(d)
  const nones = late(m) ? 7 : 5,
    ides = late(m) ? 15 : 13,
    abbr = months[m][1]
  if (date === 1) return 'Kal. ' + abbr
  if (date === nones) return 'Non. ' + abbr
  if (date === ides) return 'Id. ' + abbr
  const next = months[(m + 1) % 12][1]
  const [target, name, mark] =
    date < nones ? [nones, abbr, 'Non.'] : date < ides ? [ides, abbr, 'Id.'] : [months[m][3] + 1, next, 'Kal.']
  const n = target - date + 1
  return (n === 2 ? 'prid. ' : 'a.d. ' + roman(n) + ' ') + mark + ' ' + name
}
export const englishDate = (d) => {
  const { month, date } = monthDate(d)
  return date + ' ' + months[month][2]
}
// { roman: 'a.d. VIII Id. Ian.', english: '6 January', month: 'Ianuarius' }
export function dateLabel(d) {
  return { roman: romanDate(d), english: englishDate(d), month: months[monthDate(d).month][0] }
}
