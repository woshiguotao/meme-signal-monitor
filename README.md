# MEME Signal Monitor - BSC 专用版

🚀 整合 Binance Web3 多技能的 MEME 币发现和监控系统

**注意：本版本仅支持 BSC 链 (Binance Smart Chain)**

## 功能特性

- 🔍 **新币发现** - 监控 Four.meme、Flap 等 BSC launchpad
- 🔒 **安全审计** - Honeypot 检测、交易税检查、合约风险分析
- 👤 **项目方尽调** - 持仓追踪、连环发币检测
- 🧠 **Smart Money 追踪** - 智能资金信号验证
- 📊 **实时监控** - 价格异动、成交量爆发预警
- 🎯 **信号分级** - S/A/B/C 四级评估

## 快速开始

```bash
cd /home/admin/.openclaw/workspace/skills/meme-signal-monitor

# 扫描 BSC 新币
node meme-signal-monitor.js scan --stage new --limit 20

# 扫描 BSC 已迁移代币（推荐 - 流动性较好）
node meme-signal-monitor.js scan --stage migrated --limit 20

# 只获取 S 级信号
node meme-signal-monitor.js scan --grade S
```

## 命令行选项

| 选项 | 说明 | 默认值 |
|------|------|--------|
| `--stage` | 阶段 (new/finalizing/migrated) | migrated |
| `--limit` | 扫描数量限制 | 20 |
| `--grade` | 目标等级 (S,A,B,C) | S,A |

**注意：不支持 `--chain` 参数，固定使用 BSC 链**

## 信号分级

| 等级 | 说明 | 综合评分 |
|------|------|----------|
| 🟢 S | 强烈推荐 | ≥85 分，无重大风险 |
| 🟡 A | 值得关注 | ≥70 分，低风险 |
| 🔵 B | 观察列表 | ≥50 分 |
| ⚪ C | 高风险 | <50 分 |

## 过滤条件

| 参数 | 默认值 | 说明 |
|------|--------|------|
| `minLiquidity` | $3,000 | 最低流动性 |
| `minHolders` | 30 | 最少持有者 |
| `maxTop10Percent` | 80% | 最大 top10 持仓 |
| `maxPriceChange5m` | 50% | 5 分钟最大涨幅 |
| `maxPriceChange1h` | 100% | 1 小时最大涨幅 |
| `minMarketCap` | $5,000 | 最低市值 |
| `maxMarketCap` | $2,000,000 | 最高市值 |

## 依赖

- Node.js v14+
- Binance Web3 API (无需 API Key)

## 许可证

MIT
