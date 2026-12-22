/* Football: 105 x 68. The fields and the paint order are explained in ../kit.js. */
import { kitRect, kitLine, kitPoly, kitArc, kitCircle, kitBoth, kitCat } from '../kit.js'

const W = 105, H = 68, cy = 34, pa = Math.acos(5.5 / 9.15) * 180 / Math.PI
const stripes = []; for (let i = 1; i < 10; i += 2) stripes.push(kitRect(i * 10.5, 0, 10.5, H))
const half = d => kitBoth(d, W)

export default {
  icon: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM12 8l3.8 2.8-1.5 4.4H9.7l-1.5-4.4L12 8ZM12 8V3M15.8 10.8l4.4-1.5M14.3 15.2l2.8 3.9M9.7 15.2l-2.8 3.9M8.2 10.8 3.8 9.3',
  court: {
    w: W, h: H, viewBox: '-3 -3 111 74',
    texture: stripes, textureMode: 'fill',
    fills: kitCat([half(kitRect(-2, cy - 3.66, 2, 7.32))]),
    lines: kitCat([
      [kitLine(52.5, 0, 52.5, H)],
      half(kitPoly([[0, cy - 20.16], [16.5, cy - 20.16], [16.5, cy + 20.16], [0, cy + 20.16]])),
      half(kitPoly([[0, cy - 9.16], [5.5, cy - 9.16], [5.5, cy + 9.16], [0, cy + 9.16]])),
      half(kitArc(11, cy, 9.15, -pa, pa)),
      [kitArc(0, 0, 1, 0, 90), kitArc(W, 0, 1, 90, 180), kitArc(W, H, 1, 180, 270), kitArc(0, H, 1, 270, 360)]
    ]),
    strong: kitCat([[kitRect(0, 0, W, H)], half(kitPoly([[0, cy - 3.66], [-2, cy - 3.66], [-2, cy + 3.66], [0, cy + 3.66]]))]),
    marks: [kitCircle(52.5, cy, 0.3), kitCircle(11, cy, 0.3), kitCircle(94, cy, 0.3)],
    key: [kitCircle(52.5, cy, 9.15)]
  },
  lineup: ['Starting XI', 'pitch'],
  squadView: '-3 -3 111 74',
  spots: [
    { pos: 'Goalkeeper', x: 5.5, y: 34 },
    { pos: 'Centre-back', x: 18.5, y: 24.5 }, { pos: 'Centre-back', x: 18.5, y: 43.5 },
    { pos: 'Full-back', x: 26, y: 8.5 }, { pos: 'Full-back', x: 26, y: 59.5 },
    { pos: 'Central Midfielder', x: 37, y: 34 }, { pos: 'Central Midfielder', x: 47, y: 19.5 }, { pos: 'Central Midfielder', x: 47, y: 48.5 },
    { pos: 'Winger', x: 72, y: 9 }, { pos: 'Winger', x: 72, y: 59 },
    { pos: 'Striker', x: 82, y: 34 }
  ],
}
