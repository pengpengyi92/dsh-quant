// Offline diagnostic only. stdin is never logged. No network or provider registration.
import { pathToFileURL } from 'node:url'
import { readFileSync } from 'node:fs'

const millis = t => Number.isSafeInteger(t) && t >= 1e12 && t < 1e13
const digits = s => typeof s === 'string' && /^[0-9]+$/.test(s)

export function checkSnapshot(d) {
  const rows = d?.data?.markets
  if (!Array.isArray(rows)) throw new TypeError('expected data.markets array')
  const { network } = d.data
  const envelopeOK = d.resource === 'gmx.markets' && network === 'arbitrum' &&
    d.state === 'available' && d.freshness === 'observed' &&
    millis(d.observedAt) && millis(d.servedAt) && d.observedAt <= d.servedAt &&
    (d.cachedAt === undefined || (millis(d.cachedAt) && d.observedAt <= d.cachedAt && d.cachedAt <= d.servedAt))
  const counts = new Map()
  const keys = rows.map(r => {
    if (typeof r?.address !== 'string' || !/^0x[0-9a-f]{40}$/i.test(r.address)) return null
    const key = network + '/' + r.address.toLowerCase()
    counts.set(key, (counts.get(key) ?? 0) + 1)
    return key
  })
  const anomalies = []
  let beyondSafe = 0
  rows.forEach((r, index) => {
    const reasons = []
    if (!envelopeOK) reasons.push('envelope')
    if (!keys[index]) reasons.push('address')
    else if (counts.get(keys[index]) > 1) reasons.push('duplicate')
    if (r?.available !== true) reasons.push('availability')
    if (!millis(r?.updatedAt) || r.updatedAt > d.observedAt) reasons.push('updatedAt')
    for (const field of ['longInterest', 'shortInterest']) {
      if (!digits(r?.[field])) reasons.push(field)
      else if (BigInt(r[field]) > BigInt(Number.MAX_SAFE_INTEGER)) beyondSafe++
    }
    if (reasons.length) anomalies.push({ index, reasons })
  })
  return { envelopeOK, rows: rows.length, validUnique: rows.length - anomalies.length,
    beyondSafe, cached: d.cachedAt !== undefined, anomalies }
}

// Count each accepted market once per observation, regardless of delivery time.
export function observationKeys(snapshots) {
  const keys = new Set()
  for (const d of snapshots) {
    const { anomalies } = checkSnapshot(d)
    const rejected = new Set(anomalies.map(a => a.index))
    d.data.markets.forEach((row, index) => {
      if (!rejected.has(index)) {
        keys.add(`${d.resource}/${d.data.network}/${row.address.toLowerCase()}/${d.observedAt}`)
      }
    })
  }
  return keys
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const result = checkSnapshot(JSON.parse(readFileSync(0, 'utf8')))
  console.log(JSON.stringify(result))
  if (!result.envelopeOK || !result.rows || result.anomalies.length) process.exitCode = 1
}
