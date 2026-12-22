/* Kho-Kho: 27 x 16, post lines at 1.5 and 25.5. The fields and the paint order are explained in ../kit.js. */
import { kitRect, kitLine, kitCircle } from '../kit.js'

const W = 27, H = 16, cy = 8, p1 = 1.5, p2 = 25.5, lane = [], sq = [], spots = []
for (let i = 0; i < 8; i++) lane.push(p1 + 2.5 + i * (p2 - p1 - 5) / 7)
const lines = [kitLine(p1, 0, p1, H), kitLine(p2, 0, p2, H), kitLine(p1, cy - 0.15, p2, cy - 0.15), kitLine(p1, cy + 0.15, p2, cy + 0.15)]
lane.forEach(function (c, i) {
  lines.push(kitLine(c - 0.175, 0, c - 0.175, H), kitLine(c + 0.175, 0, c + 0.175, H))
  sq.push(kitRect(c - 0.175, cy - 0.15, 0.35, 0.3))
  /* seated chasers face alternate ways; the label sits on the side they turn their back to */
  spots.push({ pos: 'Chaser', x: Math.round(c * 100) / 100, y: cy, lab: i % 2 ? 'b' : 't' })
})
spots.push({ pos: 'Chaser', x: 1.1, y: 9.3, active: true })
spots.push({ pos: 'Runner / Dodger', x: 11.6, y: 2.4 }, { pos: 'Runner / Dodger', x: 16.6, y: 12.2 }, { pos: 'Runner / Dodger', x: 22.6, y: 2.4 })

export default {
  icon: 'M4 3v18M20 3v18M2 21h4M18 21h4M7 15l3-3 3 3 3-3M14 9h3v3',
  court: {
    w: W, h: H, viewBox: '-1 -1 29 18',
    texture: [], textureMode: 'fill',
    fills: [kitRect(0, 0, p1, H), kitRect(p2, 0, W - p2, H)],
    lines,
    strong: [kitRect(0, 0, W, H)],
    marks: sq,
    key: [kitCircle(p1, cy, 0.15), kitCircle(p2, cy, 0.15)],
    keyMarks: [kitCircle(p1, cy, 0.15), kitCircle(p2, cy, 0.15)]
  },
  lineup: ['Chasing order', 'field'],
  squadView: '-1 -1 29 18',
  spots,
}
