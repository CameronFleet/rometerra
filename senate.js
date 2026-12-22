// When the Senate sits, by the story's own days of 49 BC (calendar.js). Pure: no DOM.
// 5 to 7 January: the debate on Caesar's letter ended on the 7th in the Senate's last resort (Caesar, Civil War 1.5), and
// Lucius carries the consul's good omens for that sitting (The Birds Will Not Be Hurried) and copies its decree the same
// afternoon (Seven Copies). From the 8th it met outside the walls, for Pompey's sake (1.6), and on the 17th most fled Rome.
export const SITTINGS = [7]
export const sitting = (s) => SITTINGS.includes(s?.calendar)
// How full the benches of the Curia are, 0 to 1.
export const senators = (s) => (sitting(s) ? 1 : 0.14)
