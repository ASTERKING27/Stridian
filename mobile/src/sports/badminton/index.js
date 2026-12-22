// Badminton: its icon, its field and where each position plays. The grid and shapes: ../kit.js
import { R, L } from '../kit'

export default {
  icon: 'M9 17h6v1.5a3 3 0 0 1-6 0V17ZM9 17 5 4M15 17l4-13M12 17V4M5 4h14M6.7 9.5h10.6',
  prims: [
    R(2, 10, 96, 44, 0.7), L(50, 7, 50, 57, 1.2), L(39, 10, 39, 54), L(61, 10, 61, 54),
    L(6, 10, 6, 54), L(94, 10, 94, 54), L(2, 13.5, 98, 13.5), L(2, 50.5, 98, 50.5), L(6, 32, 39, 32),
    L(61, 32, 94, 32),
  ],
  zones: { 'Attacking / Power player': [38, 10, 12, 44], 'All-court / Balanced': [18, 10, 20, 44], 'Defensive / Counter player': [2, 10, 16, 44] },
}
