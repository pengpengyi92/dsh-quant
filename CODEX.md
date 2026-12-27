# RSI on unchanged prices

2026-12-27 · Base `6a231dac27e1` · [Maintainer guidance in #173](https://github.com/pengpengyi92/dsh-quant/issues/173#issuecomment-8080152252)

## Change

Return 50 when both Wilder averages are exactly zero. Gains alone still give 100 and losses alone give 0. The TA-Lib comparison now checks every flat RSI value without an exception. The API, leading nulls, smoothing, and runtime dependencies are unchanged.

## Signal compatibility

On the six seeded or deterministic fixtures in `tests/indicators-talib.spec.ts`, compare the base and patched RSI arrays after warm-up for windows 2, 5, 14 and 30. Each fixture has 1,000 bars.

| Fixture | Changed values | Bars meeting RSI ≥ 70 before → after |
| --- | ---: | --- |
| Flat | 3,949 / 3,949 | 3,949 → 0 |
| Walk, rising, falling, gaps and halt combined | 0 / 19,745 | Unchanged |

Counts are bar-window pairs. No RSI ≤ 30 flags changed. Level flags do not count trades. A crossover requires two valid observations. For RSI(2) on four closes of 10 followed by 11, the last transition changes from 100 → 100 to 50 → 100, adding an upward crossing of 70. A final close of 9 changes 100 → 0 to 50 → 0, removing a downward crossing of 70. Both patched paths match ta-lib/js.

A halt after movement normally decays both averages proportionally. RSI(2) on [10, 13, 12, 12, 12, 11] stays at 75 through the halt and resumes at 25. For the supported one-bar window, any unchanged step gives 50. Exact zero also covers numerical underflow. Recompute cached RSI and downstream crossing signals for affected histories before comparing backtests.

## Verification

With development dependencies installed, run on Node 24.24.0 with the pinned ta-lib 0.8.4.

```sh
node --test tests/indicators.spec.ts tests/indicators-talib.spec.ts
```

The revised tests failed twice on the base implementation (flat reference and hand-calculated flat prefix). After the fix, 133 passed, 0 failed and 1 was skipped out of 134. The existing MACD first-value skip reflects a different warm-up convention. All RSI comparisons ran. Scope was limited to these two suites and the signal comparison.
