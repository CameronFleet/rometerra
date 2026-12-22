// The street scene: the new buildings along a lane 5 m wide, with what stands about in it.
const c = [0xe6c08c, 0xd99a7a, 0xf0dcb4, 0xdba858, 0xe9cfa6, 0xd9b38c, 0xf2e2c4], r = [0xffffff, 0xf4e4d8, 0xffffff, 0xeedccc], k = [0xb5402c, 0x2f7f8c, 0xc9922f, 0x7c2f3a]
const N = Math.PI, B = 10.6
const row = (z, yaw, list) => list.map(([of, piece, x, i = 0]) => ({ of, piece, x, z, yaw, tints: [c[i % 7], r[i % 4], k[i % 4]] }))
const p = (piece, x, z, yaw = 0, i = 0) => ({ piece, x, z, yaw, tints: [0xffffff, 0xffffff, k[i % 4]] })
export default {
  r: 46,
  views: [{ from: [0.13, 0.17, 1], aim: [2, 3.4, -4], fit: 21, wide: 52 }],
  kinds: [{ name: 'Down the lane', put: [
    ...[-30, -18, -6, 6, 18, 30].map((x, i) => p(i === 3 ? 'crossing' : 'lane', x, 0)),
    ...row(-B, 0, [['insula', 'balcony', -29, 0], ['horreum', 'grain', -14.5, 2], ['insula', 'row', -1, 3], ['insula', 'row', 11, 1], ['horreum', 'oil', 22.6, 5], ['insula', 'tower', 35, 2]]),
    ...row(B, N, [['horreum', 'oil', -30.5, 1], ['insula', 'leaning', -19.5, 1], ['insula', 'tower', -7, 6], ['horreum', 'grain', 8, 4], ['insula', 'leaning', 20.5, 3], ['insula', 'balcony', 33.5, 5]]),
    p('stallFood', -22, -3.3, 0, 1), p('stallCloth', 5, 3.3, N, 2), p('oxcart', 12, -1.2, 0), p('handcart', -9, 1.5, N), p('amphorae', 16.8, -4.6), p('sacks', -7.4, -4.4), p('fig', 16.6, -9.5), p('cypress', -20.6, -10), p('fig', -13.3, 10), p('bench', 1.2, -3.7), p('crates', 26.2, 4.5, 0.4), p('puteal', 14.4, 6.6), p('bush', -25.2, 9),
  ],
    views: [{ from: [-1, 0.09, 0.02], aim: [2, 4.4, 0], fit: 15, wide: 34 }, { from: [-1, 0.75, 0.5], aim: [0, 2, 0], fit: 42, wide: 74 }, { from: [0.9, 0.2, 0.7], aim: [-14, 3, -5], fit: 17, wide: 40 }, { from: [1, 0.05, 0.1], aim: [0, 3.6, -1], fit: 12, wide: 30 }],
    people: [[-20.5, -1.4, 0.3], [-23, -1.2, 3], [-2, 2.4, 1.6], [3.6, 1.2, 0.4], [6.4, 1.3, -0.4], [9, -2.2, 1.5], [-14.5, -2.6, 3.1], [20, 0.6, -1.5], [24, -3, 3], [-31, 1.4, 1.6], [0, -2.6, -1.4]] }],
}
