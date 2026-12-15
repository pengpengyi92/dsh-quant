// Deterministic fixtures, untimed validation and warmup; times are per call.
import { strict as assert } from 'node:assert'
import { createHash } from 'node:crypto'
import { backtestMaCross } from '../src/dsh-ml/backtest.js'
import { factorEvaluate } from '../src/dsh-alpha/factor.js'
import { drawdownAnalysis } from '../src/dsh-risk/drawdown.js'
import { performance } from 'node:perf_hooks';
import { sma, ema, rsi, macd } from '../src/dsh-alpha/indicators.js';

interface BenchCase {
  name: string;
  fn: () => unknown;
}

function time(fn: () => unknown, iterations = 100): number {
  // warmup
  fn();
  const start = performance.now();
  for (let i = 0; i < iterations; i += 1) {
    fn();
  }
  return (performance.now() - start) / iterations;
}

function genSeries(n: number): number[] {
  const out = new Array<number>(n);
  let v = 100, seed = 170;
  for (let i = 0; i < n; i += 1) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    v += Math.sin(i * 0.1) * 0.5 + seed / 2**32 * 0.1 - 0.05;
    out[i] = v;
  }
  return out;
}

const series1k = genSeries(1000);
const series10k = genSeries(10_000);

const close365 = genSeries(365)
const equity10k = series10k.map(x => x / 100)
const factor240 = close365.slice(0,240).map((v,i) => v / close365[Math.max(0,i-7)]! - 1)
const returns240 = close365.slice(0,240).map((v,i) => i ? v / close365[i-1]! - 1 : 0)
const backtest = () => backtestMaCross(close365, 5, 20, 0.001)
const evaluate = () => factorEvaluate(factor240, returns240, 5, 20, 5)
const drawdown = () => drawdownAnalysis(equity10k)
assert([...equity10k, ...close365].every(v => Number.isFinite(v) && v > 0))
assert(new Set(factor240).size > 1 && new Set(returns240).size > 1)
const bt = backtest(), factor = evaluate(), dd = drawdown()
assert.equal(bt.equityCurve.length,365)
assert.equal(factor.n,239)
assert.equal(factor.icSeries.length,220)
assert.equal(dd.underwater.length,10000)
assert([bt.totalReturnPct,factor.ic,factor.rankIc,dd.maxDrawdownPct].every(Number.isFinite))
for (const [i, values] of [sma(series1k,20), sma(series10k,20), ema(series10k,20), rsi(series10k,14), macd(series10k,12,26,9).histogram].entries()) {
  assert.equal(values.length, i === 0 ? 1000 : 10000)
  assert(Number.isFinite(values.at(-1)))
}
console.log('fixtures sha256:', createHash('sha256').update(JSON.stringify([series1k,series10k,close365,equity10k,factor240,returns240])).digest('hex'))
const cases: BenchCase[] = [
  {
    name: 'sma(1000, 20) x100',
    fn: () => sma(series1k, 20),
  },
  {
    name: 'sma(10000, 20) x100',
    fn: () => sma(series10k, 20),
  },
  {
    name: 'ema(10000, 20) x100',
    fn: () => ema(series10k, 20),
  },
  {
    name: 'rsi(10000, 14) x100',
    fn: () => rsi(series10k, 14),
  },
  {
    name: 'macd(10000, 12/26/9) x100',
    fn: () => macd(series10k, 12, 26, 9),
  },
  { name: 'backtestMaCross(365) x100', fn: backtest },
  { name: 'factorEvaluate(240) x100', fn: evaluate },
  { name: 'drawdownAnalysis(10k) x100', fn: drawdown },
];

let slowest = 0;
for (const c of cases) {
  const ms = time(c.fn);
  assert(Number.isFinite(ms) && ms >= 0);
  slowest = Math.max(slowest, ms);
  console.log(`${c.name.padEnd(28)} ${ms.toFixed(3).padStart(9)} ms/call`);
}

console.log('---');
console.log(`slowest case: ${slowest.toFixed(3)} ms`);

// 冒烟门禁：单例最慢超过 2 秒视为异常（正常量级应 <100ms）
if (slowest > 2000) {
  console.error(`BENCH FAIL: slowest ${slowest.toFixed(0)}ms exceeds 2000ms smoke ceiling`);
  process.exit(1);
}
console.log('bench smoke: OK');
