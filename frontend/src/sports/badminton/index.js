/* Badminton: 13.4 x 6.1, net at 6.7. The fields and the paint order are explained in ../kit.js. */
import { kitRect, kitLine, kitCircle, kitBoth, kitCat } from '../kit.js'

const W = 13.4, H = 6.1, n = 6.7
const half = d => kitBoth(d, W)

export default {
  icon: 'M9 17h6v1.5a3 3 0 0 1-6 0V17ZM9 17 5 4M15 17l4-13M12 17V4M5 4h14M6.7 9.5h10.6',
  court: {
    w: W, h: H, viewBox: '-0.8 -0.9 15 7.9',
    texture: [], textureMode: 'fill',
    fills: [kitRect(n - 1.98, 0, 3.96, H)],
    lines: kitCat([
      [kitLine(0, 0.46, W, 0.46), kitLine(0, H - 0.46, W, H - 0.46)],
      half(kitLine(n - 1.98, 0, n - 1.98, H)),
      half(kitLine(0.76, 0, 0.76, H)),
      half(kitLine(0, H / 2, n - 1.98, H / 2))
    ]),
    strong: [kitRect(0, 0, W, H)],
    marks: [kitCircle(n, 0, 0.07), kitCircle(n, H, 0.07)],
    key: [kitLine(n, -0.2, n, H + 0.2)]
  },
  lineup: ['Playing styles', 'court'],
  squadView: '-0.8 -0.9 15 7.9',
  spots: [
    { pos: 'Attacking / Power player', x: 5.8, y: 1.5, lab: 'l' },
    { pos: 'All-court / Balanced', x: 3.4, y: 3.1 },
    { pos: 'Defensive / Counter player', x: 0.5, y: 5, lab: 'r' }
  ],
}
