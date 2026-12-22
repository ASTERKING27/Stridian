// Volleyball: its icon, its field and where each position plays. The grid and shapes: ../kit.js
import { R, L } from '../kit'

export default {
  icon: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM12 12c0-4 2-7 5.2-8.2M12 12c-3.5 2-7 2.3-9 1M12 12c3.5 2 5.4 5 5.7 7.7',
  prims: [
    R(2, 8, 96, 48, 0.7), L(50, 5, 50, 59, 1.2), L(34, 8, 34, 56), L(66, 8, 66, 56),
  ],
  pos: { Setter: [44, 18], Libero: [12, 32], 'Outside Hitter': [42, 48], 'Middle Blocker': [45, 33], 'Opposite / Server': [22, 14] },
}
