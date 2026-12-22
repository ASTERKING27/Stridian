// Tennis: its icon, its field and where each position plays. The grid and shapes: ../kit.js
import { R, L } from '../kit'

export default {
  icon: 'M14 15a6 6 0 1 0 0-12 6 6 0 0 0 0 12ZM9.8 13.2 3.5 19.5M11 6.5l6 5M11 11l5.5-5M19.5 21a1.8 1.8 0 1 0 0-3.6 1.8 1.8 0 0 0 0 3.6Z',
  prims: [
    R(2, 10, 96, 44, 0.7), L(2, 15, 98, 15), L(2, 49, 98, 49), L(50, 7, 50, 57, 1.2),
    L(27, 15, 27, 49), L(73, 15, 73, 49), L(27, 32, 73, 32),
  ],
  zones: { 'Attacking / Power player': [34, 10, 16, 44], 'All-court / Balanced': [14, 10, 20, 44], 'Defensive / Counter player': [2, 10, 12, 44] },
}
