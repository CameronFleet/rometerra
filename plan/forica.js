// Public latrines: few, on low ground by a drain. `near` names the landmark or place; the spot itself is found on the plan (level, by a street, clear of houses).
export const wanted = [
  ...['porticus:e', 'porticus:se', 'forumtrajan:sw', 'agrippa:w'].map((q) => ({ piece: 'grand', w: 14, d: 12, near: q })),
  ...['balbus', 'marcellus', 'octavia', 'theatre', 'southmarket', 'emporium', 'constantine', 'caracalla', 'tituspool', 'works'].map((q) => ({ piece: 'plain', w: 10, d: 9, near: q })),
]
export const jars = { count: 18, piece: 'jar', w: 3.6, d: 2.4, note: 'corners of back lanes in the Subura, the Velabrum, the Campus and the river quarter; never on a main street or a hilltop' }
