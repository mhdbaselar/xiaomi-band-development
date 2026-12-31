import assert from 'node:assert/strict'
import { readFile, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'

const common = new URL('../src/common/', import.meta.url)
export const CALENDAR_URL = new URL('../data/calendar.json', import.meta.url)

// Load exactly the device's ES module, without making the Vela build ESM-only.
const source = await readFile(new URL('calendar.js', common), 'utf8')
const { createCalendar } = await import('data:text/javascript;base64,' + Buffer.from(source).toString('base64'))

const minutes = time => Number(time.slice(0, 2)) * 60 + Number(time.slice(3))
const hex = (value, width) => {
  const text = value.toString(16).padStart(width, '0')
  assert.ok(Number.isSafeInteger(value) && value >= 0 && text.length === width, `Wert nicht packbar: ${value}`)
  return text
}

// 35 characters per day; the format is documented in src/common/calendar.js.
export function packDays(days) {
  assert.ok(days.length > 0, 'Kalender ist leer.')
  const rows = days.map((day, index) => {
    if (index) assert.equal(day.start, days[index - 1].end, `Kalenderlücke vor ${day.date}`)
    const shift = { 1380: '-', 1440: '0', 1500: '+' }[(day.end - day.start) / 60000]
    assert.ok(shift, `Unerwartete Tageslänge: ${day.date}`)
    return day.date.replaceAll('-', '') + hex(day.start / 1000, 8) + shift +
      [day.sunrise, ...day.prayers.map(prayer => prayer.time)].map(time => hex(minutes(time), 3)).join('')
  }).join('')
  // The app never shows Iqama. Everything else must survive the round trip.
  const calendar = createCalendar(rows)
  days.forEach((day, index) => {
    const expected = [day, days[index + 1]].filter(Boolean).map(({ date, start, end, sunrise, prayers }) => ({
      date, start, end, sunrise,
      prayers: prayers.map(({ id, label, time, at }) => ({ id, label, time, at }))
    }))
    assert.deepEqual(calendar.daysAt(day.start).days, expected, `Packen verändert ${day.date}`)
  })
  return rows
}

export function renderModules(calendar) {
  const note = '// Generated from data/calendar.json by tools/pack-calendar.mjs. Do not edit.\n'
  const info = { from: calendar.days[0].date, through: calendar.days.at(-1).date, jumua: calendar.jumua }
  return {
    'calendar-rows.js': `${note}export default '${packDays(calendar.days)}'\n`,
    'calendar-info.js': `${note}export default ${JSON.stringify(info)}\n`
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const calendar = JSON.parse(await readFile(CALENDAR_URL, 'utf8'))
  const modules = renderModules(calendar)
  for (const [name, text] of Object.entries(modules)) await writeFile(new URL(name, common), text)
  console.log(`Kalender gepackt: ${calendar.days.length} Tage, ${modules['calendar-rows.js'].length} Bytes.`)
}
