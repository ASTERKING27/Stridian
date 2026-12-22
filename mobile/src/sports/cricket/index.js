// Cricket: its icon, its field and where each position plays. The grid and shapes: ../kit.js
import { R, L, E } from '../kit'

export default {
  icon: 'M15 3.8 20.2 9 11 18.2 5.8 13 15 3.8ZM8.4 15.6 3.5 20.5M6.5 8.5a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z',
  prims: [
    E(50, 32, 47, 29), E(50, 32, 28, 18, [1.5, 1.2]), R(40, 30, 20, 4), L(42.5, 29, 42.5, 35),
    L(57.5, 29, 57.5, 35),
  ],
  pos: { 'Opening Batsman': [58, 25], 'Middle-order Batsman': [58, 40], 'Fast Bowler': [22, 32], 'Spin Bowler': [35, 22], Wicketkeeper: [66, 32], 'All-rounder': [46, 44] },
}
