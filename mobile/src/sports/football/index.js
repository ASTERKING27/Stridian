// Football: its icon, its field and where each position plays. The grid and shapes: ../kit.js
import { R, L, C } from '../kit'

export default {
  icon: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM12 8l3.8 2.8-1.5 4.4H9.7l-1.5-4.4L12 8ZM12 8V3M15.8 10.8l4.4-1.5M14.3 15.2l2.8 3.9M9.7 15.2l-2.8 3.9M8.2 10.8 3.8 9.3',
  prims: [
    R(2, 2, 96, 60, 0.7), L(50, 2, 50, 62), C(50, 32, 8), R(2, 17, 15, 30), R(83, 17, 15, 30),
    R(2, 25, 5, 14), R(93, 25, 5, 14),
  ],
  pos: { Goalkeeper: [6, 32], 'Centre-back': [21, 32], 'Full-back': [27, 10], 'Central Midfielder': [43, 32], Winger: [73, 9], Striker: [86, 32] },
}
