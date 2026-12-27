'use strict'
function analyze(text, mode) {
  if (!text.trim() || text.length > 200000) throw Error('1–200000 characters')
  const groups = new Map()
  const lines = text.trim().split(/\r?\n/)
  for (const [i, line] of lines.entries()) {
    const [stamp, value, verdict, extra] = line.trim().split(/\s+/)
    const time = Date.parse(stamp)
    const invalid = () => { throw Error('Line / السطر ' + (i + 1)) }
    if (!value || extra || !Number.isFinite(time) ||
        new Date(time).toISOString().replace('.000Z', 'Z') !== stamp) invalid()
    let key = value
    if (mode === 'sources') {
      if (verdict || !/^https?:\/\//i.test(value) || !URL.canParse(value)) invalid()
      const url = new URL(value)
      if (url.username || url.password) invalid()
      url.hash = ''
      for (const k of [...url.searchParams.keys()]) {
        if (/^utm_/i.test(k)) url.searchParams.delete(k)
      }
      key = url.href
    } else if (mode !== 'auth' || !/^[\w.-]{1,64}$/.test(value) ||
        !['FAIL', 'OK'].includes(verdict)) invalid()
    if (!groups.has(key)) groups.set(key, [])
    groups.get(key).push({ time, stamp, verdict, row: i + 1 })
  }
  const results = []
  for (const [key, events] of groups) {
    events.sort((a,b) => a.time - b.time)
    if (mode === 'sources') {
      results.push({ url: key, firstSeen: events[0].stamp, lastSeen: events.at(-1).stamp,
        count: events.length, rows: events.map(e => e.row) })
      continue
    }
    let start = 0
    for (const [i,e] of events.entries()) {
      while (events[start].time < e.time - 300000) start++
      if (e.verdict === 'OK') {
        if (i - start >= 3) results.push({ account: key, success: e.stamp, failures: i-start,
          rows: events.slice(start,i+1).map(x => x.row) })
        start = i + 1
      }
    }
  }
  return results
}
if (typeof module !== 'undefined') module.exports = analyze
