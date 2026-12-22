/* Tennis: 23.77 x 10.97, net at 11.885. The fields and the paint order are explained in ../kit.js. */
import { kitRect, kitLine, kitCircle } from '../kit.js'

const W = 23.77, H = 10.97, n = W / 2, s = 1.37, sv = 6.4

export default {
  icon: 'M14 15a6 6 0 1 0 0-12 6 6 0 0 0 0 12ZM9.8 13.2 3.5 19.5M11 6.5l6 5M11 11l5.5-5M19.5 21a1.8 1.8 0 1 0 0-3.6 1.8 1.8 0 0 0 0 3.6Z',
  court: {
    w: W, h: H, viewBox: '-1.5 -1.6 26.77 14.17',
    texture: [], textureMode: 'fill',
    fills: [kitRect(n - sv, s, 2 * sv, H - 2 * s)],
    lines: [kitLine(0, s, W, s), kitLine(0, H - s, W, H - s),
      kitLine(n - sv, s, n - sv, H - s), kitLine(n + sv, s, n + sv, H - s),
      kitLine(n - sv, H / 2, n + sv, H / 2),
      kitLine(0, H / 2, 0.1, H / 2), kitLine(W, H / 2, W - 0.1, H / 2)],
    strong: [kitRect(0, 0, W, H)],
    marks: [kitCircle(n, -0.914, 0.08), kitCircle(n, H + 0.914, 0.08)],
    key: [kitLine(n, -0.914, n, H + 0.914)]
  },
  lineup: ['Playing styles', 'court'],
  squadView: '-1.5 -1.6 26.77 14.17',
  spots: [
    { pos: 'Attacking / Power player', x: 9.8, y: 2.4, lab: 'l' },
    { pos: 'All-court / Balanced', x: 5.4, y: 5.5 },
    { pos: 'Defensive / Counter player', x: 0.3, y: 8.9, lab: 'r' }
  ],
}
