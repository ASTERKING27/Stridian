/* Volleyball: 18 x 9, net at 9, 3 m free zone. The fields and the paint order are explained in ../kit.js. */
import { kitRect, kitLine, kitCircle } from '../kit.js'

export default {
  icon: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM12 12c0-4 2-7 5.2-8.2M12 12c-3.5 2-7 2.3-9 1M12 12c3.5 2 5.4 5 5.7 7.7',
  court: {
    w: 18, h: 9, viewBox: '-3.6 -3.6 25.2 16.2',
    texture: [], textureMode: 'fill',
    fills: [kitRect(6, 0, 6, 9)],
    lines: [kitLine(6, 0, 6, 9), kitLine(12, 0, 12, 9), kitLine(9, 0, 9, 9)],
    dashed: [kitRect(-3, -3, 24, 15)],
    strong: [kitRect(0, 0, 18, 9)],
    marks: [kitCircle(9, -1, 0.12), kitCircle(9, 10, 0.12)],
    key: [kitLine(9, -1, 9, 10)]
  },
  lineup: ['Rotation', 'court'],
  squadView: '-1.4 -1.15 20.8 11.3',
  spots: [
    { pos: 'Outside Hitter', x: 6.6, y: 1.5 },
    { pos: 'Middle Blocker', x: 6.6, y: 4.5 },
    { pos: 'Opposite / Server', x: 6.6, y: 7.5 },
    { pos: 'Setter', x: 2, y: 7.5 },
    { pos: 'Libero', x: 2, y: 1.5 },
    { pos: 'Outside Hitter', x: 2, y: 4.5 }
  ],
}
