/* Basketball (FIBA): 28 x 15. The fields and the paint order are explained in ../kit.js. */
import { kitN, kitRect, kitLine, kitPoly, kitArc, kitCircle, kitDeg, kitBoth, kitCat } from '../kit.js'

const W = 28, H = 15, cy = 7.5, bx = 1.575, t3 = kitDeg(Math.asin(6.6 / 6.75)), x3 = bx + 6.75 * Math.cos(t3 * Math.PI / 180)
const boards = []; for (let y = 0.5; y < H; y += 0.5) boards.push(kitLine(0, y, W, y))
const half = d => kitBoth(d, W)

export default {
  icon: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM3 12h18M12 3v18M5.6 5.6c2.4 2.4 2.4 10.4 0 12.8M18.4 5.6c-2.4 2.4-2.4 10.4 0 12.8',
  court: {
    w: W, h: H, viewBox: '-1 -1 30 17',
    texture: boards, textureMode: 'line',
    fills: half(kitRect(0, cy - 2.45, 5.8, 4.9)),
    lines: kitCat([
      [kitLine(14, 0, 14, H), kitCircle(14, cy, 1.8)],
      half(kitPoly([[0, cy - 2.45], [5.8, cy - 2.45], [5.8, cy + 2.45], [0, cy + 2.45]])),
      half(kitArc(5.8, cy, 1.8, -90, 90)),
      half('M0 0.9H' + kitN(x3) + kitArc(bx, cy, 6.75, -t3, t3, true) + 'H0'),
      half('M1.2 6.25H' + kitN(bx) + kitArc(bx, cy, 1.25, -90, 90, true) + 'H1.2')
    ]),
    dashed: half(kitArc(5.8, cy, 1.8, 90, 270)),
    strong: kitCat([[kitRect(0, 0, W, H)], half(kitLine(1.2, cy - 0.9, 1.2, cy + 0.9)), half(kitLine(1.2, cy, bx - 0.225, cy))]),
    marks: [],
    key: half(kitCircle(bx, cy, 0.225))
  },
  lineup: ['Starting five', 'court'],
  squadView: '-1 -1 30 17',
  spots: [ /* half-court set at the right-hand basket: the squad attacks left to right */
    { pos: 'Point Guard', x: 18.3, y: 7.5 },
    { pos: 'Shooting Guard', x: 20.1, y: 2 },
    { pos: 'Small Forward', x: 20.7, y: 12.9, lab: 't' },
    { pos: 'Power Forward', x: 25.7, y: 4.2, lab: 't' },
    { pos: 'Centre', x: 25.7, y: 10.8 }
  ],
}
