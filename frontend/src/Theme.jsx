import { useEffect, useId, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { calm } from './fx'
import Icon from './Icon'

/* Two looks, Floodlit (dark) and Daylight (light), and a choice of accents. Each is an
   attribute on <html> that styles.css gives its own values. The choice is a per-browser
   convenience, kept in localStorage; index.html reads it too, to paint the right look
   first. */
export const LOOKS = [
  { key: 'floodlit', name: 'Floodlit', note: 'Graphite, for the evening session' },
  { key: 'daylight', name: 'Daylight', note: 'Chalk, for the morning one' },
  { key: 'system', name: 'Auto', note: 'Follows your device' },
]
// a family a line, each from its brightest to its quietest; styles.css has the colours
const ACCENTS = [
  'Volt', 'Lime', 'Pear', 'Fern', 'Pistachio', 'Sage',
  'Mint', 'Emerald', 'Jade', 'Peacock', 'Seafoam', 'Eucalyptus',
  'Aqua', 'Sky', 'Azure', 'Cornflower', 'Ice', 'Steel',
  'Periwinkle', 'Iris', 'Violet', 'Lavender', 'Orchid', 'Mauve',
  'Fuchsia', 'Rose', 'Blush', 'Coral', 'Peach', 'Rosewood',
  'Marigold', 'Gold', 'Butter', 'Brass', 'Sand', 'Clay',
]
const KEY = 'stridian.look'
const ACCENT_KEY = 'stridian.accent'
const OLD = { neon: 'floodlit', dark: 'floodlit', light: 'daylight' }   // looks this site used to have

const root = document.documentElement
const prefersLight = () => window.matchMedia?.('(prefers-color-scheme: light)').matches
const themeOf = look => (look === 'daylight' || (look === 'system' && prefersLight()) ? 'daylight' : 'floodlit')

function apply(look) {
  const theme = themeOf(look)
  root.setAttribute('data-theme', theme)
  // the bar a phone's browser draws above the page
  document.querySelector('meta[name="theme-color"]').content = theme === 'daylight' ? '#EEEEEA' : '#0B0C0D'
  try { localStorage.setItem(KEY, look) } catch { /* private mode */ }
}

const accentNow = () => ACCENTS.find(name => name.toLowerCase() === root.dataset.accent) ?? 'Volt'
if (accentNow() === 'Volt') delete root.dataset.accent      // Volt itself, or one this site used to have

function applyAccent(name) {
  const key = name.toLowerCase()
  if (name === 'Volt') delete root.dataset.accent
  else root.dataset.accent = key
  try { localStorage.setItem(ACCENT_KEY, key) } catch { /* private mode */ }
}

export function useLook() {
  const [look, setLook] = useState(() => {
    let saved = null
    try { saved = localStorage.getItem(KEY) } catch { /* private mode */ }
    saved = OLD[saved] ?? saved
    return LOOKS.some(l => l.key === saved) ? saved : 'floodlit'
  })
  useEffect(() => {
    apply(look)
    if (look !== 'system') return undefined
    const mq = window.matchMedia('(prefers-color-scheme: light)')
    const follow = () => apply('system')
    mq.addEventListener('change', follow)
    return () => mq.removeEventListener('change', follow)
  }, [look])

  /* A new look spreads out in a circle from `at` (the picker), where the browser can
     animate a whole-page change; elsewhere, or with reduced motion, it just changes. */
  const change = (next, at) => {
    const swap = () => { apply(next); setLook(next) }
    if (!document.startViewTransition || calm() || themeOf(next) === themeOf(look)) { swap(); return }
    root.style.setProperty('--vt-x', `${Math.round(at?.x ?? innerWidth / 2)}px`)
    root.style.setProperty('--vt-y', `${Math.round(at?.y ?? 0)}px`)
    const t = document.startViewTransition(() => flushSync(swap))
    t.ready.catch(() => {})     // cut short by another change: not an error
  }
  return [look, change]
}

export function LookPicker({ look, onLook }) {
  const [open, setOpen] = useState(false)
  const box = useRef(null)
  const trigger = useRef(null)
  const menu = useId()

  useEffect(() => {
    if (!open) return undefined
    const close = e => { if (!box.current?.contains(e.target)) setOpen(false) }
    const esc = e => { if (e.key === 'Escape') { setOpen(false); trigger.current?.focus() } }
    document.addEventListener('pointerdown', close)
    document.addEventListener('keydown', esc)
    return () => { document.removeEventListener('pointerdown', close); document.removeEventListener('keydown', esc) }
  }, [open])

  const current = LOOKS.find(l => l.key === look) ?? LOOKS[0]
  // a disclosure: the button opens the looks and the accents, Tab moves through them
  return (
    <div className="lookpick" ref={box}>
      <button ref={trigger} className="iconbtn" aria-expanded={open} aria-controls={menu}
              aria-label={`Look: ${current.name}. Change it.`} title={`Look: ${current.name}`}
              onClick={() => setOpen(o => !o)}>
        <Icon name="contrast" size={16} />
      </button>
      {open && (
        <div className="lookmenu" id={menu} role="group" aria-label="Choose a look">
          <div className="lookmenu-head" aria-hidden="true">Look</div>
          {LOOKS.map(l => (
            <button key={l.key} aria-pressed={l.key === look}
                    onClick={() => {
                      const r = box.current.getBoundingClientRect()
                      setOpen(false)
                      trigger.current?.focus()
                      if (l.key !== look) onLook(l.key, { x: r.left + r.width / 2, y: r.top + r.height / 2 })
                    }}>
              <span className={`swatch ${l.key}`} aria-hidden="true"><i /><i /></span>
              <span><b>{l.name}</b><small>{l.note}</small></span>
            </button>
          ))}
          <Accents />
        </div>
      )}
    </div>
  )
}

/* Radio buttons, so the arrow keys try one colour after another on the page itself. Each
   takes its own colour from the same rule in styles.css that gives it to the page. */
function Accents() {
  const [accent, setAccent] = useState(accentNow)
  const group = useId()
  return (
    <>
      <div className="lookmenu-head" aria-hidden="true">Accent<span>{accent}</span></div>
      <div className="accents" role="radiogroup" aria-label="Accent colour">
        {ACCENTS.map(name => (
          <input key={name} type="radio" name={group} data-accent={name.toLowerCase()} aria-label={name} title={name}
                 checked={name === accent} onChange={() => { applyAccent(name); setAccent(name) }} />
        ))}
      </div>
    </>
  )
}
