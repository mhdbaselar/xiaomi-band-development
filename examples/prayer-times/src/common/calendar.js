// Device-side reader. Parsing the whole year into objects is too much for the
// band, so the calendar stays one string and only two days are ever decoded.
// Each day has 35 characters: YYYYMMDD, start in Unix seconds (8 hex digits),
// clock change that night (0 none, - spring, + autumn), then the wall-clock
// minutes of sunrise and the five prayers (3 hex digits each).
var SIZE = 35
var IDS = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha']
var LABELS = ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha']

function pad(value) { return value < 10 ? '0' + value : '' + value }
function clock(minutes) { return pad(Math.floor(minutes / 60)) + ':' + pad(minutes % 60) }

export function createCalendar(rows) {
  var count = rows.length / SIZE
  var cached = { days: [] }

  function startOf(index) {
    return parseInt(rows.substr(index * SIZE + 8, 8), 16) * 1000
  }

  function decode(index) {
    var row = rows.substr(index * SIZE, SIZE)
    var start = startOf(index)
    var sign = row.charAt(16)
    var shift = sign === '-' ? -60 : (sign === '+' ? 60 : 0)
    function minutesAt(event) { return parseInt(row.substr(17 + event * 3, 3), 16) }
    return {
      date: row.slice(0, 4) + '-' + row.slice(4, 6) + '-' + row.slice(6, 8),
      start: start,
      end: start + (1440 + shift) * 60000,
      sunrise: clock(minutesAt(0)),
      prayers: IDS.map(function (id, i) {
        var minutes = minutesAt(i + 1)
        // All prayers are after the clock change, which happens before 03:00.
        return { id: id, label: LABELS[i], time: clock(minutes), at: start + (minutes + shift) * 60000 }
      })
    }
  }

  return {
    // Today and tomorrow for this instant; no days outside the calendar.
    daysAt: function (now) {
      var today = cached.days[0]
      if (today && now >= today.start && now < today.end) return cached
      cached = { days: [] }
      var low = 0
      var high = count - 1
      while (low < high) {
        var middle = Math.ceil((low + high) / 2)
        if (startOf(middle) <= now) low = middle
        else high = middle - 1
      }
      if (count === 0) return cached
      var day = decode(low)
      if (now >= day.start && now < day.end) {
        cached.days.push(day)
        if (low + 1 < count) cached.days.push(decode(low + 1))
      }
      return cached
    }
  }
}
