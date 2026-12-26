# Release delivery TODO

## v0.93.0 — Reliability, Benchmark & DSH Quant Catalog (2026-12-26)

- [x] Confirm current `benchmark/smoke.ts` has deterministic seeded fixtures, untimed warm-up/validation, eight cases, 100 measured iterations, per-call averages and the existing 2,000 ms smoke ceiling. Latest master CI is green; retain the actual run receipt in the PR/release record.
- [x] Add a DSH Quant-only relational catalog bootstrap with normalized item/entry/evidence/access tables and SQL query cookbook.
- [x] Seed existing 11 data-source discovery records, six native market providers, four listed data-plugin entries, 45 FICC references and 12 visualization references; preserve source-specific observation dates and validation boundaries.
- [x] Keep PQuant Research data, private PDAT implementation, credentials, raw vendor data and customer information out of this repository/database.
- [x] Run SQLite schema/seed/integrity checks on the release branch; verify all six collection totals, 82 unique catalog IDs, 95 evidence rows and 30 access profiles.
- [x] Execute every SQL cookbook query in CI; reject empty catalog IDs.
- [x] Run `npm ci`, `npm test`, `npm run bench`, coverage, package consumer tests and all five host compatibility jobs on the release branch (CI run [51945291624](https://github.com/pengpengyi92/dsh-quant/actions/runs/51945291624)).
- [ ] Resolve npm publishing configuration with an explicitly authorized npm Trusted Publisher or maintainer-managed credential; GitHub Actions currently fails at `npm publish` after build/tests pass. Repository file changes cannot create or inspect the required secret/trusted-publisher settings.
- [ ] After all gates pass, prepare v0.93.0 release notes and exact GitHub/npm artifact verification. Do not create or move tags before publisher setup and approval.

## Existing follow-up queue

- [ ] P1: agree on flat RSI and CCI conventions before further indicator changes; retain hand baselines and reference comparisons.
- [ ] P1: reproduce Desktop #105 with sanitized details; verify chart adapter on an actual host.
- [ ] P2: add deterministic inventory and queue simulation before claiming full #112 market-making coverage.
- [ ] P2: scope an authorized second-source or persistence/recovery experiment; do not treat closed bars as historical PIT proof or commercial authorization.
- [ ] P1: review FICC/data-plugin submissions with reproduction, license and contributor-credit gates.
