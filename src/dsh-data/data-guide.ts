/**
 * A 股 / 跨市场金融数据渠道知识库（零依赖、零网络，随包分发）。
 *
 * 定位（DeepQuant Harness 原则）：本插件不提供数据 API、不为数据付费；
 * 提供的是渠道导航——哪里有什么数据、费用与门槛、怎么接入、教程在哪里，
 * 把数据成本决策权交给用户。
 *
 * 内容来源：官方文档与社区教程调研；渠道的复核日期与限制见 notes。
 */

export interface DataChannel {
  /** 渠道标识（英文小写，可查询） */
  name: string
  /** 展示名 */
  displayName: string
  /** 渠道类型 */
  category: 'python-lib' | 'api-platform' | 'terminal' | 'official-exchange' | 'index' | 'dsh-plugin'
  /** 官网/文档地址 */
  url: string
  /** 费用与门槛 */
  cost: string
  /** 数据类型（用于按类型查询） */
  dataTypes: string[]
  /** 接入步骤（要点式） */
  setup: string[]
  /** 教程/文档链接 */
  tutorialUrls: string[]
  /** 最适合的场景 */
  bestFor: string
  /** 补充说明 */
  notes?: string
}

export const DATA_CHANNELS: DataChannel[] = [
  {
    name: 'akshare',
    displayName: 'AkShare',
    category: 'python-lib',
    url: 'https://akshare.akfamily.xyz',
    cost: '免费，无注册门槛',
    dataTypes: ['行情', '财务', '宏观', '基金', '期货', '期权', '港股', '美股', '加密货币', '新闻'],
    setup: ['pip install akshare', 'import akshare as ak', '调用形如 ak.stock_zh_a_hist(symbol="000001", period="daily")'],
    tutorialUrls: ['https://akshare.akfamily.xyz/data/stock/stock.html'],
    bestFor: '快速免费获取 A 股行情与基础数据（数据接口多为爬虫聚合，注意稳定性与合规）',
    notes: '接口免费但底层多为公开网页聚合；大批量抓取注意频率限制与数据源条款',
  },
  {
    name: 'baostock',
    displayName: 'BaoStock',
    category: 'python-lib',
    url: 'http://baostock.com',
    cost: '免费，免注册',
    dataTypes: ['行情', '日线', '分钟线', '复权因子', '财务', '指数'],
    setup: ['pip install baostock', 'import baostock as bs', 'bs.login() 后 query_history_k_data_plus()'],
    tutorialUrls: ['http://baostock.com/baostock/index.php/Python_API%E6%96%87%E6%A1%A3'],
    bestFor: '回测用历史数据（日线/分钟线 + 复权因子），稳定且结构清晰',
    notes: '数据更新有延迟，实时行情能力弱',
  },
  {
    name: 'tushare',
    displayName: 'Tushare Pro',
    category: 'api-platform',
    url: 'https://tushare.pro',
    cost: '积分制：注册即 120 分（基础数据）；2000 分起解锁高频与部分高级数据；积分可付费购买或贡献获得',
    dataTypes: ['行情', '日线', '分钟线', '财务', '指数', '宏观', '基金', '期货', '期权', '港股', '区块链', '另类数据'],
    setup: ['在 tushare.pro 注册并获取 token', 'pip install tushare', 'pro = ts.pro_api(token)', 'pro.daily(ts_code="000001.SZ")'],
    tutorialUrls: ['https://tushare.pro/document/1?doc_id=27', 'https://tushare.pro/document/2'],
    bestFor: '需要规范化、全品种（含期货/期权/基金）数据的中重度量化用户',
    notes: '各接口有不同积分要求；token 不要提交到代码仓库',
  },
  {
    name: 'wind',
    displayName: 'Wind 万得',
    category: 'terminal',
    url: 'https://www.wind.com.cn',
    cost: '机构付费终端（个人难以直接购买）',
    dataTypes: ['行情', '财务', '宏观', '基金', '债券', '期货', '另类数据', '研究报告'],
    setup: ['需要有 Wind 金融终端账号（机构采购）', 'pip install WindPy', 'from WindPy import w; w.start(); w.wsd(...)'],
    tutorialUrls: ['https://www.wind.com.cn/'],
    bestFor: '机构级全量数据与研报；无账号时无法使用',
    notes: '学校/公司如有 Wind 账号，是 A 股数据质量与广度的事实标准之一',
  },
  {
    name: 'ifind',
    displayName: '同花顺 iFinD',
    category: 'terminal',
    url: 'http://quantapi.10jqka.com.cn',
    cost: '机构付费终端（需账号）',
    dataTypes: ['行情', '财务', '宏观', '基金', '债券', '期货', '研报', '事件'],
    setup: ['需要 iFinD 账号', '使用 THS 系列数据接口（Python/Excel 插件）', '参考 quantapi 帮助中心 API 文档'],
    tutorialUrls: ['http://quantapi.10jqka.com.cn/thsft/iFindService/DataInterfaceWeb/Index/get-File?Marked=863746e5ecd9608b82b406ddbc4fd11a&id=318'],
    bestFor: '有 iFinD 账号的机构用户（同花顺生态）',
  },
  {
    name: 'sse',
    displayName: '上海证券交易所',
    category: 'official-exchange',
    url: 'https://www.sse.com.cn',
    cost: '官网数据免费（部分需注册）',
    dataTypes: ['行情', '公告', '债券', '基金', '指数'],
    setup: ['官网 → 市场数据/披露 栏目', '公告与部分数据可直接浏览下载'],
    tutorialUrls: ['https://www.sse.com.cn/market/'],
    bestFor: '官方公告、债券与指数的一手来源（合规与权威性优先）',
  },
  {
    name: 'szse',
    displayName: '深圳证券交易所',
    category: 'official-exchange',
    url: 'https://www.szse.cn',
    cost: '官网数据免费',
    dataTypes: ['行情', '日线', '公告', '指数', '基金'],
    setup: ['官网 → 数据服务 → 数据下载中心', '日线行情、指数等可下载'],
    tutorialUrls: ['https://www.szse.cn/market/index.html'],
    bestFor: '深市官方数据下载（日线/指数一手来源）',
  },
  {
    name: 'csindex',
    displayName: '中证指数',
    category: 'index',
    url: 'https://www.csindex.com.cn',
    cost: '免费',
    dataTypes: ['指数', '指数行情', '指数成分', '指数公告'],
    setup: ['官网 → 指数中心 → 数据下载', '指数点位、成分权重可查可下'],
    tutorialUrls: ['https://www.csindex.com.cn/'],
    bestFor: '指数数据（编制方案、成分、权重）的官方来源',
  },
  {
    name: 'tencent',
    displayName: '腾讯财经行情接口',
    category: 'api-platform',
    url: 'https://gu.qq.com',
    cost: '免费，无 key',
    dataTypes: ['A股行情', '前复权日线'],
    setup: [
      'dsh-quant 内置：quant_market_fetch(provider="tencent")',
      'A股 sh600000 / sz000001 / bj430047，日线 qfq 前复权',
    ],
    tutorialUrls: ['https://github.com/pengpengyi92/dsh-quant'],
    bestFor: '免费前复权 A 股日线',
    notes: '无需凭据；数据源为腾讯财经公开接口，注意使用频率',
  },
  {
    name: 'yahoo',
    displayName: 'Yahoo Finance',
    category: 'api-platform',
    url: 'https://finance.yahoo.com',
    cost: '免费，无 key',
    dataTypes: ['美股行情', '全球行情', '指数', '外汇', '加密货币', '日线'],
    setup: [
      'dsh-quant 内置：quant_market_fetch(provider="yahoo")',
      '美股 AAPL / 指数 ^GSPC / 港股 0700.HK，日线',
    ],
    tutorialUrls: ['https://github.com/pengpengyi92/dsh-quant'],
    bestFor: '美股与全球标的的免费日线（社区最常用的免费美股源）',
    notes: '无需凭据；建议带 User-Agent；偶发限流时可重试',
  },
  {
    name: 'capital-generation',
    displayName: 'capital-generation（dsh 插件）',
    category: 'dsh-plugin',
    url: 'https://github.com/v587d/capital-generation',
    cost: '免费（开源插件）',
    dataTypes: ['A股行情', 'A股财务', '基本面', '金融数据'],
    setup: ['在 dsh 中安装该插件（MCP 金融数据服务器）', '11 个 fin_data__* 工具'],
    tutorialUrls: ['https://github.com/awesome-dsh-plugin/awesome-dsh-plugin'],
    bestFor: '在 dsh 会话内直接查询 A 股金融数据（与 dsh-quant 的行情/渠道知识互补）',
    notes: '第三方开源项目；数据接口与更新频率以仓库为准',
  },
  {
    name: 'dsh-us-stocks',
    displayName: 'dsh-us-stocks（dsh 插件）',
    category: 'dsh-plugin',
    url: 'https://github.com/Realyujie/dsh-us-stocks',
    cost: '免费（开源插件）',
    dataTypes: ['美股行情', '美股财报', '分析师一致预期', '股价历史'],
    setup: ['在 dsh 中安装该插件', '美股行情/财报/一致预期工具'],
    tutorialUrls: ['https://github.com/awesome-dsh-plugin/awesome-dsh-plugin'],
    bestFor: '美股基本面与一致预期数据（dsh-quant 提供免费行情，本插件提供深度数据）',
    notes: '第三方开源项目；数据接口与更新频率以仓库为准',
  },
  {
    name: 'data-mcp',
    displayName: 'LLMQuant Data MCP（MCP 连接器）',
    category: 'api-platform',
    url: 'https://github.com/LLMQuant/data-mcp',
    cost: 'MCP 客户端代码 MIT；数据服务需账号和自有凭据，beta 试用 credits 不等于无限免费；当前付费金额需在官方 pricing/账号中确认',
    dataTypes: ['金融数据', 'agent-native 数据接口', '行情'],
    setup: ['在 llmquantdata.com 注册/登录并确认 credits 与使用条款', '本地 stdio 模式由用户环境安全注入 LLMQUANT_API_KEY，再由 MCP client 启动 @llmquant/data-mcp', '或在 Dashboard 的 Connect 页面生成可撤销托管 MCP URL；完整 URL 视作密钥，不粘贴到 Issue/日志', '通过 Harness/MCP client 的 MCP 配置接入，不把该包当成原生 Cordis 插件直接安装'],
    tutorialUrls: ['https://github.com/LLMQuant/data-mcp', 'https://docs.llmquantdata.com', 'https://llmquantdata.com/pricing'],
    bestFor: 'agent-native 金融数据研究的先行者项目，方法论与接口设计值得学习',
    notes: '2026-11-14 复核：Issue #2、生态目录与渠道库已收录；上游 3ecdeaf、npm 0.7.1、Node.js >=20。MIT 代码许可不授予后台数据再分发权。官网/pricing 返回 403，现金价格、实际注册和凭据 API 调用未验证；详见 docs/data-sources/LLMQUANT.md。上游只读镜像不接受 PR，问题按其 Issue 指引反馈。',
  },
  {
    name: 'chinabond',
    displayName: '中债登（中国债券信息网）',
    category: 'official-exchange',
    url: 'https://www.chinabond.com.cn',
    cost: '估值数据免费（注册后）',
    dataTypes: ['债券估值', '收益率曲线', '债券指数', '托管数据'],
    setup: ['中国债券信息网注册', '中债估值/收益率曲线按需下载', '机构可申请数据接口'],
    tutorialUrls: ['https://www.chinabond.com.cn/'],
    bestFor: '人民币债券官方估值与收益率曲线（FICC 研究基准数据）',
    notes: 'dsh-quant 债券分析（quant_bond）的输入可用中债估值收益率',
  },
  {
    name: 'cfets',
    displayName: 'CFETS 交易中心',
    category: 'official-exchange',
    url: 'https://www.chinamoney.com.cn',
    cost: '部分数据免费',
    dataTypes: ['成交行情', '收益率曲线', '资金利率', '外汇', '利率互换'],
    setup: ['中国货币网数据下载', '本币交易系统数据（机构）'],
    tutorialUrls: ['https://www.chinamoney.com.cn/'],
    bestFor: '银行间市场成交与资金利率（FICC 联动数据）',
    notes: '与 PFIC（内部 FICC）同数据源语言；公开侧只引用公开数据',
  },
  {
    name: 'siftingio',
    displayName: 'SiftingIO Market Data API',
    category: 'api-platform',
    url: 'https://sifting.io/docs',
    cost: '需注册及自有 API Key；各市场 Free：10,000 REST 次/月、60 次/分钟、1 个 WebSocket 连接/5 个标的订阅、1 个 key/1 人；仅内部非商业使用，付费及商用权限按市场、套餐和协议确认',
    dataTypes: ['美股行情', 'ETF', '外汇', '大宗商品', '加密货币', '历史 OHLCV', '实时参考行情', 'agent-native 数据接口'],
    setup: [
      '在 sifting.io 注册，自行确认市场权限、配额与用途许可；API Key 仅从环境变量/秘密管理注入，不提交到仓库',
      'REST：https://api.sifting.io；使用 X-API-Key 请求头；历史 bars 使用 Accept-Encoding: gzip 与 cursor 分页，据投稿者 2026-12-07 补充，stocks 上限 1000、forex/commodities 2000、crypto 5000；调用前复查公开规范',
      'WebSocket：wss://stream.sifting.io/ws/v1；投稿者说明可用首帧认证，优先避免在 URL 中传入凭据；未做带凭据实测',
      '可选官方 SDK：pip install siftingio / go get github.com/siftingio/sdk-go / npm install @siftingio/sdk；官方 MCP 见文档，但未做 dsh 兼容验证',
    ],
    tutorialUrls: [
      'https://sifting.io/docs/quickstart',
      'https://sifting.io/openapi.yaml',
      'https://sifting.io/asyncapi.yaml',
      'https://sifting.io/sdks',
      'https://sifting.io/pricing',
      'https://sifting.io/legal/terms-of-use',
      'https://sifting.io/disclaimer',
      'https://github.com/pengpengyi92/dsh-quant/blob/master/docs/data-sources/SIFTINGIO.md',
    ],
    bestFor: '自行评估跨市场 REST/JSON、WebSocket 与官方 MCP 的研究流程（附条件目录收录；未验证数据质量）',
    notes: '复核日期：2026-11-06；社区投稿：@aprsn（自述 Alper San、SiftingIO 创始人），来源：https://github.com/pengpengyi92/dsh-quant/issues/2#issuecomment-6659567979。仅核验公开文档、规范及 SDK 源码，未执行有效凭据 API 测试，未做正式 dsh 插件兼容性验证。历史深度为供应商声明：支持的股票/外汇 25+ 年、大宗商品 20+ 年、加密货币 10+ 年，依标的/粒度而异。聚合衍生参考值，非交易所原始行情；股票 bars 按规范未作拆股/分红复权。SDK/规范的 MIT 许可不授予行情数据使用权；展示、再分发、历史存储及 AI/ML 用途须按服务和上游许可确认，不代理或分发商业行情。',
  },
  {
    name: 'bitpont',
    displayName: 'Bitpont REST v1 · gmx.markets (Arbitrum)',
    category: 'api-platform',
    url: 'https://www.bitpont.com/developers/free-access/',
    cost: '公开 GET 免费，无需注册、API Key 或钱包。默认每 IP 30 单位/分钟，每服务进程共享 300 单位/分钟、10,000 单位/24 小时，配置可变',
    dataTypes: ['加密货币衍生品快照', 'GMX 多空未平仓量快照', 'Arbitrum 市场快照'],
    setup: [
      'GET https://www.bitpont.com/api/v1/read/gmx.markets',
      '按 observedAt（观测）区分快照，核对 markets[].updatedAt（市场更新），均按 Unix 毫秒检查。servedAt 可能来自缓存',
      '按 network + 小写 address 查重，隔离重复、缺失、过期及 available 非 true 的行，不补零',
      'longInterest / shortInterest 保留十进制整数字符串，仅在同一市场用 BigInt 比较，不按美元或代币 decimals 换算',
    ],
    tutorialUrls: [
      'https://www.bitpont.com/developers/api-reference/',
      'https://www.bitpont.com/assets/docs/bitpont-openapi.json',
      'https://www.bitpont.com/terms/',
      'https://github.com/pengpengyi92/dsh-quant/blob/master/docs/data-sources/BITPONT.md',
    ],
    bestFor: '部分 GMX 市场的多空未平仓量快照结构检查，仅供评估，不提供历史序列',
    notes: '2026-12-20 附条件收录。@bitpont（自述 Bitpont 团队）投稿 https://github.com/pengpengyi92/dsh-quant/issues/2#issuecomment-7849299359 。匿名抽查仅一个观测时点，数据准确性和 dsh 插件兼容性未验证。集成材料许可不授予行情再分发权，存储、商用及训练需核对条款和上游权利。',
  },
]

/** 按渠道名精确查找。 */
export function findChannel(name: string): DataChannel | undefined {
  const lower = name.trim().toLowerCase()
  return DATA_CHANNELS.find(c => c.name === lower || c.displayName.toLowerCase() === lower)
}

export interface GuideMatch {
  channel: DataChannel
  /** 命中原因：渠道名命中或命中的数据类型 */
  matchReason: string
}

/** 按关键词搜索：渠道名/展示名/数据类型/场景描述。返回按渠道名精确度排序的匹配。 */
export function searchChannels(query: string): GuideMatch[] {
  const q = query.trim().toLowerCase()
  if (q === '') return DATA_CHANNELS.map(c => ({ channel: c, matchReason: 'all channels' }))
  const results: GuideMatch[] = []
  for (const c of DATA_CHANNELS) {
    if (c.name.toLowerCase().includes(q) || c.displayName.toLowerCase().includes(q)) {
      results.push({ channel: c, matchReason: `channel name matches "${query}"` })
      continue
    }
    const hitTypes = c.dataTypes.filter(t => t.includes(q) || q.includes(t))
    if (hitTypes.length > 0) {
      results.push({ channel: c, matchReason: `data types: ${hitTypes.join(', ')}` })
      continue
    }
    if (c.bestFor.toLowerCase().includes(q) || c.cost.toLowerCase().includes(q)) {
      results.push({ channel: c, matchReason: `description matches "${query}"` })
    }
  }
  return results
}

export interface ChannelComparison {
  name: string
  displayName: string
  cost: string
  /** 是否覆盖所查数据类型 */
  covers: boolean
  bestFor: string
}

/** 按数据类型对比全部渠道：返回覆盖情况 + 费用门槛。 */
export function compareChannels(dataType: string): { dataType: string; channels: ChannelComparison[] } {
  const dt = dataType.trim()
  const channels = DATA_CHANNELS.map(c => ({
    name: c.name,
    displayName: c.displayName,
    cost: c.cost,
    covers: c.dataTypes.some(t => t === dt || t.includes(dt) || dt.includes(t)),
    bestFor: c.bestFor,
  }))
  // 覆盖的排前
  channels.sort((a, b) => Number(b.covers) - Number(a.covers))
  return { dataType: dt, channels }
}

export interface AdviceRequirements {
  dataType: string
  /** free = 免费优先；low = 可少量付费（积分/小额）；institutional = 有机构账号 */
  budget?: 'free' | 'low' | 'institutional'
  /** research = 研究探索；backtest = 历史回测；official = 权威/合规 */
  purpose?: 'research' | 'backtest' | 'official'
}

export interface AdviceEntry {
  rank: number
  name: string
  displayName: string
  reason: string
}

/** 场景决策：按数据类型 + 预算 + 用途给出渠道推荐排序与理由。 */
export function adviseChannels(requirements: AdviceRequirements): AdviceEntry[] {
  const { dataType, budget = 'free', purpose = 'research' } = requirements
  const covered = DATA_CHANNELS.filter(c => c.dataTypes.some(t => t === dataType || t.includes(dataType) || dataType.includes(t)))
  const entries: AdviceEntry[] = []

  const push = (name: string, reason: string): void => {
    if (!covered.some(c => c.name === name)) return
    entries.push({ rank: entries.length + 1, name, displayName: covered.find(c => c.name === name)!.displayName, reason })
  }

  // 决策树（按预算与用途分叉）
  if (budget === 'free') {
    if (purpose === 'backtest') {
      push('baostock', '免费免注册、历史日线/分钟线与复权因子稳定，回测首选')
      push('akshare', '免费且覆盖广，回测取数兜底')
      push('szse', '深市官方日线下载，权威性补充')
    } else if (purpose === 'official') {
      push('sse', '上交所官方一手来源')
      push('szse', '深交所官方一手来源')
      push('csindex', '指数编制与成分官方来源')
    } else {
      push('akshare', '免费聚合最广，研究探索首选')
      push('baostock', '免费历史数据补充')
      push('csindex', '指数数据官方免费')
    }
  } else if (budget === 'low') {
    push('tushare', '积分制门槛低（注册即 120 分），结构化全品种')
    push('akshare', '免费兜底')
    if (purpose === 'backtest') push('baostock', '历史数据稳定')
    if (purpose === 'official') push('sse', '官方来源补充')
  } else {
    push('wind', '机构级全量与研报，A 股数据质量事实标准')
    push('ifind', '同花顺生态机构数据')
    push('tushare', '补充（积分可购）')
  }
  return entries
}

// ---------------------------------------------------------------------------
// AI-infra 接入视角：把渠道知识库转成 agent 可直接执行的指令。
// ---------------------------------------------------------------------------

/** 渠道接入指令（agent 可执行）。 */
export interface ChannelAccessGuide {
  channel: string
  displayName: string
  /** 接入步骤（copy-paste 级别） */
  steps: string[]
  /** 前置条件（账号/积分/依赖） */
  prerequisites: string[]
  /** 典型调用示例（伪代码） */
  example: string
  /** 失败时的 fallback */
  fallback: string
}

/** 根据渠道名生成 agent 可执行的接入指南（知识库 + 启发式）。 */
export function channelAccessGuide(channel: string): ChannelAccessGuide {
  const c = DATA_CHANNELS.find(x => x.name === channel)
  const name = channel.toLowerCase()
  const base: ChannelAccessGuide = {
    channel,
    displayName: c?.displayName ?? channel,
    steps: c?.setup ?? ['查阅官方文档确认接入方式'],
    prerequisites: [],
    example: '',
    fallback: '',
  }
  const known: Record<string, Partial<ChannelAccessGuide>> = {
    akshare: {
      steps: ['pip install akshare', 'import akshare as ak', 'ak.stock_zh_a_hist(symbol="000001", period="daily")'],
      prerequisites: ['Python 3.7+'],
      example: 'ak.stock_zh_a_hist(symbol="000001", start_date="20240101", adjust="qfq")',
      fallback: '网络受限时换 baostock 或 tushare',
    },
    tushare: {
      steps: ['pip install tushare', 'import tushare as ts', 'pro = ts.pro_api("你的token")'],
      prerequisites: ['注册 tushare 账号，获取 token（120 积分起）'],
      example: 'pro.daily(ts_code="000001.SZ", start_date="20240101")',
      fallback: '积分不足时用 akshare 免费接口',
    },
    baostock: {
      steps: ['pip install baostock', 'import baostock as bs', 'bs.login()'],
      prerequisites: ['免费注册'],
      example: 'bs.query_history_k_data_plus("sz.000001", "date,close", start_date="2024-01-01")',
      fallback: '实时性不足时用 sina/tencent',
    },
    binance: {
      steps: ['无需账号（公开 API）', 'GET /api/v3/klines'],
      prerequisites: ['无'],
      example: 'fetch("https://api.binance.com/api/v3/klines?symbol=BTCUSDT&interval=1h&limit=100")',
      fallback: '地区封锁时换 OKX/Bybit（dsh-quant 自动 fallback）',
    },
    okx: {
      steps: ['无需账号（公开 API）', 'GET /api/v5/market/candles'],
      prerequisites: ['无'],
      example: 'fetch("https://www.okx.com/api/v5/market/candles?instId=BTC-USDT&bar=1H")',
      fallback: '换 binance/bybit',
    },
    bybit: {
      steps: ['无需账号（公开 API）', 'GET /v5/market/kline'],
      prerequisites: ['无'],
      example: 'fetch("https://api.bybit.com/v5/market/kline?category=spot&symbol=BTCUSDT&interval=60")',
      fallback: '换 binance/okx',
    },
    yahoo: {
      steps: ['无需账号（公开 API）', 'GET /v8/finance/chart/{symbol}'],
      prerequisites: ['无'],
      example: 'fetch("https://query1.finance.yahoo.com/v8/finance/chart/AAPL?interval=1d&range=1y")',
      fallback: 'A 股数据换 sina/tencent',
    },
    sina: {
      steps: ['无需账号（公开接口）', 'GET 新浪行情'],
      prerequisites: ['无'],
      example: '实时行情接口（dsh-quant quant_market_fetch provider=sina）',
      fallback: '换 tencent',
    },
    tencent: {
      steps: ['无需账号（公开接口）', 'GET 腾讯行情'],
      prerequisites: ['无'],
      example: '实时行情接口（dsh-quant quant_market_fetch provider=tencent）',
      fallback: '换 sina',
    },
    wind: {
      steps: ['安装 WindPy', 'from WindPy import w', 'w.start()'],
      prerequisites: ['Wind 商业账号'],
      example: 'w.wsd("000001.SH", "close", "2024-01-01", "2024-12-31")',
      fallback: '无免费替代（如需免费先 akshare）',
    },
    bitpont: {
      prerequisites: ['公开只读访问，先确认数据用途许可与共享配额'],
      example: 'GET https://www.bitpont.com/api/v1/read/gmx.markets',
      fallback: '429 按 Retry-After 退避。partial、stale 或观测时间未知时隔离快照。就绪仅表示无需凭据，未认证质量或兼容性',
    },
    siftingio: {
      prerequisites: ['SiftingIO 账号与自有 API Key（通过环境变量/秘密管理注入）', '确认市场权限、套餐配额及数据用途许可'],
      example: 'GET https://api.sifting.io/v1/symbols（X-API-Key 请求头由用户环境注入；仅为文档示意，未实测）',
      fallback: '429 时按 Retry-After 退避或等待配额恢复；覆盖/许可不符时重新选择渠道。凭据就绪不代表 API 实测、数据质量或 dsh 兼容验证通过',
    },
    'data-mcp': {
      prerequisites: ['LLMQuant Data 账号与自有凭据（stdio: LLMQUANT_API_KEY；或用户自行生成的托管 MCP URL）', '本地 stdio 模式需要 Node.js >=20 与已确认的 MCP client 配置', '核对 credits、当前套餐与数据使用/再分发许可'],
      example: 'npx -y @llmquant/data-mcp@0.7.1（由 MCP client 启动，凭据从用户环境注入；不是原生 dsh plugin add 示例）',
      fallback: '未授权、credits 不足或 403 时停止并核对官方条款/账号；本轮 pricing 页面返回 403，未核实现金价格。凭据标记不代表 API 实测、额度、数据质量或完整 Harness 会话已通过；不要公开完整托管 MCP URL。',
    },
  }
  const k = known[name]
  if (k) {
    if (k.steps) base.steps = k.steps
    if (k.prerequisites) base.prerequisites = k.prerequisites
    if (k.example) base.example = k.example
    if (k.fallback) base.fallback = k.fallback
  }
  return base
}

/** 渠道接入就绪检查：给定渠道名与用户声称的环境，返回可执行结论。 */
export interface AccessReadiness {
  channel: string
  /** 是否就绪 */
  ready: boolean
  /** 阻塞项 */
  blockers: string[]
  /** 建议动作 */
  actions: string[]
}

/**
 * 接入就绪检查（启发式）：渠道是否有门槛、是否需要凭据、是否有依赖。
 * 用于 agent 决定"这个渠道我现在能不能直接用"。
 */
export function accessReadiness(channel: string, hasCredentials = false): AccessReadiness {
  const g = channelAccessGuide(channel)
  const paid = ['wind', 'ifind'].includes(channel.toLowerCase())
  const cred = g.prerequisites.some(p => /token|账号|积分|商业/.test(p))
  const blockers: string[] = []
  const actions: string[] = []
  if (paid) {
    blockers.push('商业终端，需付费订阅')
    actions.push('换免费渠道（akshare/baostock）或确认已有订阅')
  }
  if (cred && !hasCredentials) {
    blockers.push('需要凭据（token/账号/积分）')
    actions.push('注册并获取凭据后重试')
  }
  return {
    channel,
    ready: blockers.length === 0,
    blockers,
    actions: actions.length > 0 ? actions : ['渠道可直接使用'],
  }
}
