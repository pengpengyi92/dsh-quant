# Bitpont REST v1 · gmx.markets 渠道审核

2026-12-20（北京时间）｜建议按 [SiftingIO 先例](SIFTINGIO.md) 附条件收录为 `api-platform`，只做渠道导航。基线 master `0afe0c1cea09f1e4c7135066a90c130cf0edc4e9`。

[Issue #2 投稿](https://github.com/pengpengyi92/dsh-quant/issues/2#issuecomment-7849299359) 来自 @bitpont，自述 Bitpont 团队，身份未独立认证。按 [贡献指南](../../CONTRIBUTING.md) 与 [插件目录](../../plugin/data/README.md) 分层评估。

| 层次 | 结论 |
|---|---|
| 目录 | 可用 quant_data_guide(channel="bitpont") 查询。公开、低门槛、结构化 GET，无参数，不宣称有服务端筛选或语义搜索。仅覆盖 Arbitrum 部分 GMX 市场的多空未平仓量快照，无历史序列。 |
| 接口 | 两次匿名 GET，一次独立观测。仅第二次完整检查。ready 只检查本地凭据门槛。 |
| 权利 | 目录仅含元数据、合成样例及本地检查代码。未获得行情再分发授权。 |
| 质量 | 未与 GMX 链上同区块数据对账，覆盖、数值准确性、持续可用率、延迟分布和 PIT 均未验证。保持未知渠道评级，不作官方或回测推荐。 |
| 插件 | 未注册 provider、安装 SDK 或测试 Loader、MCP、端到端兼容性。目录查询不发网络请求。 |

## 官方资料与边界

- [API Reference](https://www.bitpont.com/developers/api-reference/) 与 [OpenAPI](https://www.bitpont.com/assets/docs/bitpont-openapi.json) 下载核对。OpenAPI 3.1.0，info.version 1.36.0，SHA-256 为 `8329e98d9206ca36da2348c2f2c9a94e2f9d6929a8ac18ca870aa8f520ecf279`。GET /read/gmx.markets 的 200 响应引用通用 ReadResult。state 可为 available、partial、stale，observedAt 非必填且可空，data 只约束为对象。未找到市场行级强类型定义。HTTP 200 不保证完整。
- [免费访问页](https://www.bitpont.com/developers/free-access/) 列出免密钥请求，默认每 IP 每分钟 30 请求单位，每服务进程免费流量共享每分钟 300、每 24 小时 10,000 单位。活跃上游读取每客户端 2、免费用户合计 4。共享预算可提前耗尽，配置可变，无公共 uptime SLA。读取 RateLimit-Remaining，429 按 Retry-After 等待，未压测。符合条件的市场读可共享缓存至多 15 秒。servedAt 表示响应服务时间，cachedAt 表示缓存创建时间，observedAt 表示源观测时间。
- [服务条款 § Public integration materials license](https://www.bitpont.com/terms/) 允许按条件将明确公开下载的第一方 SDK、声明、示例和 API 文档用于集成，包括商业应用。大量复制需保留声明并标明实质修改。第三方权利仍适用。未找到据此可自由再分发行情的授权。在长期缓存、内部研究、商业展示、衍生发布、转售或 AI/ML 训练前，逐项确认服务条款和上游许可。

## 证据分层

**投稿者报告**　2026-12-19 02:12:11 北京时间返回 available / arbitrum，observedAt 为 1797617531257，共 2 行、2 个通过其基础检查的地址。投稿脚本未验证地址格式、大小写碰撞和行时间。

**独立抽查**　2026-12-20 北京时间，无注册、密钥或钱包。第一次只读取响应前缀，servedAt 为 1797746075275。第二次 HTTP 200，servedAt 为 1797746083013，cachedAt 为 1797746075275。两次 observedAt 均为 1797746075274（13:54:35.274）。第二次响应头 RateLimit-Limit 为 30、Remaining 为 29，不能据此推断缓存计费方式或共享额度执行情况。

第二次为 available / observed / arbitrum，ETH、BTC 两行，available 均为 true。两个唯一市场地址，重复 0、检查字段缺失 0、不可用 0。两行 updatedAt 均为 1797746073345，早于观测 1,929 毫秒，服务时间晚于观测 7,739 毫秒。时间差不能解释为网络延迟。四个持仓值均为 37 位 ASCII 十进制字符串，全部超过 Number.MAX_SAFE_INTEGER。保留原串，仅在同一市场内用 BigInt 比较。未确认计价单位或缩放规则，不作美元、代币 decimals 换算或跨市场求和。

**离线规则**　行级 updatedAt 的市场更新时间含义、Unix 毫秒口径及 longInterest / shortInterest 的多空含义来自投稿，与样本形式相符。检查器采用保守研究规则，要求 13 位毫秒、updatedAt ≤ observedAt ≤ servedAt，出现 cachedAt 时检查其位于后两者之间。只接受 available 且 freshness 为 observed 的完整快照。按网络和小写市场地址查重，重复组全隔离，返回原行索引和原因，不修改原输入，不补零。未设置任意最大行龄，过期阈值待供应商说明。合成测试覆盖大小写碰撞、缺字段、不可用、非整数、超安全精度、缓存及异常时间。线上未观察到异常行，未验证供应商异常时的实际返回。

## 复核与后续

在仓库根目录安装锁定依赖后运行。末行是可选匿名实时复核，会消耗额度，仅打印汇总及异常索引，结果会随时间变化。

```bash
npm run build && npm run typecheck
node --import tsx --test tests/*.spec.ts
curl -fsS --max-time 15 https://www.bitpont.com/api/v1/read/gmx.markets | node scripts/check-bitpont.mjs
```

请供方补充版本化行 schema、单位与缩放、覆盖清单、不可用行的省略或保留策略、更新时间与区块关系，以及用途许可。后续在许可范围内按不同 observedAt 采样，匹配链上同市场、同口径、同区块核对，报告缺失率、重复率及差异。若做 PIT 归档，另记本地首次接收时间。正式接入另行验证故障隔离和工具契约。
