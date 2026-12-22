// The street scene: the new buildings along a lane 5 m wide, with what stands about in it.
const c = [0xe6c08c, 0xd99a7a, 0xf0dcb4, 0xdba858, 0xe9cfa6, 0xd9b38c, 0xf2e2c4], r = [0xffffff, 0xf4e4d8, 0xffffff, 0xeedccc], k = [0xb5402c, 0x2f7f8c, 0xc9922f, 0x7c2f3a]
const N = Math.PI, B = 10.6
const row = (z, yaw, list) => list.map(([of, piece, x, i = 0]) => ({ of, piece, x, z, yaw, tints: [c[i % 7], r[i % 4], k[i % 4]] }))
const p = (piece, x, z, yaw = 0, i = 0) => ({ piece, x, z, yaw, tints: [0xffffff, 0xffffff, k[i % 4]] })
export default {
  r: 58,
  views: [{ from: [0.13, 0.17, 1], aim: [2, 3.4, -4], fit: 21, wide: 52 }],
  kinds: [{ name: 'Down the lane', put: [
    ...[-30, -18, -6, 6, 18, 30].map((x, i) => p(i === 3 ? 'crossing' : 'lane', x, 0)),
    ...row(-B, 0, [['insula', 'balcony', -29, 0], ['horreum', 'grain', -14.5, 2], ['insula', 'row', -1, 3], ['insula', 'row', 11, 1], ['horreum', 'oil', 22.6, 5], ['insula', 'tower', 35, 2]]),
    ...row(B, N, [['horreum', 'oil', -30.5, 1], ['insula', 'leaning', -19.5, 1], ['insula', 'tower', -7, 6], ['horreum', 'grain', 8, 4], ['insula', 'leaning', 20.5, 3], ['insula', 'balcony', 33.5, 5]]),
    { of: 'insula', piece: 'tower', x: 50, z: -1, yaw: -N / 2, tints: [c[3], r[0], k[1]] }, { of: 'insula', piece: 'balcony', x: 50.5, z: -16, yaw: -N / 2, tints: [c[4], r[1], k[0]] }, { of: 'insula', piece: 'leaning', x: 50, z: 13, yaw: -N / 2, tints: [c[1], r[2], k[2]] }, { of: 'horreum', piece: 'grain', x: -48, z: 0, yaw: N / 2, tints: [c[5], r[0], k[3]] }, p('pine', 60, 6), p('pine', 63, -9), p('cypress', 41, 8), p('pine', -58, -9),
    p('stallFood', -22, -3.3, 0, 1), p('stallCloth', 5, 3.3, N, 2), p('oxcart', 12, -1.2, 0), p('handcart', -9, 1.5, N), p('amphorae', 16.8, -4.6), p('sacks', -7.4, -4.4), p('fig', 16.6, -9.5), p('cypress', -20.6, -10), p('fig', -13.3, 10), p('bench', 1.2, -3.7), p('crates', 26.2, 4.5, 0.4), p('puteal', 14.4, 6.6), p('bush', -25.2, 9),
  ],
    views: [{ from: [-1, 0.09, 0.02], aim: [2, 4.4, 0], fit: 15, wide: 34 }, { from: [-1, 0.75, 0.5], aim: [0, 2, 0], fit: 42, wide: 74 }, { from: [0.45, 0.02, 1], aim: [-14.5, 3.9, -6], fit: 8.5, wide: 24, fov: 62 }, { from: [1, 0.05, 0.1], aim: [0, 3.6, -1], fit: 12, wide: 30 }],
    people: [[-20.5, -1.4, 0.3], [-23, -1.2, 3], [-2, 2.4, 1.6], [3.6, 1.2, 0.4], [6.4, 1.3, -0.4], [9, -2.2, 1.5], [-14.5, -2.6, 3.1], [20, 0.6, -1.5], [24, -3, 3], [-31, 1.4, 1.6], [0, -2.6, -1.4]] }],
}
