// Basketball: its icon, its field and where each position plays. The grid and shapes: ../kit.js
import { R, L, C, P } from '../kit'

export default {
  icon: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM3 12h18M12 3v18M5.6 5.6c2.4 2.4 2.4 10.4 0 12.8M18.4 5.6c-2.4 2.4-2.4 10.4 0 12.8',
  prims: [
    R(2, 2, 96, 60, 0.7), C(90, 32, 1.6), L(93, 28, 93, 36, 0.7), R(74, 24, 24, 16), C(74, 32, 6),
    P('M98 8H88A24 24 0 0 0 88 56H98'), P('M2 26A6 6 0 0 1 2 38'),
  ],
  pos: { 'Point Guard': [38, 32], 'Shooting Guard': [60, 9], 'Small Forward': [58, 55], 'Power Forward': [80, 50], Centre: [84, 20] },
}
