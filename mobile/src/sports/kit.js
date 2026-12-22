// What the sports' folders are written with: the shapes of the pitches and courts, landscape
// on a 100 × 64 grid (design: Results.tpl.html). `pos` says where each position plays;
// racket sports mark a zone (x, y, width, height) instead of a spot.
export const R = (x, y, w, h, sw) => ({ t: 'rect', x, y, w, h, sw })
export const L = (x1, y1, x2, y2, sw) => ({ t: 'line', x1, y1, x2, y2, sw })
export const C = (cx, cy, r) => ({ t: 'circle', cx, cy, r })
export const E = (cx, cy, rx, ry, dash) => ({ t: 'ellipse', cx, cy, rx, ry, dash })
export const P = d => ({ t: 'path', d })
