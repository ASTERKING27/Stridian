// The Coach Entry form's logic and the accent colours, checked without a browser:  npm run check
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { changedResults, checkValue, clock, isoDate } from './src/api.js'

const sprint = { key: 'sprint30m', poor: 5.2, elite: 3.9, unit: 'sec' }
const cmj = { key: 'cmj', poor: 28, elite: 55, unit: 'cm' }
const trial = { key: 'timeTrial2km', poor: 600, elite: 450, unit: 'sec' }
const tests = [sprint, cmj, trial]

// only what the coach changed is sent: the saved numbers shown in the fields stay put
const shown = { sprint30m: '4.45', cmj: '36', timeTrial2km: '8:30' }
assert.deepEqual(changedResults(tests, shown, shown), {})
assert.deepEqual(changedResults(tests, { ...shown, sprint30m: '4,3', timeTrial2km: '8:10' }, shown),
                 { sprint30m: 4.3, timeTrial2km: 490 })
assert.deepEqual(changedResults(tests, { ...shown, cmj: '' }, shown), {})        // cleared: nothing new to save
assert.deepEqual(changedResults(tests, { cmj: '38' }, {}), { cmj: 38 })          // first results ever

// a number the test can't give is questioned, with the likely slip offered
assert.equal(checkValue(sprint, '4.45'), null)
assert.equal(checkValue(sprint, ''), null)
assert.equal(checkValue(trial, '8:30'), null)
assert.deepEqual(checkValue(sprint, '44.5'), { text: 'Usually between 2.34 and 8.32 sec.', fix: '4.45', range: true })
assert.equal(checkValue(cmj, '-5').fix, null)
for (const junk of ['abc', '1e999', '4.4.5']) assert.equal(checkValue(sprint, junk).text, 'That isn’t a number.')
assert.equal(checkValue(trial, 'eight').text, 'Type minutes and seconds, like 8:30.')
// a time is minutes and 0–59 seconds: anything else is a slip, never a different time
for (const slip of ['8:75', '8:', ':30', '8:30:15', '8:-5', '-8:30']) {
  assert.equal(checkValue(trial, slip).text, 'Type minutes and seconds, like 8:30.', slip)
}
assert.equal(checkValue(trial, '9:05'), null)

// a time is rounded before it is split, and a date is the one on the wall
assert.deepEqual([539.7, 510.4, 65].map(clock), ['9:00', '8:30', '1:05'])
assert.equal(isoDate(new Date(2026, 0, 5, 0, 10)), '2026-01-05')
console.log('form: ok')

// every accent the picker offers has its colours, and each can be read wherever it is used
const css = readFileSync(new URL('./src/styles.css', import.meta.url), 'utf8')
const theme = readFileSync(new URL('./src/Theme.jsx', import.meta.url), 'utf8')
const offered = theme.match(/ACCENTS = \[([^\]]+)\]/)[1].match(/\w+/g).map(name => name.toLowerCase())
const colours = [...css.matchAll(/^\[data-accent='(\w+)'\] \{ --volt: (#\w{6}); --volt-deep: (#\w{6}); \}$/gm)]
assert.deepEqual(colours.map(c => c[1]), offered)
const look = start => Object.fromEntries(css.split(`\n${start} {`)[1].split('\n}')[0].matchAll(/(--[\w-]+): (#\w{6});/g).map(m => [m[1], m[2]]))
const dark = look(':root')
const light = look(":root[data-theme='daylight']")
const brightness = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255)
  .map(v => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
  .reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0.05)
const contrast = (a, b) => Math.max(brightness(a) / brightness(b), brightness(b) / brightness(a))
for (const [, name, bright, deep] of colours) {
  for (const [ink, paper] of [
    [dark['--on-acc'], bright], [light['--on-acc'], bright],                                              // words on a button
    ...['--plane', '--surface', '--surface-2'].flatMap(s => [[bright, dark[s]], [deep, light[s]]]),       // words on the page
  ]) assert.ok(contrast(ink, paper) >= 4.5, `${name}: ${ink} on ${paper} is ${contrast(ink, paper).toFixed(2)}:1, too faint to read`)
}
console.log(`accents: ok (${colours.length})`)
