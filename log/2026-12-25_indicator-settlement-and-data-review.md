# Indicator alignment, settlement and data intake

2026-12-25T22:59:10+08:00 (Asia/Shanghai) | master 1b99e83 | 0.92.1 candidate, not an npm release

## Independently reproduced

Node 24.18.0, baseline 0afe0c1 vs [#174](https://github.com/pengpengyi92/dsh-quant/pull/174) 508e2b4.
Run from each checkout with Node 24:

```sh
node --input-type=module -e "import {atr,obv} from './src/dsh-alpha/indicators.ts'; const h=[11,12,16,18,29],l=[9,10,14,15,26],c=[10,11,15,17,28];const a=atr(h,l,c,2); console.log({a,obv:obv([],[]),prefix:h.every((_,i)=>JSON.stringify(atr(h.slice(0,i+1),l.slice(0,i+1),c.slice(0,i+1),2))===JSON.stringify(a.slice(0,i+1)))})"
```

Window 2: TR from index 1 is 2, 5, 3, 12. Seed (2+5)/2 = 3.5;
the next two values must be 3.25 and 7.625. Baseline tail: 2, 3.5, 3.25.
Patched tail: 3.5, 3.25, 7.625. Both passed prefix invariance: that test
alone does not catch a backward shift. Empty OBV changed from [0] to [].
The reporter's four bars also produced 2.25 and 5.125 on integration.
TA-Lib is a dev reference, not a live market request. Flat RSI/CCI remain
explicit differences; ADX/MACD comparisons allow seed settling.

[#170](https://github.com/pengpengyi92/dsh-quant/pull/170) 29992e0 realizes price ratios and exit fees in
all six signal/stop paths. MA(2,3), prices 5,4,3,4,5,6,10,10,10,9,8,7:
entry 6, exit 8, fees 10 bp each side. Final equity 1.330668 (rounded)
= 8/6 * 0.999^2, not just 0.999^2. Trade returns remain gross.
[#171](https://github.com/pengpengyi92/dsh-quant/pull/171) 7601b2c includes that commit; retain its additional
nonempty Bollinger exits and per-bar cash/units tests. Reviewed t+1 IC
alignment, explicit source fallback, as-of checks and preview-only claims.
[#172](https://github.com/pengpengyi92/dsh-quant/pull/172) 9646b0b: Bitpont directory and offline snapshot
validation only; no claim of historical coverage or redistribution rights.

## Gates and delivery

Old optional lock: two high findings on the ws dependency chain. e2eb141
pins ws 8.23.4 under ccxt 4.5.92 only. No forced downgrade or audit change.
Clean example install with scripts off, then
`npm audit --prefix demos/ccxt-public --omit=dev --audit-level=moderate`: zero.
Offline CCXT benchmark rejected null volume; pack guard passed.

- `npm test`: 504 passed, 0 failed, 1 MACD first-index convention skipped.
- `npm run test:cov`: 96.02% lines. Build, typecheck and benchmark smoke passed.
- `npm run test:compat`: 59 registered, 56 passed, 3 live tools unverified.
- [#175](https://github.com/pengpengyi92/dsh-quant/pull/175) retained all four original heads. [Combined checks](https://github.com/pengpengyi92/dsh-quant/actions/runs/51803114329) 7/7; [master](https://github.com/pengpengyi92/dsh-quant/actions/runs/51803371612) 7/7 including five host versions. Identical trees. These are not reruns of historical PR checks.
- GitHub shows all four merged and #166/#173 closed. Desktop #105 and publication remain separate.

## Community follow-up

- [Thanked Citrus086](https://github.com/pengpengyi92/dsh-quant/pull/170#issuecomment-8069305617); [invited mario4tier](https://github.com/pengpengyi92/dsh-quant/issues/173#issuecomment-8069272157) to continue indicator regression work. No assignment or obligation.
- [Pakt reply](https://github.com/pengpengyi92/dsh-quant/issues/2#issuecomment-8069303134): reproduced 1/1/2 in JS with adjacent string IDs at 2^53. Request synthetic identity and observation-time tests.
- [Signalview reply](https://github.com/pengpengyi92/dsh-quant/discussions/164#discussioncomment-20737968): invite an offline, outcome-blind entry fixture. Verify data rights separately. Neither intake is a live integration.
