/* What the sports' folders are written with. Each sport has its own (football/, cricket/, ...),
   and its index.js holds everything the website draws for it:
     icon       its glyph
     court      drawn to its official proportions, in metres, the long axis horizontal and the
                origin at the top-left corner of the playing area (cricket: of the boundary
                oval's bounding box). Every shape is a path; circles are arc pairs
     squadView  the part of the court shown when the squad is on it
     spots      where each position plays: { pos (the exact name in backend/sports/<sport>/
                tests.py), x, y (metres), lab: label side b|t|l|r (default b), active: the one
                active chaser }. Every squad attacks left to right
     lineup     what the dashboard calls the list of players, and the ground they are on
   Paint order and tokens (the CSS classes from kitLayers, coloured in site/court.css):
     texture  kt / ktl  fill or 1px line in --court-fill (faint pattern)
     fills    kf        fill --court-fill (zones, keys, boxes)
     lines    kl        1px stroke --court
     dashed   kd        1px dashed stroke --court
     strong   ks        1.25px stroke --court-strong (boundary, net, frames)
     marks    km        fill --court-strong (spots, stumps, posts, crossing squares)
     key      kk / kkm  the ONE signature element, 1.5px stroke (and fill) --court-key */
export function kitN(v) { const r = Math.round(v * 100) / 100; return String(r === 0 ? 0 : r); }
export function kitP(x, y) { return kitN(x) + ' ' + kitN(y); }
export function kitRect(x, y, w, h) { return 'M' + kitP(x, y) + 'H' + kitN(x + w) + 'V' + kitN(y + h) + 'H' + kitN(x) + 'Z'; }
export function kitLine(x1, y1, x2, y2) { return 'M' + kitP(x1, y1) + 'L' + kitP(x2, y2); }
export function kitPoly(pts, close) { return pts.map(function (p, i) { return (i ? 'L' : 'M') + kitP(p[0], p[1]); }).join('') + (close ? 'Z' : ''); }
function kitPt(cx, cy, r, deg) { const t = deg * Math.PI / 180; return [cx + r * Math.cos(t), cy + r * Math.sin(t)]; }
/* Arc from angle a0 to a1 in degrees (0 = +x, positive = clockwise on screen). cont = continue the current subpath (no M). */
export function kitArc(cx, cy, r, a0, a1, cont) {
  const p0 = kitPt(cx, cy, r, a0), p1 = kitPt(cx, cy, r, a1)
  return (cont ? '' : 'M' + kitP(p0[0], p0[1])) + 'A' + kitN(r) + ' ' + kitN(r) + ' 0 ' + (Math.abs(a1 - a0) > 180 ? 1 : 0) + ' ' + (a1 > a0 ? 1 : 0) + ' ' + kitP(p1[0], p1[1])
}
/* Circles and ellipses take their radius from the ROUNDED endpoints (floored to 3 decimals) so each half
   is an exact semicircle; a radius rounded on its own can bulge small circles into ovals. */
function kitHalf(v) { return String(Math.floor(v * 1000 + 1e-6) / 1000); }
export function kitCircle(cx, cy, r) {
  const x0 = +kitN(cx - r), x1 = +kitN(cx + r), y = +kitN(cy), h = kitHalf((x1 - x0) / 2), a = 'A' + h + ' ' + h + ' 0 1 0 '
  return 'M' + kitP(x0, y) + a + kitP(x1, y) + a + kitP(x0, y) + 'Z'
}
export function kitEllipse(cx, cy, rx, ry, rot) {
  const t = (rot || 0) * Math.PI / 180, dx = rx * Math.cos(t), dy = rx * Math.sin(t)
  const x0 = +kitN(cx - dx), y0 = +kitN(cy - dy), x1 = +kitN(cx + dx), y1 = +kitN(cy + dy), k = Math.hypot(x1 - x0, y1 - y0) / 2 / rx
  const a = 'A' + kitHalf(rx * k) + ' ' + kitHalf(ry * k) + ' ' + kitN(rot || 0) + ' 1 0 '
  return 'M' + kitP(x0, y0) + a + kitP(x1, y1) + a + kitP(x0, y0) + 'Z'
}
export function kitDeg(rad) { return rad * 180 / Math.PI; }
function kitMirror(d, w) { /* mirror an absolute M/L/H/V/A/Z path across x = w/2 */
  return d.replace(/([MLHVAZ])([^MLHVAZ]*)/g, function (m, c, a) {
    const n = a.trim() ? a.trim().split(/[\s,]+/).map(Number) : []
    if (c === 'M' || c === 'L') return c + kitP(w - n[0], n[1])
    if (c === 'H') return c + kitN(w - n[0])
    if (c === 'A') return c + n[0] + ' ' + n[1] + ' ' + kitN(n[2] ? -n[2] : 0) + ' ' + n[3] + ' ' + (1 - n[4]) + ' ' + kitP(w - n[5], n[6])
    return c + a.trim()
  })
}
export function kitBoth(d, w) { return [d, kitMirror(d, w)]; }
export function kitCat(a) { return [].concat.apply([], a); }
/* Paint-ordered layer list for one sport: [{ d, c }] where c is the CSS class above. */
export function kitLayers(k) {
  const c = k.court, out = []
  function add(list, cls) { (list || []).forEach(function (d) { out.push({ d: d, c: cls }); }); }
  add(c.texture, c.textureMode === 'line' ? 'ktl' : 'kt'); add(c.fills, 'kf'); add(c.lines, 'kl'); add(c.dashed, 'kd')
  add(c.strong, 'ks'); add(c.marks, 'km'); add(c.key, 'kk'); add(c.keyMarks, 'kkm')
  return out
}
