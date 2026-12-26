# DSH Quant Catalog Database

This database belongs exclusively to **dsh-quant**. It inventories the repository's public data-source candidates, in-repo data-channel guide, native market providers, third-party data plugins, FICC reference libraries and visualization references.

It is **not** the PQuant Research Database. No PQuant employer/fund/strategy/factor/job records, private research, customer data, credentials, API keys, raw market data or proprietary PDAT implementation belong here.

## Design

- SQLite is the query target; committed source of truth is `schema.sql` + `seed.sql`.
- The generated `dsh_quant_catalog.sqlite` is a local build artifact and is intentionally not committed.
- `catalog_item` deduplicates canonical repositories/providers; `catalog_entry` preserves each collection's distinct classification and review state.
- `source_evidence` stores immutable evidence references; `catalog_link` stores searchable websites, GitHub repositories, API documentation and source URLs as typed rows; `data_access_profile` separates authentication, pricing, quota, permitted use and redistribution.
- `metadata_json` preserves source-specific fields such as channel cost/access notes without flattening provenance.

## Module and contribution registry

The catalog is shared by the five internal pipeline modules and their plugin slots:

| Pipeline module | Source package | Plugin slot |
|---|---|---|
| PDAT | `dsh-data` | data |
| PAAT | `dsh-alpha` | alpha |
| PCPT | `dsh-ml` | combo |
| PRT | `dsh-risk` | risk |
| PET | `dsh-execution` | execution |

`catalog_item_module_link` explicitly assigns catalog entities to PDAT/PAAT/PCPT/PRT/PET without implying runtime integration. TuShare Pro (`waditu/tushare`) is already present in three catalog collections (data-source discovery, FICC reference and data-guide channel); this link assigns it to **PDAT** while retaining `LINK_ONLY` / `GUIDE_ONLY` / metadata-reviewed states. It does not claim an authenticated request or commercial data rights.

`contribution_record` keeps public contributor attribution, PR URL/number, upstream head and merge commit SHAs, target release, feature summary and validation evidence. `contribution_module_link` allows one contribution to touch several modules (for example, host compatibility). `module_release` tracks module version, merge status, CI receipt and actual publication separately. Unknown module-specific version numbers remain unset rather than guessed.

## Searchable website and documentation registry

Every catalog item can have multiple typed links in `catalog_link`, rather than hiding URLs only inside free-form notes or JSON. Link types distinguish official websites, repositories, API documentation, source documentation and canonical references. `v_catalog_links` exposes all URLs; `v_module_catalog_links` joins them to PDAT/PAAT/PCPT/PRT/PET.

TuShare Pro has separate records for its official website (`https://tushare.pro`), GitHub SDK repository (`https://github.com/waditu/tushare`) and official API documentation. The database records link provenance and catalogued status; it does not claim that every link has been live-tested or that API access/data redistribution is licensed.


## Minimum submission fields (flexible intake)

We accept incomplete submissions and do **not** require every metadata field to be filled in. The minimum profile for an accepted/catalogued resource is:

1. **Name** — required (catalog_item.display_name).
2. **Website / landing page** — required as at least one usable primary website, product page or public repository link (catalog_link). A GitHub repository can serve as the landing page when no separate product website exists.
3. **Owning module** — required (catalog_item_module_link): PDAT, PAAT, PCPT, PRT or PET.

Everything else is optional at submission time: source repository (if different from the landing page), API documentation, SDK/package name, provider type, version/commit, license, pricing, authentication, quota, supported markets/data types, validation evidence, runtime status and notes. Unknown fields should stay NULL/UNKNOWN rather than be guessed.

Incomplete discoveries can remain as drafts. v_catalog_profile_completeness flags whether the minimum three fields are present; maintainers can use it to identify records needing follow-up. This is intentionally a review convention, not a schema constraint that blocks early leads.

## PRT risk-repository discovery and PAAT research-paper registry

The PRT module now has a discovery list of public risk-related repositories. These are **candidates only**, not approved or integrated plugins. Each is recorded with repository URL, observed language/license/activity metadata, scope notes and a review status. A missing license means no code reuse until permission is clarified.

The PAAT module has a structured `research_publication` registry for public paper metadata and a many-to-many module mapping. The initial records include **Trading Volume Alpha** (SSRN 4802345; earlier NBER Working Paper 33037) and **Explaining Realized Returns: Roll's R² 40 Years Later** (SSRN 7544058). Paper records store authors, year, working-paper/journal status, abstract summary and links; the database does not rehost full text. Chalpha is separately catalogued as a research platform, not as a paper.

See `v_module_research_papers` for PAAT paper lookup and `v_module_catalog_links` for repository, official website and documentation links.

## PRT risk-repository discovery and PAAT research-paper registry

The PRT module includes five public risk-related repository candidates: `pr1m8/wraquant`, `kathachn/QuantRiskLab`, `pcsadz4/quantdesk`, `LilianBertrand/Risk_Management_Dashboard` and `mattjackson7/monte-carlo-risk-engine`. They are discovery records, not approved/integrated plugins. Four have an identified MIT license; QuantRiskLab has no LICENSE file in the inspected repository and is marked `NOASSERTION` — do not reuse its code until permission is clarified. The wraquant README describes a broad Python quant/MCP stack, while the other candidates focus on portfolio risk, VaR/ES, stress testing and backtesting. All require independent API, dependency, numerical and test review before integration.

The PAAT research registry includes `Trading Volume Alpha` (2026 SSRN version 4802345; earlier NBER Working Paper 33037, October 2024) and `Explaining Realized Returns: Roll's R² 40 Years Later` (2026 SSRN 7544058), both listed on Chao Zhang's HKUST(GZ) faculty page. It also lists Chalpha (`https://chalpha.ac.cn/`) as a separate research platform for historical price-pattern exploration using CNN/representation learning — it is **not** the Trading Volume Alpha paper. Paper metadata and public links are stored; full texts are not rehosted.

## Initial inventory

Seed snapshot: 2026-12-26. It imports existing repository snapshots and directory entries:

| Collection | Entries | Meaning |
|---|---:|---|
| `data-source-discovery` | 11 | Data/SDK/MCP/storage/ETL candidates from the 2026-11-14 review |
| `data-guide-channel` | 17 | Channels documented by the built-in `quant_data_guide` knowledge base |
| `builtin-market-provider` | 6 | Native provider identifiers in `src/dsh-data/market.ts` |
| `data-plugin-directory` | 4 | Third-party connectors listed in `plugin/data/README.md` |
| `ficc-reference` | 45 | FICC code/research resources; not all are data providers |
| `visualization-reference` | 12 | Charting/reporting references; not data feeds |
| `risk-plugin-candidate` | 5 | Public PRT repository candidates; discovery only |
| `research-paper` | 2 | Public PAAT working-paper records |
| `alpha-research-tool` | 1 | Chalpha research platform reference |
| **Total entries** | **103** | **90** distinct catalog items after repository/provider deduplication |

The initial contribution ledger includes five external contributor PRs (Mario4tier, Noahkhomer18, Citrus086, Yuren0312 and hufeide), with original PR/commit attribution preserved. New contributions should arrive through PRs/issues and be entered only after review; do not edit historical attribution silently.

The original source snapshots retain their observation dates and limitations. Data-guide cost/access notes are copied as repository documentation, not current price quotes. Native-provider records confirm code paths, not live endpoint availability. Directory listing is not runtime verification. A code license does not grant rights to use or redistribute underlying data.

## Build a local SQLite database

Requires the SQLite CLI (SQLite 3.35+):

```sh
sh database/build.sh
```

On Windows PowerShell:

```powershell
.\\database\\build.ps1
```

The build runs `PRAGMA integrity_check` and prints row counts by collection. CI also builds and uploads `dsh-quant-catalog-sqlite` as a downloadable workflow artifact on successful runs (90-day retention). The generated database is ignored by Git; commit schema/seed changes, not local database files.

## Query examples

See [queries.sql](queries.sql). Useful starting points:

```sql
SELECT * FROM v_data_sources ORDER BY collection, display_name;
SELECT * FROM v_unverified_integrations ORDER BY collection, display_name;
SELECT collection, COUNT(*) FROM catalog_entry GROUP BY collection ORDER BY collection;
SELECT code_license, COUNT(*) FROM catalog_entry GROUP BY code_license ORDER BY COUNT(*) DESC;
```

## Governance rules

1. Keep code license, data-use terms, API authentication, price/quota and redistribution rights separate.
2. Keep `LISTED_ONLY`, `LINK_ONLY`, `GUIDE_ONLY`, `NOT_RUN`, `REFERENCE_ONLY`, `BUILT_IN`, optional demos and runtime-verified states distinct.
3. Store primary-source URLs, pinned commit/blob evidence and observation dates when available; do not invent observation dates for undated guide entries.
4. Unknown rights are not permission. Never store keys, private endpoints, account identifiers or downloaded vendor data.
5. Update source snapshots first, then regenerate `seed.sql`; do not silently overwrite historical evidence.
6. This is the public DSH Quant ecosystem catalog only. Keep PQuant's private SQL registry separate.

## Public JSON snapshot for DSH Quant IDE

The canonical SQLite schema and seed can be exported to `database/catalog.json` with:

```sh
python scripts/export-catalog.py --output database/catalog.json
```

The `Publish public catalog snapshot` GitHub Action regenerates this file after changes to the schema, seed or exporter. Consumers can fetch the public snapshot from:

`https://raw.githubusercontent.com/pengpengyi92/dsh-quant/master/database/catalog.json`

The snapshot includes resource/module ownership, typed links, source entries, access profiles, public paper metadata, contribution history, module release records, source commit and generation timestamp. It is public metadata only; it is not a remote SQL endpoint and does not grant underlying provider/data redistribution rights.
