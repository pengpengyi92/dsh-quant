# dsh-quant

A plugin toolkit for DeepSeek Harness and a numerical core for the dsh-quant Research IDE. Methods open, secrets internal.

![Research IDE · seeded synthetic experiment](website/assets/research-ide.png)

## Latest News

**0.92.1 candidate · 2026-12-15** — closed-trade accounting, factor horizon alignment, market provenance and deterministic benchmarks. Not a published package. [News archive](NEWS.md) · [Change log](CHANGELOG.md) · [Maintenance review](docs/MAINTENANCE-0921.md).

## Quick Start

For the previous public package use `dsh plugin --profile web add dsh-quant@0.92.0` in a compatible host. For candidate source use Node 24 with the locked dependencies already installed:

```sh
node node_modules/typescript/bin/tsc -p tsconfig.json
node --import tsx --test tests/*.spec.ts
node --import tsx benchmark/smoke.ts
```

## Product Overview

Everything is a plugin. The host discovers 59 research tools, each with an input contract. Strategies, credentials and customer data stay outside this repository. Market access is optional; no live execution account is needed for synthetic experiments.

## Research IDE

[Browse the IDE](https://github.com/pengpengyi92/dsh-quant-ui) · [Candidate demo](https://research-ide.dsh-quant-ui.pages.dev/) · [Project site](https://dsh-quant-site.pages.dev/). The web client runs a pinned numerical subset, not a connected agent. [Chart contract](src/research-contract.ts).

## Architecture

![System boundaries](assets/architecture/system.svg)

[dsh-quant system](assets/architecture/system.svg) · [Research IDE](assets/architecture/ide.svg) · [Research workflow](assets/architecture/workflow.svg) · [Research tool lifecycle](assets/architecture/agent.svg) · [Experiment lifecycle](assets/architecture/experiment.svg)

## Core Modules

[Market data](src/dsh-data) · [Alpha](src/dsh-alpha) · [ML and strategy](src/dsh-ml) · [Risk](src/dsh-risk) · [Execution](src/dsh-execution) · [Ecosystem tooling](mcp/tools.json).

## Research Workflow

PDAT validates prices and publication times. PAAT pairs signal t with return t+1. PCPT simulates positions, PRT measures risk and PET records paper execution. Keep findings separate from forecasts and synthetic data separate from actual observations.

## Examples and Demos

- [Demos](demos) · [Fixed fixtures](benchmark/smoke.ts) · [FICC reference catalog](ficc/README.md).
- For a reproducible browser run use the synthetic BTC-USD scenario, seed 170. Compare strategy and passive gross returns, inspect paper costs and export a report. Neither curve is historical performance.

## Documentation

[Quant history](quant-history/README.md) · [ADIA research](quant-history/adia.md) · [ADIA source map](quant-repo/adia.md) · [Code catalog](quant-repo/README.md).

[Agent guide](AGENTS.md) · [MCP guide](mcp/AGENT_GUIDE.md) · [Research guides](docs) · [Benchmarks](BENCHMARK_CARD.md) · [Earlier README and technical essays](https://github.com/pengpengyi92/dsh-quant/blob/0afe0c1cea09f1e4c7135066a90c130cf0edc4e9/README.md).

## Development Roadmap

[Priorities](TODO.md): current consumer/host matrix, independent Desktop reproduction, chart interoperability, fill-model evidence.

## Contributing

See [CONTRIBUTING](CONTRIBUTING.md). Include a deterministic failing fixture and evidence after the fix. Keep optional providers separate from offline tests.

## Acknowledgements

Thanks to [Citrus086](https://github.com/pengpengyi92/dsh-quant/pull/170) for the proposed cash-accounting fix, hufeide for compatibility work, and everyone contributing evidence, tests and public source references.

## License

[MIT](LICENSE). Provider and dataset terms are independent.
