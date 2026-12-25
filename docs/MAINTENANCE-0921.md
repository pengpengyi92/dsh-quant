# Reliability / IDE maintenance · 2026-12-15 · candidate

## Decision

Hold the release. No tags, publication, or merges. Initial core master 0afe0c1; IDE master 61eb7b3. The maintenance branch includes Citrus086's unmodified proposal 29992e0, **not** a claim that #170 has landed. Review its original authorship and checks before integrating either branch. Follow-up numerical snapshot 14fa9be is pinned in the IDE; market-only changes after that do not change its imports.

## Maintenance queue

Opening audit: 20 open issues, one PR and 113 discussion subjects, with recent replies inspected for actionable inputs. No open UI issues or PRs; discussions disabled there.

| Thread | Disposition and evidence |
|---|---|
| [166](https://github.com/pengpengyi92/dsh-quant/issues/166) / [170](https://github.com/pengpengyi92/dsh-quant/pull/170) | Bug reproduced. MA(2,3) on 5,4,3,4,5,6,10,10,10,9,8,7 buys at 6, sells at 8, 10 bp each side. Old final equity 0.998001; proposed 1.330668. Follow-up cash/units ledger checks every bar, including open positions, fees, stops, targets, multiple and flat trades; truncation checks causality. PR fixture had zero Bollinger exits, now independently exercised. Leave open through integration. |
| 105 | Desktop DepGraph error remains unverified. CLI loader success does not test Desktop. Need sanitized installer version, OS, steps and first cause, not credentials. |
| 107 | Contributor KaustubhBarve volunteered. Branch provides a reproducible reference for comparison, not acceptance of a contributor patch. Keep coordination open. |
| 108 | Only an explicit fallback=okx on Binance USDT spot and supported intervals, limit 1–300. A location refusal can switch to an independent venue once. No retry of 429, cancellation or generic failures. Return actual provider; no splicing. [OKX bar units](https://www.okx.com/docs-v5/en/) and UTC variants for longer fallback bars; verify access rights, venue differences and timestamps. No live validation. |
| 6 | Partial: versioned chart panels plus classic import; not a full dsh-chart host implementation. |
| 112 | Keep open: single-asset daily paper fills are not market making. Need independent quote, inventory, queue and adverse-selection fixtures. |
| 2, discussion 164 | Recorded aprsn's revised SiftingIO caps as contributor-reported. Siebly / Hyperliquid funding example from harbourlark is a community reference, not a verified integration. Require hour-boundary, funding units, gaps, publication and rights checks. |
| 51 | External directory listing verified in [source](https://github.com/the-beating-light-of-the-nail/awesome-dsh-plugin-stock); acknowledgement already posted. Informational, no outstanding fix. |
| 1, 3, 5, 9, 12, 27, 109, 152 | Long-running quality, factors, workflows, domains, execution, plugin and FICC contribution calls; retain participation. |
| 4, 14, 16, 17 | Community references and product discussions, not reproducible defects. |

## Local evidence

Windows, Node 24.18.0, project-pinned TypeScript and tsx. No live market calls in the acceptance run. From repository root:

```sh
node node_modules/typescript/bin/tsc -p tsconfig.json
node node_modules/typescript/bin/tsc --noEmit
node --import tsx --test tests/*.spec.ts
node --experimental-test-coverage --import tsx --test tests/market-fetch.spec.ts
node --import tsx scripts/review-136-smoke.ts
node --import tsx benchmark/smoke.ts
```

Build passed. Both script and market-test typecheck configurations passed using the local compiler. Initial #170 suite 369 passes. First expanded pass 376/378: two stale decay expectations counted t+2 as first horizon. Raw vector check confirms four, three and two valid pairs for h=1,2,3 on five observations. Corrected those examples, retained alternating-sign regression, 378/378; added UTC test, **379/379**, no skips. Market-only run 22/22, market.ts 97.66% lines, 86.90% branches. The optional moving-market verifier now reconciles a ledger rather than a fixed trade count. Live market values not asserted or verified.

Runtime smoke registered 59, deterministic 56/56, 3 live unverified. [CI for 29992e0](https://github.com/pengpengyi92/dsh-quant/actions/runs/46915174901) passed main tests and five host/consumer jobs (0.1.0-rc.6, 0.2.0-rc.2, 0.2.1-alpha.3, 0.2.1-rc.2 and 0.2.1-rc.5). The separate CCXT example failed its ws dependency audit. No lockfile bypass. Those host checks are **not** verification of this new candidate, a Desktop installer or an installed published artifact. Require fresh green CI, consumer verification and separate release authorization.

The README rewrite briefly broke the ADIA index regression (378/379). Restored the direct research link, then reran unchanged tests: 379/379, no skips. Windows Store Python alias unavailable; using the installed interpreter by full path with -B -m unittest discover -s tests -p test_visualization_catalog.py -v gave 4/4. Both candidate README local-link checks passed. The desktop and mobile IDE checks also passed against the Cloudflare branch preview.

## Benchmark receipts

Identical fixture SHA-256 `1de462cee023fa971bfc718bbb145dc6bb1f8a0e7d89e96f0dc8dc029014b1d3` on both runs. Each value is mean ms/call over 100 iterations after warm-up, not a speed claim.

| Fixture | A | B |
|---|---:|---:|
| SMA 1k | 0.012 | 0.011 |
| SMA 10k | 0.065 | 0.064 |
| EMA 10k | 0.058 | 0.081 |
| RSI 10k | 0.165 | 0.655 |
| MACD 10k | 0.455 | 0.499 |
| MA crossing 365 | 0.046 | 0.065 |
| Factor 240 | 0.210 | 0.234 |
| Drawdown 10k | 0.186 | 0.183 |

## Cross-repository demo

[IDE source](https://github.com/pengpengyi92/dsh-quant-ui/tree/codex/research-ide-020) · [Candidate site](https://research-ide.dsh-quant-site.pages.dev/) · [Candidate IDE](https://research-ide.dsh-quant-ui.pages.dev/). UI release and core package publication are separate decisions. Seed 170, 365 synthetic daily observations; strategy ended below buy-and-hold. Not evidence of tradability.
