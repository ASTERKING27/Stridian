import { useState } from 'react'
import { View } from 'react-native'
import Svg, { Circle, Defs, Ellipse, Line, Path, Pattern, Polygon, Rect } from 'react-native-svg'
import { useTheme } from '../lib/theme'
import { SPORTS } from '../sports'
import { Mono } from '../ui'

const diamond = (x, y, s) => `${x},${y - s} ${x + s},${y} ${x},${y + s} ${x - s},${y}`

/* The pitch with every position marked and the chosen one in ink, labelled.
   `positions` are the sport's position names; `best` is the one to mark; `labelled` the
   ones whose names are written. */
export default function Field({ sport, positions, best, labelled = positions }) {
  const { c } = useTheme()
  const [w, setW] = useState(0)
  const f = SPORTS[sport]
  if (!f) return null
  const S = w / 100
  const h = w * 0.64
  const stroke = { stroke: c.ink2, fill: 'none' }
  // the chosen one is named first; another name is left off if it would cover a mark or a name already placed
  const placed = f.pos ? positions.filter(p => f.pos[p]).map(p => [f.pos[p][0] * S - 7, f.pos[p][1] * S - 7, f.pos[p][0] * S + 7, f.pos[p][1] * S + 7]) : []
  const named = (f.zones ? positions.filter(p => f.zones[p])
    : [best, ...labelled.filter(p => p !== best)].filter(p => positions.includes(p) && f.pos[p])).filter(p => {
    if (f.zones) return true
    const [px, py] = f.pos[p]
    const on = p === best
    const wide = p.length * (on ? 10.5 : 9.5) * 0.68 + (on ? 14 : 2)
    const x0 = px > 66 ? (px - 4.5) * S - wide : (px + 4.5) * S
    const box = [x0, py * S - 10, x0 + wide, py * S + 10]
    if (!on && placed.some(b => box[0] < b[2] && b[0] < box[2] && box[1] < b[3] && b[1] < box[3])) return false
    placed.push(box)
    return true
  })
  return (
    <View onLayout={e => setW(e.nativeEvent.layout.width)} style={{ width: '100%', height: h || 1 }}
          accessible accessibilityLabel={`${sport} pitch, ${best} marked`}>
      {w > 0 && (
        <>
          <Svg width={w} height={h} viewBox="0 0 100 64">
            <Defs>
              <Pattern id="fhatch" width="2.2" height="2.2" patternUnits="userSpaceOnUse" patternTransform="rotate(40)">
                <Line x1="0" y1="0" x2="0" y2="2.2" stroke={c.ink} strokeWidth={0.7} />
              </Pattern>
            </Defs>
            <Rect x={0} y={0} width={100} height={64} fill={c.soft} />
            {f.prims.map((g, i) => {
              const sw = g.sw ?? 0.45
              if (g.t === 'rect') return <Rect key={i} x={g.x} y={g.y} width={g.w} height={g.h} strokeWidth={sw} {...stroke} />
              if (g.t === 'line') return <Line key={i} x1={g.x1} y1={g.y1} x2={g.x2} y2={g.y2} strokeWidth={sw} stroke={c.ink2} />
              if (g.t === 'circle') return <Circle key={i} cx={g.cx} cy={g.cy} r={g.r} strokeWidth={sw} {...stroke} />
              if (g.t === 'ellipse') return <Ellipse key={i} cx={g.cx} cy={g.cy} rx={g.rx} ry={g.ry} strokeWidth={sw} strokeDasharray={g.dash} {...stroke} />
              return <Path key={i} d={g.d} strokeWidth={sw} {...stroke} />
            })}
            {f.zones && positions.filter(p => f.zones[p]).map(p => {
              const [x, y, zw, zh] = f.zones[p]
              const on = p === best
              return <Rect key={p} x={x} y={y} width={zw} height={zh} fill={on ? 'url(#fhatch)' : 'none'} stroke={c.ink}
                           strokeWidth={on ? 0.7 : 0.35} strokeDasharray={on ? undefined : [1.2, 1]} />
            })}
            {f.pos && positions.filter(p => f.pos[p]).map(p => {
              const [x, y] = f.pos[p]
              const on = p === best
              return <Polygon key={p} points={diamond(x, y, on ? 3 : 1.7)} strokeWidth={0.5}
                              fill={on ? c.ink : c.bg} stroke={on ? c.ink : c.ink2} />
            })}
          </Svg>
          {/* every position gets its mark; names only for the ones in the running, and never on top of each other */}
          {named.map(p => {
            const on = p === best
            let x, y, anchor
            if (f.pos) {
              const [px, py] = f.pos[p]
              const right = px > 66
              x = (right ? px - 4.5 : px + 4.5) * S
              y = py * S
              anchor = right ? 'right' : 'left'
            } else {
              const [zx, , zw] = f.zones[p]
              x = (zx + zw / 2) * S
              y = (on ? 32 : 58.5) * S
              anchor = 'center'
            }
            const text = f.pos ? p : p.split(' /')[0]
            return (
              <View key={p} pointerEvents="none"
                    style={{ position: 'absolute', top: y - 10, height: 20, justifyContent: 'center',
                             ...(anchor === 'right' ? { right: w - x } : anchor === 'left' ? { left: x } : { left: x - 80, width: 160, alignItems: 'center' }) }}>
                <View style={on ? { backgroundColor: c.ink, paddingVertical: 4, paddingHorizontal: 7 } : null}>
                  <Mono size={on ? 10.5 : 9.5} color={on ? c.bg : c.ink2} style={{ letterSpacing: 0.6 }}>
                    {on ? text.toUpperCase() : text}
                  </Mono>
                </View>
              </View>
            )
          })}
        </>
      )}
    </View>
  )
}
