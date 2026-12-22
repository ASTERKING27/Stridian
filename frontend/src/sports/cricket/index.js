/* Cricket: oval rx 70 ry 64, pitch 20.12 x 3.05 between the stumps. The fields and the paint order are explained in ../kit.js. */
import { kitN, kitP, kitRect, kitLine, kitArc, kitEllipse, kitCat } from '../kit.js'

const cx = 70, cy = 64, RX = 70, RY = 64, s1 = cx - 10.06, s2 = cx + 10.06, R = 27.43
function band(y1, y2) { /* horizontal mowing band clipped to the oval */
  const hx = function (y) { const t = 1 - Math.pow((y - cy) / RY, 2); return RX * Math.sqrt(Math.max(0, t)); }
  const a = hx(y1), b = hx(y2), arc = 'A' + RX + ' ' + RY + ' 0 0 1 '
  return 'M' + kitP(cx - a, y1) + 'H' + kitN(cx + a) + arc + kitP(cx + b, y2) + 'H' + kitN(cx - b) + arc + kitP(cx - a, y1) + 'Z'
}
/* 8 m bands every 16 m, one centred on the pitch so the pattern is symmetric about it */
const bands = []; for (let y = cy - 4 - 64; y < 128; y += 16) { const b0 = Math.max(0, y), b1 = Math.min(128, y + 8); if (b1 > b0) bands.push(band(b0, b1)); }
function end(s, dir) { /* creases at one end; dir = +1 for the left end (popping crease towards +x) */
  const pc = s + 1.22 * dir
  return [kitLine(s, cy - 1.32, s, cy + 1.32), kitLine(pc, cy - 1.83, pc, cy + 1.83),
    kitLine(pc, cy - 1.32, pc - 2.44 * dir, cy - 1.32), kitLine(pc, cy + 1.32, pc - 2.44 * dir, cy + 1.32)]
}

export default {
  icon: 'M15 3.8 20.2 9 11 18.2 5.8 13 15 3.8ZM8.4 15.6 3.5 20.5M6.5 8.5a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z',
  court: {
    w: 140, h: 128, viewBox: '-2 -2 144 132',
    texture: bands, textureMode: 'fill',
    fills: [kitRect(s1, cy - 1.525, 20.12, 3.05)],
    lines: kitCat([end(s1, 1), end(s2, -1)]),
    dashed: ['M' + kitP(s1, cy - R) + 'H' + kitN(s2) + kitArc(s2, cy, R, -90, 90, true) + 'H' + kitN(s1) + kitArc(s1, cy, R, 90, 270, true) + 'Z'],
    strong: [kitEllipse(cx, cy, RX, RY)],
    marks: [kitRect(s1 - 0.06, cy - 0.23, 0.12, 0.46), kitRect(s2 - 0.06, cy - 0.23, 0.12, 0.46)],
    key: [kitRect(s1, cy - 1.525, 20.12, 3.05)]
  },
  lineup: ['Batting order', 'field'],
  squadView: '-1 25.4 142 77.2',
  spots: [
    { pos: 'Wicketkeeper', x: 88.5, y: 62.6, lab: 'r' },
    { pos: 'Fast Bowler', x: 33, y: 64 },
    { pos: 'Spin Bowler', x: 50, y: 74 },
    { pos: 'Opening Batsman', x: 79.6, y: 66.4 },
    { pos: 'Middle-order Batsman', x: 60.5, y: 61.4, lab: 't' },
    { pos: 'All-rounder', x: 70, y: 38.5 }
  ],
}
