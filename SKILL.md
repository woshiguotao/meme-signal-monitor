---
name: meme-signal-monitor
description: |
  MEME 币监控信号系统 (BSC 专用版) - 整合 Binance Web3 多技能的综合监控方案。
  自动发现新发行 MEME 币，进行安全审计、项目方尽调、Smart Money 追踪，
  输出分级信号（S/A/B/C），支持实时监控和预警推送。
  
  使用场景：
  - 发现新发行的 MEME 币机会
  - 监控代币价格/成交量异动
  - 安全审计排除 honeypot/rug pull
  - 追踪项目方和 Smart Money 动向
  - 获取分级投资建议信号
  
  依赖技能：meme-rush, query-token-info, query-token-audit, query-address-info, trading-signal
metadata:
  author: openclaw-workspace
  version: "2.0.0"
  dependencies:
    - meme-rush
    - query-token-info
    - query-token-audit
    - query-address-info
    - trading-signal
license: MIT
---

# MEME 币监控信号系统 (BSC 专用版)

## 概述

本技能整合 Binance Web3 多个 API，提供完整的 MEME 币发现和监控系统：

```
┌─────────────────────────────────────────────────────────────────┐
│                     MEME Signal Monitor                         │
│                        BSC Only 专用版                           │
├─────────────────────────────────────────────────────────────────┤
│  发现 → 筛选 → 审计 → 分析 → 分级 → 监控                         │
└─────────────────────────────────────────────────────────────────┘
```

**⚠️ 注意：本版本仅支持 BSC 链 (Binance Smart Chain)**

---

## 核心功能

### 1. 新币发现（Discovery）
- 监控 Four.meme、Flap 等 BSC launchpad
- 跟踪 New/Finalizing/Migrated 三个阶段
- 捕获 Topic Rush 热门话题代币

### 2. 安全审计（Security）
- Honeypot 检测（只能买不能卖）
- 交易税检查（>15% 排除）
- 合约风险分析
- 风险等级评分 (1-5)

### 3. 项目方尽调（Dev Due Diligence）
- 项目方持仓追踪
- 连环发币检测（发币>5 次=专业发币党）
- 内部人持仓分析

### 4. Smart Money 追踪（Smart Money Tracking）
- 智能资金买入信号
- 地址持仓验证
- KOL/Pro 持有者分析

### 5. 实时监控（Real-time Monitoring）
- 价格异动预警（5 分钟/1 小时）
- 成交量爆发检测
- K 线技术分析

---

## 信号分级标准

### 评分维度

| 维度 | 权重 | 评分标准 |
|------|------|----------|
| 安全审计 | 35 分 | riskLevel ≤1 得 35 分，riskLevel=2 得 20 分 |
| 流动性 | 20 分 | >$10k 得 20 分，>$5k 得 15 分 |
| 持有者分布 | 20 分 | top10 <30% 得 20 分，<50% 得 15 分 |
| 持有者数量 | 10 分 | >200 人得 10 分，>100 人得 7 分 |
| 项目方行为 | 10 分 | 未清仓 +5 分，发币>5 次 -5 分 |
| Smart Money | 15 分 | 买入≥5 地址得 15 分，≥3 地址得 12 分 |

### 🟢 S 级信号（强烈推荐）≥85 分

| 条件 | 要求 |
|------|------|
| 安全审计 | riskLevel ≤ 1 |
| 流动性 | > $10,000 |
| 持有者分布 | top10 < 50% |
| 价格异动 | 5 分钟涨幅 < 50%，1 小时 < 100% |
| 风险项 | 无重大风险 |

**特征：** 安全通过 + 流动性充足 + 持有者分布健康 + 无明显风险

### 🟡 A 级信号（值得关注）≥70 分

| 条件 | 要求 |
|------|------|
| 安全审计 | riskLevel ≤ 2 |
| 流动性 | > $5,000 |
| 持有者 | > 30 |
| 风险项 | ≤ 2 个小风险 |

**特征：** 基础指标达标，可能有 1-2 个小风险（如持有者略集中）

### 🔵 B 级信号（观察列表）≥50 分

| 条件 | 要求 |
|------|------|
| 安全审计 | riskLevel ≤ 3 |
| 流动性 | > $3,000 |
| 基础指标 | 合格 |

**特征：** 可观察，但存在明显风险点，需进一步确认

### ⚪ C 级信号（高风险）<50 分

**特征：** 多个风险项，不建议参与

### ❌ 直接排除（不输出）

| 条件 | 说明 |
|------|------|
| riskLevel ≥ 4 | 极高风险 |
| 流动性 < $1,000 | 容易 rug pull |
| top10 > 80% | 持有者严重集中 |
| 5 分钟涨幅 > 50% | 已暴涨，小心回调 |
| 1 小时涨幅 > 100% | 追高风险极大 |
| 持有者 < 30 | 人气不足 |
| 市值 < $5k 或 > $2M | 不在目标区间 |

---

## 使用方法

### 快速扫描（一次性）

```bash
cd /home/admin/.openclaw/workspace/skills/meme-signal-monitor

# 扫描 BSC 新发行 MEME 币（高风险高回报）
node meme-signal-monitor.js scan --stage new --limit 20

# 扫描 BSC 即将迁移的代币
node meme-signal-monitor.js scan --stage finalizing --limit 20

# 扫描 BSC 已迁移代币（推荐 - 流动性较好）
node meme-signal-monitor.js scan --stage migrated --limit 20
```

### 指定信号等级

```bash
# 只看 S 级信号（最严格）
node meme-signal-monitor.js scan --grade S

# 看 S 级和 A 级信号（推荐）
node meme-signal-monitor.js scan --grade S,A

# 看所有等级信号
node meme-signal-monitor.js scan --grade S,A,B,C
```

### 调整扫描数量

```bash
# 扫描前 50 个代币
node meme-signal-monitor.js scan --limit 50

# 扫描前 100 个代币
node meme-signal-monitor.js scan --limit 100
```

### 查看帮助

```bash
node meme-signal-monitor.js --help
```

---

## 输出格式

### 信号通知模板

```
🟢 A 级信号 | $游资部落

📊 基本信息
├─ 链：BSC
├─ 合约：0xb7a781...7b7777
├─ 价格：$0.00004607
├─ 市值：$45,886
└─ 流动性：$19,627

📈 市场数据
├─ 5m: +5.63% | 1h: +45.8% | 24h: +607.26%
├─ 成交量 (24h): $17,591
├─ 持有者：67
└─ top10 持仓：73.4%

🔒 安全审计
├─ 风险等级：LOW (1/5)
├─ Honeypot：✅ 未检测到
└─ 合约验证：✅ 已验证

👤 项目方分析
├─ 持仓：未清仓
├─ 历史发币：0 次
└─ 其他持仓：2 个代币

🧠 Smart Money
├─ 信号：无
├─ 地址数：0
└─ 退出率：0%

🎯 综合评分：70/100
✨ 亮点：✅ 安全审计通过 | 💰 流动性充足 (>$10k) | ✅ 项目方未清仓
⚠️ 风险：⚠️ 持有者较集中

⏰ 发现时间：2026/3/12 22:43:44

⚠️ 免责声明：仅供参考，不构成投资建议。DYOR!
```

---

## 配置选项

### 内置过滤条件（可在代码中调整）

| 参数 | 默认值 | 说明 |
|------|--------|------|
| `minLiquidity` | $3,000 | 最低流动性 |
| `minHolders` | 30 | 最少持有者 |
| `maxTop10Percent` | 80% | 最大 top10 持仓 |
| `maxPriceChange5m` | 50% | 5 分钟最大涨幅 |
| `maxPriceChange1h` | 100% | 1 小时最大涨幅 |
| `minMarketCap` | $5,000 | 最低市值 |
| `maxMarketCap` | $2,000,000 | 最高市值 |

### 调整方法

编辑 `meme-signal-monitor.js` 中的 `CONFIG.filters` 对象：

```javascript
const CONFIG = {
  filters: {
    minLiquidity: 1000,      // 降低以发现更多早期项目
    minHolders: 20,          // 降低持有者要求
    maxPriceChange5m: 100,   // 提高以允许更大波动
    maxPriceChange1h: 200,   // 提高以允许更大波动
    minMarketCap: 1000,      // 降低市值门槛
    maxMarketCap: 5000000,   // 提高市值上限
    // ...
  }
};
```

### 宽松模式示例

```javascript
// 适合寻找早期项目，但风险更高
filters: {
  minLiquidity: 1000,
  minHolders: 20,
  maxTop10Percent: 90,
  maxPriceChange5m: 100,
  maxPriceChange1h: 200,
  minMarketCap: 1000,
  maxMarketCap: 5000000
}
```

### 严格模式示例

```javascript
// 适合保守策略，只看高质量项目
filters: {
  minLiquidity: 10000,
  minHolders: 100,
  maxTop10Percent: 50,
  maxPriceChange5m: 20,
  maxPriceChange1h: 50,
  minMarketCap: 50000,
  maxMarketCap: 500000
}
```

---

## 预警规则

### 价格异动预警

| 时间窗口 | 涨幅阈值 | 动作 |
|----------|----------|------|
| 5 分钟 | > 50% | ❌ 直接过滤（追高风险） |
| 5 分钟 | > 20% | ⚠️ 扣分 |
| 1 小时 | > 100% | ❌ 直接过滤（追高风险） |
| 1 小时 | > 50% | ⚠️ 扣分 |

### 成交量爆发预警

```
volume1h > (volume24h / 24) * 3 → 📈 成交量爆发 3x (+5 分)
volume1h > (volume24h / 24) * 5 → 🚀 成交量爆发 5x
```

### Smart Money 信号

```
检测到 Smart Money 买入：
  - count ≥ 5 → +15 分（强烈信号）
  - count ≥ 3 → +12 分（强信号）
  - count ≥ 1 → +8 分（普通信号）

检测到 Smart Money 卖出 → -10 分（警惕出货）
```

---

## 依赖技能

| 技能 | 用途 | API |
|------|------|-----|
| `meme-rush` | 新币发现 | POST /token/pulse/rank/list |
| `query-token-info` | 市场数据 | GET /token/dynamic/info |
| `query-token-audit` | 安全审计 | POST /security/token/audit |
| `query-address-info` | 地址追踪 | GET /address/pnl/active-position-list |
| `trading-signal` | Smart Money | POST /wallet/web/signal/smart-money |

---

## API 调用流程

```
┌─────────────────────────────────────────────────────────────────┐
│  1. meme-rush → 获取候选代币列表                                 │
│     chainId=56, rankType=10/20/30                                │
└─────────────────────────────────────────────────────────────────┘
                                    ↓
┌─────────────────────────────────────────────────────────────────┐
│  2. 基础过滤 → 流动性/持有者/市值/价格异动                        │
│     过滤掉不符合 CONFIG.filters 的代币                           │
└─────────────────────────────────────────────────────────────────┘
                                    ↓
┌─────────────────────────────────────────────────────────────────┐
│  3. query-token-audit → 安全审计                                │
│     riskLevel ≥ 4 直接排除                                       │
└─────────────────────────────────────────────────────────────────┘
                                    ↓
┌─────────────────────────────────────────────────────────────────┐
│  4. query-address-info → 项目方地址分析                          │
│     检查是否清仓、发币次数、其他持仓                             │
└─────────────────────────────────────────────────────────────────┘
                                    ↓
┌─────────────────────────────────────────────────────────────────┐
│  5. trading-signal → Smart Money 验证                           │
│     检查是否有买入/卖出信号                                      │
└─────────────────────────────────────────────────────────────────┘
                                    ↓
┌─────────────────────────────────────────────────────────────────┐
│  6. gradeSignal → 信号分级                                      │
│     计算综合评分，输出 S/A/B/C 等级                               │
└─────────────────────────────────────────────────────────────────┘
                                    ↓
┌─────────────────────────────────────────────────────────────────┐
│  7. formatSignalOutput → 格式化输出                             │
│     输出完整信号报告（基本信息、市场数据、审计、分析、评分）      │
└─────────────────────────────────────────────────────────────────┘
```

---

## 注意事项

### ⚠️ 风险提示

- **MEME 币极高风险** - 99% 最终归零，只投入你能承受损失的资金
- **本技能仅提供信息** - 不构成投资建议，决策需自行负责 (DYOR)
- **审计结果是快照** - 项目方后续可能修改合约，LOW 风险 ≠ 绝对安全
- **数据可能延迟** - 动态数据实时变化，决策前请再次确认

### ⚠️ API 限制

- 部分 API 有速率限制，建议扫描间隔 ≥ 5 分钟
- 大量查询时注意添加 `User-Agent` 头
- 地址查询需要分页（offset 参数）

### ⚠️ 数据时效

- 动态数据实时变化，决策前请再次确认
- K 线数据可能有延迟
- 持有者数据非实时，有几分钟延迟

---

## 示例命令

```bash
# 扫描并输出前 10 个 S/A 级信号
node meme-signal-monitor.js scan --stage new --grade S,A --limit 10

# 扫描已迁移代币（推荐 - 流动性较好）
node meme-signal-monitor.js scan --stage migrated --grade S,A

# 扫描所有等级信号（查看完整市场）
node meme-signal-monitor.js scan --stage migrated --grade S,A,B,C --limit 30

# 宽松模式 - 发现更多早期项目
# 需编辑代码调整 CONFIG.filters

# 严格模式 - 只看高质量信号
node meme-signal-monitor.js scan --grade S
```

---

## 更新日志

### v2.0.0 (2026-03-12)
- **仅支持 BSC 链** - 移除 Solana 和 Base 支持
- 优化过滤条件 - 新增价格异动过滤
- 优化信号分级 - 更严格的 S/A 级标准
- 默认阶段改为 `migrated`（流动性较好）
- 简化命令行参数（无需指定 chain）

### v1.0.0 (2026-03-12)
- 初始版本
- 整合 5 个 Binance Web3 技能
- 实现 S/A/B 三级信号分级
- 支持项目方地址追踪
- 支持 Smart Money 验证
- 实时监控和预警推送

---

## 许可证

MIT License

---

## 快速参考卡

```
┌─────────────────────────────────────────────────────────────────┐
│  MEME Signal Monitor - 快速参考                                  │
├─────────────────────────────────────────────────────────────────┤
│  扫描：node meme-signal-monitor.js scan [选项]                   │
│                                                                 │
│  选项：                                                          │
│    --stage <new|finalizing|migrated>  阶段 (默认：migrated)      │
│    --limit <number>        数量 (默认：20)                       │
│    --grade <S|A|B|C>       等级 (默认：S,A)                      │
│                                                                 │
│  推荐命令：                                                      │
│    node meme-signal-monitor.js scan --stage migrated --grade S,A │
│                                                                 │
│  信号分级：                                                      │
│    🟢 S ≥85 分  → 强烈推荐                                       │
│    🟡 A ≥70 分  → 值得关注                                       │
│    🔵 B ≥50 分  → 观察列表                                       │
│    ⚪ C <50 分  → 高风险                                         │
│                                                                 │
│  过滤条件：                                                      │
│    流动性 ≥ $3,000 | 持有者 ≥ 30 | top10 ≤ 80%                  │
│    5m 涨幅 ≤ 50% | 1h 涨幅 ≤ 100% | 市值 $5k-$2M                 │
│                                                                 │
│  ⚠️ 风险提示：MEME 币极高风险，99% 归零，DYOR!                    │
└─────────────────────────────────────────────────────────────────┘
```
