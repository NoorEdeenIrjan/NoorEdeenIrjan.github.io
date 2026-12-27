'use strict'
// One feature: failed logins per equal time window. No labels required.
function score(text, candidate) {
  const parts = text.trim().split(/[\s,]+/)
  if (parts.length < 5 || parts.length > 500 ||
      ![...parts, candidate].every(v => /^\d{1,6}$/.test(v))) {
    throw Error('Use 5–500 counts and one new value (0–999999). أدخل 5 إلى 500 عدد صحيح وقيمة جديدة.')
  }
  const data = parts.map(Number)
  function distance(x, skip) {
    const sorted = data.filter((_, i) => i !== skip)
      .map(y => Math.abs(y-x)).sort((a,b) => a-b)
    return sorted[2]
  }
  const baseline = data.map(distance).sort((a,b) => a-b)
  const threshold = baseline[Math.ceil(0.95 * baseline.length)-1]
  const value = distance(Number(candidate), -1)
  return {value, threshold, review: value > threshold}
}
async function digest(bytes, expected) {
  if (bytes.byteLength > 16 * 1024 * 1024) throw Error('16 MiB maximum')
  const reference = expected.trim().toLowerCase()
  if (reference && !/^[a-f0-9]{64}$/.test(reference)) throw Error('Expected 64 hexadecimal characters · يلزم 64 خانة ست عشرية')
  const result = await crypto.subtle.digest('SHA-256', bytes)
  const hex = Array.from(new Uint8Array(result), b => b.toString(16).padStart(2,'0')).join('')
  return {hex, match: reference ? reference === hex : null}
}
if (typeof module !== 'undefined') module.exports = {score, digest}
