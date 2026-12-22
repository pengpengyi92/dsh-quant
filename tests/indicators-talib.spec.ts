/**
 * 指标与 TA-Lib 逐点对照（ta-lib 仅为 devDependency，运行时零依赖不变）；手算基准见 indicators*.spec.ts。
 *
 * 新增指标：在 CASES 加一行，即在 INPUTS 的全部行情与 WINDOWS 的全部窗口上对照。
 */
import assert from 'node:assert/strict'
import { test } from 'node:test'
import * as talib from 'ta-lib/js'
import {
  adx, atr, bollinger, cci, ema, macd, obv, roc, rsi, sma, williamsR,
} from '../src/dsh-alpha/indicators.ts'

interface Bars { high: number[], low: number[], close: number[], volume: number[] }

interface Case {
  name: string
  ours: (bars: Bars, window: number) => (number | null)[]
  /** begIdx：第一个值所在的输入 index。 */
  reference: (bars: Bars, window: number) => { begIdx: number, values: ArrayLike<number> }
  /** 种子约定不同、差异按指数衰减时：从第一个值起跳过 settle * window 根再比较。种子本身须另有手算用例。 */
  settle?: number
  /** 默认 WINDOWS。 */
  windows?: number[]
  /** 相对容差，默认 1e-9。 */
  tolerance?: number
  /** 第一个值的 index 与 TA-Lib 不同（约定）。 */
  ownWarmup?: true
  /** 已知差异：行情名 → 与 TA-Lib 不同时允许的值。差异消失后测试失败，提示删除该项。 */
  known?: Record<string, { why: string, values: number[] }>
}

const N = 1000
const WINDOWS = [2, 5, 14, 30]

/** 固定种子、两位小数的行情；step 由前收盘价给出下一收盘价。 */
function makeBars(seed: number, step: (prev: number, random: () => number, i: number) => number): Bars {
  let state = seed
  const random = () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0
    return state / 2 ** 32
  }
  const cents = (x: number) => Math.round(x * 100) / 100
  const bars: Bars = { high: [], low: [], close: [], volume: [] }
  let prev = 100
  for (let i = 0; i < N; i++) {
    const close = cents(step(prev, random, i))
    bars.high.push(cents(Math.max(prev, close) + random()))
    bars.low.push(cents(Math.min(prev, close) - random()))
    bars.close.push(close)
    bars.volume.push(1 + Math.floor(random() * 1000))
    prev = close
  }
  return bars
}

const walk = (prev: number, random: () => number) => prev + (random() - 0.5) * 2

/** 停牌：[from, to) 内四价相同、零成交。位置靠后，settle 之后仍被比较。 */
function halt(bars: Bars, from: number, to: number): Bars {
  for (let i = from; i < to; i++) {
    bars.high[i] = bars.low[i] = bars.close[i] = bars.close[from - 1]!
    bars.volume[i] = 0
  }
  return bars
}

const INPUTS: Record<string, Bars> = {
  walk: makeBars(1, walk),
  rising: makeBars(2, (prev) => prev + 0.13),
  falling: makeBars(3, (prev) => prev - 0.07),
  gaps: makeBars(4, (prev, random, i) => i % 50 === 49 ? prev * (random() < 0.5 ? 0.9 : 1.1) : walk(prev, random)),
  halt: halt(makeBars(5, walk), 850, 920),
  flat: { high: Array(N).fill(10.1), low: Array(N).fill(10.1), close: Array(N).fill(10.1), volume: Array(N).fill(7) },
}

/** 多输出函数取其中一个输出。 */
const output = <K extends string>(result: { begIdx: number } & Record<K, ArrayLike<number>>, key: K) =>
  ({ begIdx: result.begIdx, values: result[key] })
const bbands = (bars: Bars, window: number) => talib.bbands(bars.close, {
  timePeriod: window, nbDevUp: 2, nbDevDn: 2, maType: talib.MAType.SMA,
})
/** 用一个窗口推出 MACD 的三个参数；window=12 即默认的 (12, 26, 9)。 */
const macdPeriods = (window: number) => [window, 2 * window + 2, Math.ceil(0.75 * window)] as const
const ourMacd = (bars: Bars, window: number) => macd(bars.close, ...macdPeriods(window))
const talibMacd = (bars: Bars, window: number) => {
  const [fastPeriod, slowPeriod, signalPeriod] = macdPeriods(window)
  return talib.macd(bars.close, { fastPeriod, slowPeriod, signalPeriod })
}

const CCI_ROUNDING = {
  why: 'equal typical prices: rounding leaves a tiny mean deviation, so +-66.67 here, 0 in TA-Lib',
  values: [1 / 0.015, -1 / 0.015],
}

const CASES: Case[] = [
  { name: 'sma', ours: (b, w) => sma(b.close, w), reference: (b, w) => talib.sma(b.close, { timePeriod: w }) },
  { name: 'ema', ours: (b, w) => ema(b.close, w), reference: (b, w) => talib.ema(b.close, { timePeriod: w }) },
  { name: 'rsi', ours: (b, w) => rsi(b.close, w), reference: (b, w) => talib.rsi(b.close, { timePeriod: w }), known: { flat: { why: 'no price change at all: 100 here, 50 in TA-Lib', values: [100] } } },
  { name: 'atr', ours: (b, w) => atr(b.high, b.low, b.close, w), reference: (b, w) => talib.atr(b, { timePeriod: w }) },
  { name: 'roc', ours: (b, w) => roc(b.close, w), reference: (b, w) => talib.roc(b.close, { timePeriod: w }) },
  // window=2 时两个典型价相等就会遇到 known 里的舍入问题
  { name: 'cci', ours: (b, w) => cci(b.high, b.low, b.close, w), reference: (b, w) => talib.cci(b, { timePeriod: w }), windows: [5, 14, 30], known: { halt: CCI_ROUNDING, flat: CCI_ROUNDING } },
  { name: 'williamsR', ours: (b, w) => williamsR(b.high, b.low, b.close, w), reference: (b, w) => talib.willr(b, { timePeriod: w }) },
  // 平盘处 E[x²]-E[x]² 只剩舍入误差，开方后约 1e-8，故放宽容差
  { name: 'bollinger.upper', ours: (b, w) => bollinger(b.close, w, 2).upper, reference: (b, w) => output(bbands(b, w), 'outUpperBand'), tolerance: 1e-7 },
  { name: 'bollinger.middle', ours: (b, w) => bollinger(b.close, w, 2).middle, reference: (b, w) => output(bbands(b, w), 'outMiddleBand') },
  { name: 'bollinger.lower', ours: (b, w) => bollinger(b.close, w, 2).lower, reference: (b, w) => output(bbands(b, w), 'outLowerBand'), tolerance: 1e-7 },
  { name: 'adx.plusDi', ours: (b, w) => adx(b.high, b.low, b.close, w).plusDi, reference: (b, w) => talib.plusDi(b, { timePeriod: w }), settle: 25 },
  { name: 'adx.minusDi', ours: (b, w) => adx(b.high, b.low, b.close, w).minusDi, reference: (b, w) => talib.minusDi(b, { timePeriod: w }), settle: 25 },
  { name: 'adx.adx', ours: (b, w) => adx(b.high, b.low, b.close, w).adx, reference: (b, w) => talib.adx(b, { timePeriod: w }), settle: 25 },
  { name: 'macd.macd', ours: (b, w) => ourMacd(b, w).macd, reference: (b, w) => output(talibMacd(b, w), 'outMacd'), settle: 25, ownWarmup: true },
  { name: 'macd.signal', ours: (b, w) => ourMacd(b, w).signal, reference: (b, w) => output(talibMacd(b, w), 'outMacdSignal'), settle: 25 },
  { name: 'macd.histogram', ours: (b, w) => ourMacd(b, w).histogram, reference: (b, w) => output(talibMacd(b, w), 'outMacdHist'), settle: 25 },
  // OBV 从 0 起，TA-Lib 从 volume[0] 起：只差这个常数
  { name: 'obv', ours: (b) => obv(b.close, b.volume).map((v) => v + b.volume[0]!), reference: (b) => talib.obv(b.close, { volume: b.volume }) },
]

for (const c of CASES) {
  const windows = c.windows ?? WINDOWS

  for (const [input, bars] of Object.entries(INPUTS)) {
    test(`TA-Lib: ${c.name}, ${input}`, (t) => {
      const known = c.known?.[input]
      let differences = 0
      for (const w of windows) {
        const actual = c.ours(bars, w)
        const { begIdx, values } = c.reference(bars, w)
        const from = begIdx + (c.settle ?? 0) * w
        assert.equal(actual.length, N)
        assert.ok(N - from >= 100, `window ${w}: too few bars left to compare`)
        for (let i = from; i < N; i++) {
          const a = actual[i]
          const e = values[i - begIdx]!
          const near = (x: number) =>
            typeof a === 'number' && Math.abs(a - x) <= (c.tolerance ?? 1e-9) * Math.max(1, Math.abs(x))
          if (near(e)) continue
          assert.ok(known?.values.some(near), `window ${w}, index ${i}: got ${a}, TA-Lib ${e}`)
          differences++
        }
      }
      if (known) {
        assert.ok(differences > 0, 'no difference left: remove the known entry')
        t.diagnostic(`known difference: ${known.why}`)
      }
    })
  }

  test(`TA-Lib: ${c.name}, first value`, { skip: c.ownWarmup && 'starts earlier than TA-Lib by convention' }, () => {
    const bars = INPUTS.walk!
    for (const w of windows) {
      const { begIdx } = c.reference(bars, w)
      // 恰好不够一个值、恰好一个值、两个值
      for (const n of [begIdx, begIdx + 1, begIdx + 2]) {
        const short = {
          high: bars.high.slice(0, n), low: bars.low.slice(0, n), close: bars.close.slice(0, n), volume: bars.volume.slice(0, n),
        }
        const first = c.ours(short, w).findIndex((v) => v !== null)
        assert.equal(first, n > begIdx ? begIdx : -1, `window ${w}, ${n} bars`)
      }
    }
  })
}
