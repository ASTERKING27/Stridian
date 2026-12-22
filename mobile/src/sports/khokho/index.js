// Kho-Kho: its icon, its field and where each position plays. The grid and shapes: ../kit.js
import { R, L } from '../kit'

// the eight squares the chasers sit in
const squares = Array.from({ length: 8 }, (_, i) => R(17.5 + i * 9.3, 30.5, 3, 3))

export default {
  icon: 'M4 3v18M20 3v18M2 21h4M18 21h4M7 15l3-3 3 3 3-3M14 9h3v3',
  prims: [
    R(2, 12, 96, 40, 0.7), L(10, 32, 90, 32), R(9, 30.5, 2, 3), R(89, 30.5, 2, 3), L(10, 12, 10, 52),
    L(90, 12, 90, 52), ...squares,
  ],
  pos: { Chaser: [47.1, 32], 'Runner / Dodger': [64, 20] },
}
