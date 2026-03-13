# MEME Signal Monitor - BSC 专用版

🚀 整合 Binance Web3 多技能的 MEME 币发现和监控系统 目前只用于OpenClaw

**注意：本版本仅支持 BSC 链 (Binance Smart Chain)**

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Node.js](https://img.shields.io/badge/node-%3E%3D14-green.svg)](https://nodejs.org/)

## 功能特性

- 🔍 **新币发现** - 监控 Four.meme、Flap 等 BSC launchpad
- 🔒 **安全审计** - Honeypot 检测、交易税检查、合约风险分析
- 👤 **项目方尽调** - 持仓追踪、连环发币检测
- 🧠 **Smart Money 追踪** - 智能资金信号验证
- 📊 **实时监控** - 价格异动、成交量爆发预警
- 🎯 **信号分级** - S/A/B/C 四级评估

## 快速开始

### 安装

```bash
# 克隆仓库
git clone <YOUR_GITHUB_REPO_URL>
cd meme-signal-monitor

# 安装依赖 (可选，本项目无外部依赖)
npm install
```

### 使用

```bash
# 扫描 BSC 已迁移代币（推荐 - 流动性较好）
node meme-signal-monitor.js scan --stage migrated --limit 20

# 扫描新币（高风险高回报）
node meme-signal-monitor.js scan --stage new --limit 20

# 只看 S 级信号
node meme-signal-monitor.js scan --grade S

# 查看所有等级
node meme-signal-monitor.js scan --grade S,A,B,C

# 查看帮助
node meme-signal-monitor.js --help
```

## 命令行选项

| 选项 | 说明 | 默认值 |
|------|------|--------|
| `--stage` | 阶段 (new/finalizing/migrated) | migrated |
| `--limit` | 扫描数量限制 | 20 |
| `--grade` | 目标等级 (S,A,B,C) | S,A |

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

## 输出示例

```
🟢 S 级信号 | $FLAP578

📊 基本信息
├─ 链：BSC
├─ 合约：0x911544...c17777
├─ 价格：$0.00002977
├─ 市值：$29,766
└─ 流动性：$15,957

📈 市场数据
├─ 5m: -8.49% | 1h: 26.05% | 24h: 680.18%
├─ 成交量 (24h): $157,728
├─ 持有者：318
└─ top10 持仓：16.5%

🔒 安全审计
├─ 风险等级：LOW (1/5)
├─ Honeypot：✅ 未检测到
└─ 合约验证：✅ 已验证

🎯 综合评分：95/100
✨ 亮点：✅ 安全审计通过 | 💰 流动性充足 | 👥 持有者分布优秀

⚠️ 免责声明：仅供参考，不构成投资建议。DYOR!
```

## 依赖技能

本技能依赖以下 Binance Web3 API:

- `meme-rush` - 新币发现
- `query-token-info` - 市场数据
- `query-token-audit` - 安全审计
- `query-address-info` - 地址追踪
- `trading-signal` - Smart Money 信号

## 自定义配置

编辑 `meme-signal-monitor.js` 中的 `CONFIG.filters` 对象：

```javascript
const CONFIG = {
  filters: {
    minLiquidity: 3000,      // 最低流动性
    minHolders: 30,          // 最少持有者
    maxTop10Percent: 80,     // 最大 top10 持仓%
    maxPriceChange5m: 50,    // 5 分钟最大涨幅%
    maxPriceChange1h: 100,   // 1 小时最大涨幅%
    minMarketCap: 5000,      // 最低市值
    maxMarketCap: 2000000,   // 最高市值
  }
};
```

## 注意事项

⚠️ **风险提示**
- MEME 币极高风险，99% 最终归零
- 本技能仅提供信息，不构成投资建议
- 审计结果是快照，项目方后续可能修改合约
- LOW 风险 ≠ 安全，仍需 DYOR (Do Your Own Research)

## 更新日志

### v2.0.0 (2026-03-12)
- 🎯 仅支持 BSC 链
- 🔧 优化过滤条件，新增价格异动过滤
- 📊 优化信号分级逻辑
- 📝 默认阶段改为 `migrated`（流动性较好）

### v1.0.0 (2026-03-12)
- 🚀 初始版本
- 整合 5 个 Binance Web3 技能
- 实现 S/A/B/C 四级信号分级

## 许可证

MIT License

## 贡献

欢迎提交 Issue 和 Pull Request！

## 支持

如有问题，请提交 Issue 或联系作者。

---

**⚠️ 免责声明：本工具仅供学习和研究使用，不构成任何投资建议。使用本工具进行的任何交易风险由用户自行承担。**
