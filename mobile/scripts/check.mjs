import assert from 'node:assert'
import { register } from 'node:module'
import { measure } from '../src/lib/pose.js'
import { check, parseValue, rangeOf } from '../src/lib/entry.js'
import { changes, shares, toDraft, unfinished } from '../src/lib/weights.js'
import { mergeReading } from '../src/lib/cards.js'
import { dur, formatValue } from '../src/lib/format.js'
import { blankCardHtml, printedSquad } from '../src/lib/blankCard.js'
import { PATTERNS, PRIM, launchWave, levels, onOff, waveform } from '../src/lib/patterns.js'

/* The app's pure logic, checked without a phone:  node scripts/check.mjs  (Node 22+). */

// --- pose: a side-on countermovement jump, frame by frame
const J = [0, 11, 12, 13, 14, 15, 16, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32]
// a side-on countermovement jump: stand, squat (hips drop, knee bends), fly (hips rise), land
const frame = (hipY, kneeBend, lift) => {
  const pts = {}
  for (const j of J) pts[j] = [0.5, 0.5]
  const hip = [0.5, hipY], knee = [0.5 + kneeBend, hipY + 0.2 - lift * 0], ankle = [0.5, 0.9 - lift]
  Object.assign(pts, { 0: [0.5, hipY - 0.35], 11: [0.5, hipY - 0.28], 12: [0.5, hipY - 0.28], 23: hip, 24: hip,
    25: [0.5 + kneeBend, (hipY + 0.9 - lift) / 2], 26: [0.5 + kneeBend, (hipY + 0.9 - lift) / 2], 27: ankle, 28: ankle })
  return J.flatMap(j => pts[j])
}
const seq = [...Array(10).fill(0).map(() => frame(0.5, 0, 0)),
  frame(0.55, 0.05, 0), frame(0.6, 0.1, 0), frame(0.65, 0.15, 0), frame(0.6, 0.1, 0), frame(0.5, 0.02, 0),
  frame(0.4, 0, 0.1), frame(0.32, 0, 0.18), frame(0.4, 0, 0.1), frame(0.5, 0, 0), null, frame(0.5, 0, 0)]
const m = measure({ fps: 10, aspect: 1, near: 'left', frames: seq })
assert.equal(m.frames.length, 21)
assert.equal(m.knee[0], 180)                                   // standing straight
assert.ok(m.knee[12] < 120, m.knee[12])                         // deepest squat bends the knee
assert.equal(m.phase[0], 'STANDING')
assert.equal(m.phase[11], 'LOADING')
assert.equal(m.phase[16], 'IN THE AIR')
assert.equal(m.stills[0].f, 12)                                 // loading = deepest knee bend
assert.equal(m.stills[2].f, 16)                                 // peak = highest hips
assert.equal(m.ticks.length, 16)
assert.equal(m.frames[19], null)

// --- coach entry: typed results
const sprint = { key: 'sprint30m', unit: 'sec', poor: 5.2, elite: 3.9 }
const trial = { key: 'timeTrial2km', unit: 'sec', poor: 600, elite: 450 }
assert.equal(parseValue(''), null)
assert.equal(parseValue('8:30'), 510)
assert.equal(parseValue('4,38'), 4.38)
for (const slip of ['8:75', '8:', ':30', '8:30:15', '8:-5', '-8:30']) assert.ok(Number.isNaN(parseValue(slip)), slip)
assert.equal(parseValue('9:05'), 545)
assert.equal(check(sprint, '4.38'), null)
assert.equal(check(sprint, '').kind, 'blank')
assert.equal(check(sprint, '', { skipped: true }), null)
assert.equal(check(sprint, 'abc').kind, 'nan')
assert.equal(check(sprint, '38').fix, '3.8')                    // the slipped decimal point
assert.equal(check(sprint, '38', { kept: true }), null)
assert.equal(check(trial, '8:30'), null)
assert.equal(rangeOf({ ...sprint, direction: 'lower' }).text, '2.34–8.32 s')     // shown before anything is typed
assert.equal(rangeOf(sprint).better, 'LOWER IS BETTER')                            // no direction sent: read from poor → elite
assert.equal(rangeOf({ key: 'cmj', unit: 'cm', poor: 28, elite: 55, direction: 'higher' }).better, 'HIGHER IS BETTER')
assert.equal(rangeOf(trial).text, '4:30–16:00')
assert.equal(rangeOf({ key: 'yoyoLevel', unit: 'level', poor: 14, elite: 21 }).text, '8.4–33.6')
assert.equal(check(trial, '30:00').text, 'Between 4:30 and 16:00.')
assert.equal(formatValue(599.6, trial), '10:00')
assert.deepEqual([539.7, 59.6, 125, 0.4, 0, null, NaN].map(dur), ['9:00', '1:00', '2:05', '0:00', '', '', ''])

// --- weights: whole percentages per source, only changed groups sent back
const metrics = [{ key: 'a', source: 'test' }, { key: 'b', source: 'test' }, { key: 'c', source: 'profile' },
                 { key: 'm1', source: 'match' }, { key: 'm2', source: 'match' }, { key: 'm3', source: 'match' }]
assert.deepEqual(shares({ m1: 1, m2: 1, m3: 1 }, ['m1', 'm2', 'm3']), { m1: 34, m2: 33, m3: 33 })
const draft = toDraft({ Winger: { a: 0.4, b: 0.3, c: 0.3, m1: 0.133, m2: 0.133, m3: 0.134 } }, metrics)
assert.deepEqual(draft.Winger.test, { a: 40, b: 30, c: 30 })
assert.equal(Object.values(draft.Winger.match).reduce((x, y) => x + y), 100)
const edited = { Winger: { ...draft.Winger, test: { a: 50, b: 30, c: 20 } } }
assert.deepEqual(changes(edited, draft), { Winger: { a: 0.5, b: 0.3, c: 0.2 } })
assert.deepEqual(unfinished({ Winger: { ...draft.Winger, test: { a: 50, b: 30, c: 30 } } }, draft), [['Winger', 'test', 110]])

// --- match cards: an AI reading folded into the card
const card = { category: 'M', format: null, team: {}, header: { tournament: 'Inter-dept', score: [[2, null]] },
               lines: [{ id: 9, student_id: 1, jersey: 7, name: 'Aarav', tallies: { passing: [1, 0, 0] }, fields: {} }] }
const merged = mergeReading(card, {
  header: { tournament: 'Wrong', opponent: 'ECE', score: [[3, 1]] }, category: 'W',
  players: [{ student_id: 1, jersey: 7, tallies: { passing: [4, null, 1] }, fields: {} },
            { student_id: null, jersey: 11, name: 'R. Das', tallies: { chance: [1, 0, 0] }, fields: { minutes: null } }],
})
assert.equal(merged.body.header.tournament, 'Inter-dept')         // what's typed stays
assert.equal(merged.body.header.opponent, 'ECE')                  // what's empty is filled
assert.deepEqual(merged.body.header.score, [[2, null]])
assert.equal(merged.body.category, 'M')                           // players already on it: the team stays
assert.deepEqual(merged.body.lines[0].tallies.passing, [4, 0, 1])
assert.equal(merged.body.lines[0].id, undefined)
assert.equal(merged.body.lines.length, 2)
assert.deepEqual([merged.unread, merged.unmatched, merged.body.final], [1, 1, false])
assert.deepEqual(card.lines[0].tallies.passing, [1, 0, 0])        // the card itself is untouched

// --- the blank card: the team's numbered players, numbers first; names escaped; spare rows
const squad = printedSquad([{ name: 'Zed', jersey_number: 9, category: 'M' }, { name: 'Amy', jersey_number: 4, category: 'W' },
  { name: 'Bo <b>', jersey_number: 2, category: null }, { name: 'Cy', jersey_number: null, category: 'M' }], 'M')
assert.deepEqual(squad.map(p => p.name), ['Bo <b>', 'Zed'])
assert.deepEqual(printedSquad([{ name: 'Cy', category: 'M' }], 'M').map(p => p.name), ['Cy'])   // nobody numbered: everyone
const cfg = { sport: 'Volleyball', category: 'M', format: null, categories: [{ key: 'M', label: 'Men' }, { key: 'W', label: 'Women' }],
  formats: [], levels: ['University'], results: ['Won', 'Lost'], score: { label: 'Set score', parts: ['S1', 'S2'] },
  headerExtra: [], layout: 'grid', sheetNote: '', fields: [{ key: 'min', short: 'Min', label: 'Minutes', sheet: true }],
  skills: [{ key: 'serve', sheet: 'SERVE', legend: ['ace', 'in', 'err'], marks: '+0-', merged: false },
           { key: 'coord', sheet: 'COORD', legend: ['good', '', 'poor'], marks: '+-', merged: true }] }
const html = blankCardHtml(cfg, squad)
assert.ok(html.includes('#2&nbsp;&nbsp;Bo &lt;b&gt;') && !html.includes('<b>Bo'))
assert.equal(html.match(/<td class="name">/g).length, 14)                      // 2 players + 12 blank rows
assert.ok(html.includes('☑ Men') && html.includes('☐ Women'))
assert.equal((blankCardHtml({ ...cfg, layout: 'player' }, squad).match(/<section>/g) ?? []).length, 2)   // racket: a sheet each
assert.equal((blankCardHtml({ ...cfg, layout: 'player' }, []).match(/<section>/g) ?? []).length, 1)
assert.ok(blankCardHtml(cfg, Array(15).fill({ name: 'X', jersey: 1 })).includes('<section class="long">'))

// --- haptics: budget pulses become still/strong segments; overlaps are clipped, never doubled
assert.deepEqual(waveform([[100, 50, 1], [0, 12, 0.5], [140, 60, 0.2]]), [12, 128, 88, 0, 50, 255, 50, 51])
for (const [name, x] of Object.entries(PATTERNS)) {       // known primitives, in time order
  assert.ok((x.rich ?? []).every(([k, at], i, r) => k in PRIM && (!i || at >= r[i - 1][1])), name)
}
// launch: a tick per spark, the kick, a buzz that only grows, a breath, the dot
const births = [40, 300, 305, 900, 1160, 1190]
const wave = launchWave(births, 1160, 2060)
assert.equal(wave.length, 2086)
assert.ok(wave[45] > 0 && wave[60] === 0 && wave[302] > wave[45] && wave[312] > 0 && wave[316] === 0)   // 300 and 305 overlap into one
assert.ok(wave[1100] === 0 && wave[1165] === 1 && wave[1225] === 0)           // still while it squashes; the kick
const buzz = wave.slice(1230, 2000)
assert.ok(buzz[0] > 0.1 && buzz[0] < 0.2 && buzz.every((v, i) => !i || v >= buzz[i - 1]) && buzz[769] > 0.95)
assert.ok(wave.slice(2000, 2060).every(v => v === 0) && wave.slice(2060).every(v => v === 1))
const lv = levels(wave)
assert.equal(lv.filter((_, i) => i % 2 === 0).reduce((a, b) => a + b, 0), 2086)
assert.ok(lv.length < 300)
assert.deepEqual(onOff([0, 0, 1, 1, 0, 0.5, 0.5, 0, 0, 0], 5), [2, 2, 1, 1, 4])        // one ms of 0.5 + 0.5 = one ms on
assert.deepEqual(onOff([1, 1, 1, 1, 1, 1], 3), [0, 6])                              // strong: unbroken
const plain = onOff(wave)
assert.equal(plain.reduce((a, b) => a + b, 0), 2086)
assert.ok(plain.every((v, i) => v > 0 || i === 0))

// --- an answer still on its way at sign-out goes to nobody, and can't sign the next person out
register(`data:text/javascript,export const resolve = (name, at, next) => name === 'expo-constants'
  ? { url: 'data:text/javascript,export default {}', shortCircuit: true } : next(name, at)`)
const { api, setToken, setUnauthorizedHandler } = await import('../src/lib/api.js')
let answer, outs = 0
globalThis.fetch = () => new Promise(done => { answer = (status, body) => done(new Response(JSON.stringify(body), { status })) })
setUnauthorizedHandler(() => { outs += 1 })
const ask = token => { setToken(token); return api.myReport() }
const kept = ask('one')
answer(200, { mine: true })
assert.deepEqual(await kept, { mine: true })
const late = ask('one')
setToken('two')
answer(200, { mine: true })
await assert.rejects(late, { status: 401 })
const stale = ask('one')
setToken('two')
answer(401, {})
await assert.rejects(stale, { status: 401 })
assert.equal(outs, 0)
const expired = ask('two')
answer(401, {})
await assert.rejects(expired, { status: 401 })
assert.equal(outs, 1)
console.log('logic: ok')
