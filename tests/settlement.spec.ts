import assert from 'node:assert/strict'
import { test } from 'node:test'
import { backtestMaCross, backtestRsiReversion, backtestBollingerBreakout, type BacktestOutput } from '../src/dsh-ml/backtest.ts'
import { tradeMetrics } from '../src/dsh-ml/metrics.ts'

const fee = 0.001
const near = (a: number, b: number) => assert.ok(Math.abs(a - b) < 1e-10, a + ' vs ' + b)
const fixture = [5,4,3,4,5,6,10,10,10,9,8,7]
test('issue 166: bar 4 decision, 5 entry, 9 decision, 10 exit; win, loss, flat and open', () => {
  for (const price of [8, 4, 6]) {
    const close = fixture.slice(0, 10).concat(price)
    const r = backtestMaCross(close, 2, 3, fee)
    assert.deepEqual(r.position, [0,0,0,0,0,1,1,1,1,1,0])
    near(r.equityCurve[10]!, price / 6 * 0.999 ** 2)
    near(r.trades[0]!.returnPct!, price / 6 - 1)
  }
  const open = backtestMaCross(fixture.slice(0, 10), 2, 3, fee)
  assert.equal(open.trades[0]!.exitIndex, null)
  near(open.equityCurve.at(-1)!, 0.999 * 9 / 6)
})

function reconcile(close: number[], out: BacktestOutput) {
  let cash = 1, units = 0
  for (const [i, price] of close.entries()) {
    if (out.trades.some(t => t.entryIndex === i)) {
      assert.equal(units, 0)
      units = cash * (1 - fee) / price
      cash = 0
    }
    if (out.trades.some(t => t.exitIndex === i)) {
      assert.ok(units > 0)
      cash = units * price * (1 - fee)
      units = 0
    }
    assert.equal(out.position[i], Number(units > 0))
    near(out.equityCurve[i]!, cash + units * price)
  }
  near(out.totalReturnPct, (cash + units * close.at(-1)! - 1) * 100)
}
type Run = (p: number[], sl?: number, tp?: number) => BacktestOutput
const engines: Record<string, Run> = {
  MA: (p, sl, tp) => backtestMaCross(p, 2, 4, fee, sl, tp),
  RSI: (p, sl, tp) => backtestRsiReversion(p, 4, 40, 60, fee, sl, tp),
  Bollinger: (p, sl, tp) => backtestBollingerBreakout(p, 5, 1, fee, sl, tp)
}
for (const [name, run] of Object.entries(engines)) {
  test(name + ': multiple actual exits, per-bar cash/units, stop/target and prefix invariance', () => {
    const prices = Array.from({length: 80}, (_, i) => 100 + Math.round(13 * Math.sin(i * 0.6)))
    const base = run(prices)
    assert.ok(base.trades.filter(t => t.exitReason === 'signal').length >= 3)
    reconcile(prices, base)
    for (let end = 6; end < prices.length; end++) {
      const prefix = run(prices.slice(0, end))
      assert.deepEqual(prefix.position, base.position.slice(0, end))
      assert.deepEqual(prefix.equityCurve, base.equityCurve.slice(0, end))
    }
    const entry = base.trades[0]!.entryIndex
    for (const move of [-0.1, 0.1]) {
      const path = prices.slice(0, entry + 1).concat(prices[entry]! * (1 + move))
      const result = run(path, 0.05, 0.05)
      assert.equal(result.trades[0]!.exitReason, move < 0 ? 'stop_loss' : 'take_profit')
      near(result.equityCurve.at(-1)!, (1 + move) * 0.999 ** 2)
      reconcile(path, result)
    }
  })
}
test('three trades is a property of this fixed ledger, not a changing BTC window', () => {
  const rows = [0.1, -0.1, 0].map((returnPct, i) => ({entryIndex: 2*i, exitIndex: 2*i+1, returnPct}))
  const stats = tradeMetrics(rows)
  assert.equal(stats.tradeCount, 3)
  near(stats.winRate, 100/3)
  near(stats.profitFactor!, 1)
})
