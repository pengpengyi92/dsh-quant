/** Portable, JSON-safe research panels. Time is UTC Unix milliseconds. */
export type Bar = {
  time: number; open: number; high: number; low: number; close: number; volume: number
  availableAt?: number; earnings?: number
}
type Numbers = Record<string, number>
export type Panels = {
  version: 'dsh.research/1'
  candles: Bar[]
  series: Record<string, (number | null)[]>
  markers: { index: number; side: 'buy' | 'sell' }[]
  annotations: { index: number; text: string }[]
  factor: Numbers
  portfolio: Numbers
  risk: Numbers
}

const finite = (x: unknown): x is number => typeof x === 'number' && Number.isFinite(x)
function requireValid(ok: unknown, label: string): asserts ok {
  if (!ok) throw Error('Invalid or missing ' + label)
}
export function checkBars(input: unknown): asserts input is Bar[] {
  requireValid(Array.isArray(input) && input.length && input.length <= 10000, 'bars (1-10000)')
  let prev = -1
  for (const [i, b] of input.entries()) {
    const label = 'bar ' + (i + 1)
    requireValid(b && Number.isSafeInteger(b.time) && b.time > prev && b.time < 4102444800000, label + ' timestamp/order')
    requireValid([b.open,b.high,b.low,b.close,b.volume].every(finite) && b.low > 0 && b.volume >= 0
      && b.low <= Math.min(b.open,b.close) && b.high >= Math.max(b.open,b.close), label + ' OHLCV')
    if ('earnings' in b) requireValid(finite(b.earnings) && 'availableAt' in b, label + ' earnings/as-of')
    if ('availableAt' in b) requireValid(Number.isSafeInteger(b.availableAt) && b.availableAt >= 0 && b.availableAt <= b.time, label + ' as-of (future data)')
    prev = b.time
  }
}
export function checkPanels(input: unknown): asserts input is Panels {
  const p = input as Panels
  requireValid(p?.version === 'dsh.research/1', 'research version')
  checkBars(p.candles)
  const length = p.candles.length
  const inRange = (i: number) => Number.isInteger(i) && i >= 0 && i < length
  for (const [label, obj] of Object.entries({factor:p.factor,portfolio:p.portfolio,risk:p.risk,series:p.series})) {
    requireValid(obj && typeof obj === 'object' && !Array.isArray(obj) && Object.keys(obj).length, label)
    if (label !== 'series') requireValid(Object.values(obj).every(finite), label)
  }
  for (const [key, row] of Object.entries(p.series)) {
    requireValid(Array.isArray(row) && row.length === length && row.every(x=>x === null || finite(x)), key)
  }
  requireValid(Array.isArray(p.markers) && p.markers.every(m=>m && inRange(m.index) && ['buy','sell'].includes(m.side)), 'markers')
  requireValid(Array.isArray(p.annotations) && p.annotations.every(a=>a && inRange(a.index) && typeof a.text === 'string'), 'annotations')
}
