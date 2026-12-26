# DSH Quant Public Resource & Research Registry Update

- **Title:** Public Resource & Research Registry Expansion
- **Timestamp:** 2026-12-26 21:00 Asia/Shanghai
- **Repository:** pengpengyi92/dsh-quant
- **Scope:** Database catalog, module ownership, public resource discovery, PAAT papers and community contribution workflow

## Summary

This update extends DSH Quant's repository-local SQLite catalog into a searchable public resource registry. It is a catalog/community/documentation milestone; it does not imply that every listed project has been integrated or runtime-tested.

## Module architecture

| Module | Domain | Registry focus |
|---|---|---|
| PDAT | Data | Providers, data sources, SDKs, API docs |
| PAAT | Alpha | Public papers, factors, signals, research tools |
| PCPT | Model & Portfolio | Backtesting, ML/DL/RL and portfolio research |
| PRT | Risk | Risk libraries, VaR/ES, stress and validation tools |
| PET | Execution | Execution, order lifecycle and market-making tools |

## Database capabilities

- `catalog_link`: typed website, repository, package, API documentation and source-evidence URLs.
- `v_catalog_links` / `v_module_catalog_links`: global and module-scoped URL search.
- `catalog_item_module_link`: explicit resource-to-module ownership.
- `contribution_record` / `contribution_module_link`: public contributor and PR/commit attribution.
- `module_release`: module release and publication state.
- `research_publication` / `publication_module_link` / `v_module_research_papers`: bibliographic records for PAAT research.

Minimum accepted resource profile: **Name + Website/Landing Page + Owning Module**. A public GitHub repository can be the landing page if no separate website exists. All other metadata is optional at intake; incomplete discoveries can remain drafts.

## New public resource batch

### PRT — Risk candidates

1. [wraquant](https://github.com/pr1m8/wraquant) — MIT; broad Python quant toolkit with risk/GARCH/regime/backtesting/MCP claims; needs independent API and test audit.
2. [QuantRiskLab](https://github.com/kathachn/QuantRiskLab) — VaR/ES, Monte Carlo, stress and backtesting; no LICENSE file identified in the inspected repository; reference-only pending permission clarification.
3. [QuantDesk](https://github.com/pcsadz4/quantdesk) — MIT; Markowitz, VaR/CVaR and OOS backtesting.
4. [Risk Management Dashboard](https://github.com/LilianBertrand/Risk_Management_Dashboard) — MIT; portfolio risk, VaR backtesting and stress testing.
5. [Monte Carlo Risk Engine](https://github.com/mattjackson7/monte-carlo-risk-engine) — MIT; correlated Monte Carlo, component VaR and Kupiec POF.

All five are discovery candidates only. No source code was copied into DSH Quant and no runtime integration is claimed.

### PAAT — Public research papers

1. [Trading Volume Alpha](https://papers.ssrn.com/sol3/papers.cfm?abstract_id=4802345) — 2026 SSRN version; earlier [NBER Working Paper 33037](https://www.nber.org/papers/w33037). Research theme: volume prediction and net-of-cost portfolio alpha.
2. [Explaining Realized Returns: Roll's R² 40 Years Later](https://papers.ssrn.com/sol3/papers.cfm?abstract_id=7544058) — 2026 SSRN working-paper record. Research theme: generative-AI extraction of interpretable textual reasons for returns.
3. [Chalpha](https://chalpha.ac.cn/) — separately recorded research platform for historical price-pattern exploration; not a paper.

Only bibliographic metadata, summaries and public links are stored. Full texts are not rehosted.

## Community workflow

- [Issue #179](https://github.com/pengpengyi92/dsh-quant/issues/179) is the public database-backed contribution-tracking coordination point.
- [Issue #27](https://github.com/pengpengyi92/dsh-quant/issues/27) links the workflow to the plugin intake.
- Historical contributors have been informed; original attribution remains preserved.
- Next update cycle: review open PRs for technical correctness, module mapping, licensing, tests and CI, then merge eligible changes in a coordinated release.

## Merged PRs and CI evidence

- [PR #180](https://github.com/pengpengyi92/dsh-quant/pull/180) — searchable website/API documentation registry and flexible minimum profile. [CI #51948640502](https://github.com/pengpengyi92/dsh-quant/actions/runs/51948640502) passed.
- [PR #181](https://github.com/pengpengyi92/dsh-quant/pull/181) — five PRT risk candidates and PAAT paper registry. [CI #51949624126](https://github.com/pengpengyi92/dsh-quant/actions/runs/51949624126) passed.

## Next maintenance cycle

Review queued/open PRs and community submissions, check the five module assignments, source URLs, licenses and validation evidence, then merge eligible changes in a coordinated release. Do not imply a new npm release until registry publication is independently verified.
