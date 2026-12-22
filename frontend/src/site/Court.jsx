import { useLayoutEffect, useMemo, useRef } from 'react'
import { calm } from '../fx'
import { SPORTKIT } from '../sports'
import { kitLayers } from '../sports/kit'

/* A sport's court, drawn to scale from the sport kit, the lines chalked in whenever the
   sport changes. `spots` marks where each position plays; `players` (one per kit spot,
   null for an open one) puts names on them instead. `full` shows the whole ground rather
   than the part the squad stands on. `pace` stretches the chalking-in and `delay` holds it
   back, for a page that is still arriving. The browser's own animations do the drawing, so
   the signed-in pages with a court don't download the home page's motion library. */
export default function Court({ sport, spots = false, players, full = false, onSpot, pace = 1, delay = 0 }) {
  const kit = SPORTKIT[sport]
  const box = useRef(null)
  const layers = useMemo(() => (kit ? kitLayers(kit) : []), [kit])
  const vb = ((full ? kit?.court.viewBox : kit?.squadView) ?? '0 0 1 1').split(' ').map(Number)

  useLayoutEffect(() => {
    if (!kit || calm()) return undefined
    const moves = []
    // `from(el, i)` is where each one starts, `wait(i)` and `time` are seconds
    const enter = (selector, from, time, wait, easing) => box.current.querySelectorAll(selector).forEach((el, i) =>
      moves.push(el.animate({ ...from(el), offset: 0 },
        { duration: time * 1000, delay: (delay + wait(i)) * 1000, easing, fill: 'backwards' })))
    const ppu = box.current.clientWidth / vb[2]          // screen pixels per metre: the strokes don't scale
    enter('.kl, .ks, .kk', p => {
      const len = p.getTotalLength() * ppu + 2
      return { strokeDasharray: [len, len], strokeDashoffset: [len, 0] }
    }, 0.85 * pace, i => Math.min(0.5, i * 0.02) * pace, 'cubic-bezier(.65, 0, .15, 1)')
    enter('.kt, .ktl, .kf, .kd, .km, .kkm', () => ({ opacity: 0 }), 0.6 * pace, () => 0.35 * pace, 'ease-out')
    enter('.spot', () => ({ opacity: 0, transform: 'scale(.5)' }), 0.45, i => 0.5 * pace + i * 0.035, 'cubic-bezier(.34, 1.56, .64, 1)')
    return () => moves.forEach(m => m.cancel())
  }, [sport]) // eslint-disable-line react-hooks/exhaustive-deps

  if (!kit) return null
  const marks = players ?? (spots ? kit.spots.map(s => ({ pos: s.pos })) : [])
  const order = [...new Set(kit.spots.map(s => s.pos))]      // each position's number, for a key under a small drawing
  return (
    <div className="court" ref={box} style={{ aspectRatio: `${vb[2]} / ${vb[3]}`, '--aspect': vb[2] / vb[3] }}>
      <svg viewBox={vb.join(' ')} fill="none" aria-hidden="true">
        {layers.map((l, i) => <path key={i} className={l.c} d={l.d} vectorEffect="non-scaling-stroke" />)}
      </svg>
      {marks.map((m, i) => {
        const s = kit.spots[i]
        if (!s) return null
        const open = players && !m?.name
        const Tag = onSpot ? 'button' : 'span'
        return (
          <Tag key={i} className={`spot lab-${s.lab ?? 'b'}${open ? ' open' : ''}${s.active ? ' active' : ''}`}
               data-n={order.indexOf(s.pos) + 1}
               style={{ left: `${((s.x - vb[0]) / vb[2]) * 100}%`, top: `${((s.y - vb[1]) / vb[3]) * 100}%` }}
               {...(onSpot && { type: 'button', onClick: () => onSpot(m, s) })}>
            <i />
            <span>
              {players && <b>{m?.name ?? 'Open'}</b>}
              <small>{s.pos}</small>
            </span>
          </Tag>
        )
      })}
    </div>
  )
}
