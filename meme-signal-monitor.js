#!/usr/bin/env node

/**
 * MEME Signal Monitor - 主程序
 * 
 * 整合 Binance Web3 多技能的 MEME 币监控系统
 * 发现 → 筛选 → 审计 → 分析 → 分级 → 监控
 */

const https = require('https');
const fs = require('fs');
const path = require('path');

// 配置 - 仅支持 BSC 链
const CONFIG = {
  chains: {
    BSC: '56'  // 只支持 BSC 链
  },
  stages: {
    NEW: 10,
    FINALIZING: 20,
    MIGRATED: 30
  },
  // 过滤条件 - 可调参数
  filters: {
    minLiquidity: 3000,      // 最低流动性 (USD)
    minHolders: 30,          // 最少持有者数量
    maxTop10Percent: 80,     // 最大 top10 持仓%
    maxDevPercent: 30,       // 最大项目方持仓%
    maxTax: 15,              // 最大交易税%
    minMarketCap: 5000,      // 最低市值
    maxMarketCap: 2000000,   // 最高市值 (200 万以下才有爆发空间)
    maxPriceChange5m: 50,    // 5 分钟最大涨幅 (避免追高)
    maxPriceChange1h: 100,   // 1 小时最大涨幅
    minVolume24h: 1000       // 最低 24h 成交量
  },
  // 预警阈值
  alerts: {
    priceChange5m: 10,
    priceChange1h: 20,
    volumeSpike: 3
  },
  scanInterval: 5 * 60 * 1000, // 5 分钟
  userAgent: 'binance-web3/1.0 (Skill)'
};

// 默认链 ID (BSC)
const DEFAULT_CHAIN = CONFIG.chains.BSC;

// API 端点
const API = {
  MEME_RUSH: 'https://web3.binance.com/bapi/defi/v1/public/wallet-direct/buw/wallet/market/token/pulse/rank/list',
  TOPIC_RUSH: 'https://web3.binance.com/bapi/defi/v1/public/wallet-direct/buw/wallet/market/token/social-rush/rank/list',
  TOKEN_META: 'https://web3.binance.com/bapi/defi/v1/public/wallet-direct/buw/wallet/dex/market/token/meta/info',
  TOKEN_DYNAMIC: 'https://web3.binance.com/bapi/defi/v4/public/wallet-direct/buw/wallet/market/token/dynamic/info',
  TOKEN_AUDIT: 'https://web3.binance.com/bapi/defi/v1/public/wallet-direct/security/token/audit',
  ADDRESS_INFO: 'https://web3.binance.com/bapi/defi/v3/public/wallet-direct/buw/wallet/address/pnl/active-position-list',
  SMART_MONEY: 'https://web3.binance.com/bapi/defi/v1/public/wallet-direct/buw/wallet/web/signal/smart-money',
  KLINE: 'https://dquery.sintral.io/u-kline/v1/k-line/candles'
};

// 工具函数
function generateUUID() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0;
    const v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
}

function httpsRequest(url, method = 'GET', body = null, headers = {}) {
  return new Promise((resolve, reject) => {
    const urlObj = new URL(url);
    const options = {
      hostname: urlObj.hostname,
      port: 443,
      path: urlObj.pathname + urlObj.search,
      method: method,
      headers: {
        'Content-Type': 'application/json',
        'Accept-Encoding': 'identity',
        'User-Agent': CONFIG.userAgent,
        ...headers
      }
    };

    const req = https.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          resolve(JSON.parse(data));
        } catch (e) {
          reject(new Error(`Parse error: ${e.message}`));
        }
      });
    });

    req.on('error', reject);
    
    if (body) {
      req.write(JSON.stringify(body));
    }
    
    req.end();
  });
}

// 核心功能

/**
 * 获取 Meme Rush 代币列表
 */
async function getMemeRush(chainId, rankType, limit = 40, filters = {}) {
  const body = {
    chainId,
    rankType,
    limit,
    ...filters
  };

  const result = await httpsRequest(API.MEME_RUSH, 'POST', body);
  return result.data || [];
}

/**
 * 获取代币元数据
 */
async function getTokenMeta(chainId, contractAddress) {
  const url = `${API.TOKEN_META}?chainId=${chainId}&contractAddress=${contractAddress}`;
  const result = await httpsRequest(url);
  return result.data;
}

/**
 * 获取代币动态数据
 */
async function getTokenDynamic(chainId, contractAddress) {
  const url = `${API.TOKEN_DYNAMIC}?chainId=${chainId}&contractAddress=${contractAddress}`;
  const result = await httpsRequest(url);
  return result.data;
}

/**
 * 代币安全审计
 */
async function auditToken(chainId, contractAddress) {
  const body = {
    binanceChainId: chainId,
    contractAddress,
    requestId: generateUUID()
  };

  const result = await httpsRequest(API.TOKEN_AUDIT, 'POST', body, {
    'source': 'agent'
  });
  return result.data;
}

/**
 * 查询地址持仓
 */
async function queryAddressInfo(address, chainId, offset = 0) {
  const url = `${API.ADDRESS_INFO}?address=${address}&chainId=${chainId}&offset=${offset}`;
  const result = await httpsRequest(url, 'GET', null, {
    'clienttype': 'web',
    'clientversion': '1.2.0'
  });
  return result.data;
}

/**
 * 获取 Smart Money 信号
 */
async function getSmartMoneySignals(chainId, page = 1, pageSize = 100) {
  const body = {
    chainId,
    page,
    pageSize
  };

  const result = await httpsRequest(API.SMART_MONEY, 'POST', body);
  return result.data || [];
}

/**
 * 获取 K 线数据
 */
async function getKLine(address, platform, interval = '5min', limit = 100) {
  const url = `${API.KLINE}?address=${address}&platform=${platform}&interval=${interval}&limit=${limit}`;
  const result = await httpsRequest(url);
  return result.data || [];
}

/**
 * 信号分级逻辑
 */
function gradeSignal(tokenData) {
  const { audit, dynamic, devHoldings, smartMoney, symbol } = tokenData;
  let score = 0;
  const risks = [];
  const highlights = [];

  // 安全审计 (35 分) - 最重要
  if (!audit || !audit.hasResult || !audit.isSupported) {
    // 审计数据不可用不扣分，但不加分
    risks.push('审计数据不可用');
  } else {
    const riskLevel = audit.riskLevel;
    if (riskLevel <= 1) {
      score += 35;
      highlights.push('✅ 安全审计通过');
    } else if (riskLevel === 2) {
      score += 20;
      risks.push('⚠️ 中等风险');
    } else if (riskLevel === 3) {
      score += 5;
      risks.push('🔴 高风险');
    } else {
      risks.push('❌ 极高风险 - 建议排除');
      return { grade: 'EXCLUDE', score: 0, risks, highlights };
    }
  }

  // 流动性 (20 分)
  const liquidity = parseFloat(dynamic?.liquidity || 0);
  if (liquidity >= 10000) {
    score += 20;
    highlights.push('💰 流动性充足 (>$10k)');
  } else if (liquidity >= 5000) {
    score += 15;
    highlights.push('💰 流动性良好 (>$5k)');
  } else if (liquidity >= 3000) {
    score += 10;
  } else if (liquidity >= 1000) {
    score += 5;
    risks.push('⚠️ 流动性偏低');
  } else {
    risks.push('❌ 流动性不足 (<$1k)');
  }

  // 持有者分布 (20 分)
  const top10Percent = parseFloat(dynamic?.top10HoldersPercentage || 100);
  if (top10Percent < 30) {
    score += 20;
    highlights.push('👥 持有者分布优秀 (<30%)');
  } else if (top10Percent < 50) {
    score += 15;
    highlights.push('👥 持有者分布良好 (<50%)');
  } else if (top10Percent < 70) {
    score += 8;
  } else if (top10Percent < 80) {
    score += 3;
    risks.push('⚠️ 持有者较集中');
  } else {
    risks.push('❌ 持有者过于集中 (>80%)');
  }

  // 持有者数量 (10 分)
  const holders = parseInt(dynamic?.holders || 0);
  if (holders >= 200) {
    score += 10;
    highlights.push(`👥 持有者充足 (${holders})`);
  } else if (holders >= 100) {
    score += 7;
  } else if (holders >= 50) {
    score += 4;
  } else if (holders >= 30) {
    score += 2;
  } else {
    risks.push('⚠️ 持有者偏少');
  }

  // 项目方持仓 (10 分) - 调整权重，因为数据可能不准
  const devPosition = devHoldings?.devPosition;
  const devMigrateCount = devHoldings?.migrateCount || 0;
  
  if (devPosition === 2) {
    risks.push('❌ 项目方已清仓');
    score -= 10; // 扣分
  } else if (devMigrateCount > 5) {
    risks.push(`⚠️ 项目方发币 ${devMigrateCount}次 (专业发币党)`);
    score -= 5;
  } else if (devMigrateCount > 2) {
    risks.push(`⚠️ 项目方发币 ${devMigrateCount}次`);
  } else {
    highlights.push('✅ 项目方未清仓');
    score += 5;
  }

  // Smart Money (15 分)
  if (smartMoney?.signal === 'buy') {
    if (smartMoney.count >= 5) {
      score += 15;
      highlights.push(`🧠 Smart Money 强买入 (${smartMoney.count}地址)`);
    } else if (smartMoney.count >= 3) {
      score += 12;
      highlights.push(`🧠 Smart Money 买入 (${smartMoney.count}地址)`);
    } else if (smartMoney.count >= 1) {
      score += 8;
      highlights.push('🧠 Smart Money 买入');
    }
  } else if (smartMoney?.signal === 'sell') {
    risks.push('❌ Smart Money 卖出');
    score -= 10;
  }

  // 价格异动检查 (扣分项)
  const change5m = parseFloat(dynamic?.percentChange5m || 0);
  const change1h = parseFloat(dynamic?.percentChange1h || 0);
  const change24h = parseFloat(dynamic?.percentChange24h || 0);
  
  if (change5m > 50) {
    risks.push('🚨 5 分钟暴涨 >50% 小心回调');
    score -= 10;
  } else if (change5m > 20) {
    risks.push('⚠️ 5 分钟涨幅 >20%');
    score -= 5;
  }
  
  if (change1h > 100) {
    risks.push('🚨 1 小时暴涨 >100% 高风险');
    score -= 10;
  } else if (change1h > 50) {
    risks.push('⚠️ 1 小时涨幅 >50%');
    score -= 5;
  }

  // 成交量检查
  const volume24h = parseFloat(dynamic?.volume24h || 0);
  if (volume24h >= 50000) {
    highlights.push(`📈 成交活跃 ($${(volume24h/1000).toFixed(0)}k)`);
    score += 5;
  } else if (volume24h >= 10000) {
    score += 3;
  } else if (volume24h < 1000) {
    risks.push('⚠️ 成交量偏低');
  }

  // 确保分数在 0-100 之间
  score = Math.max(0, Math.min(100, score));

  // 分级
  let grade;
  if (score >= 85 && !risks.some(r => r.includes('❌'))) {
    grade = 'S';
  } else if (score >= 70 && !risks.some(r => r.includes('❌ 极高') || r.includes('❌ 流动性'))) {
    grade = 'A';
  } else if (score >= 50 && !risks.some(r => r.includes('❌ 极高'))) {
    grade = 'B';
  } else {
    grade = 'C';
  }

  return { grade, score, risks, highlights };
}

/**
 * 格式化信号输出
 */
function formatSignalOutput(token, gradeData, chainName) {
  const dynamic = token.dynamic;
  const audit = token.audit;

  return `
🟢 ${gradeData.grade}级信号 | $${token.symbol}

📊 基本信息
├─ 链：${chainName}
├─ 合约：${token.contractAddress?.slice(0, 8)}...${token.contractAddress?.slice(-6)}
├─ 价格：$${parseFloat(dynamic.price || 0).toFixed(8)}
├─ 市值：$${parseInt(dynamic.marketCap || 0).toLocaleString()}
└─ 流动性：$${parseInt(dynamic.liquidity || 0).toLocaleString()}

📈 市场数据
├─ 5m: ${dynamic.percentChange5m || 0}% | 1h: ${dynamic.percentChange1h || 0}% | 24h: ${dynamic.percentChange24h || 0}%
├─ 成交量 (24h): $${parseInt(dynamic.volume24h || 0).toLocaleString()}
├─ 持有者：${dynamic.holders || 0}
└─ top10 持仓：${dynamic.top10HoldersPercentage || 0}%

🔒 安全审计
├─ 风险等级：${audit?.riskLevelEnum || 'N/A'} (${audit?.riskLevel || 'N/A'}/5)
├─ Honeypot：${audit?.riskItems?.find(r => r.id === 'CONTRACT_RISK')?.details?.find(d => d.title.includes('Honeypot'))?.isHit ? '⚠️ 检测到' : '✅ 未检测到'}
└─ 合约验证：${audit?.extraInfo?.isVerified ? '✅ 已验证' : '⚠️ 未验证'}

👤 项目方分析
├─ 持仓：${token.devHoldings?.selfTokenPercent || 0}%
├─ 历史发币：${token.devHoldings?.migrateCount || 0}次
└─ 其他持仓：${token.devHoldings?.otherTokensCount || 0}个代币

🧠 Smart Money
├─ 信号：${token.smartMoney?.signal || '无'}
├─ 地址数：${token.smartMoney?.count || 0}
└─ 退出率：${token.smartMoney?.exitRate || 0}%

🎯 综合评分：${gradeData.score}/100
${gradeData.highlights.length > 0 ? '✨ 亮点：' + gradeData.highlights.join(' | ') : ''}
${gradeData.risks.length > 0 ? '⚠️ 风险：' + gradeData.risks.join(' | ') : ''}

⏰ 发现时间：${new Date().toLocaleString('zh-CN')}

⚠️ 免责声明：仅供参考，不构成投资建议。DYOR!
`.trim();
}

/**
 * 扫描并分析代币
 */
async function scanAndGrade(chainId, rankType, limit = 20, targetGrade = ['S', 'A']) {
  console.log(`\n🔍 开始扫描 - Chain: ${chainId}, Stage: ${rankType}, Limit: ${limit}`);
  
  // 1. 获取候选列表
  const candidates = await getMemeRush(chainId, rankType, limit);
  console.log(`📋 获取到 ${candidates.length} 个候选代币`);

  const results = [];

  // 2. 逐个分析
  for (let i = 0; i < candidates.length; i++) {
    const candidate = candidates[i];
    console.log(`\n[${i + 1}/${candidates.length}] 分析 ${candidate.symbol}...`);

    try {
      // 获取动态数据
      const dynamic = await getTokenDynamic(chainId, candidate.contractAddress);
      
      // 基础过滤
      const liquidity = parseFloat(dynamic?.liquidity || 0);
      const holders = parseInt(dynamic?.holders || 0);
      const marketCap = parseFloat(dynamic?.marketCap || 0);
      const change5m = parseFloat(dynamic?.percentChange5m || 0);
      const change1h = parseFloat(dynamic?.percentChange1h || 0);
      
      // 流动性过滤
      if (liquidity < CONFIG.filters.minLiquidity) {
        console.log(`  ⏭️ 流动性不足 ($${liquidity.toFixed(0)} < $${CONFIG.filters.minLiquidity})`);
        continue;
      }
      
      // 持有者过滤
      if (holders < CONFIG.filters.minHolders) {
        console.log(`  ⏭️ 持有者不足 (${holders} < ${CONFIG.filters.minHolders})`);
        continue;
      }
      
      // 市值过滤
      if (marketCap < CONFIG.filters.minMarketCap || marketCap > CONFIG.filters.maxMarketCap) {
        console.log(`  ⏭️ 市值不合适 ($${(marketCap/1000).toFixed(0)}k)`);
        continue;
      }
      
      // 价格异动过滤 (避免追高)
      if (change5m > CONFIG.filters.maxPriceChange5m) {
        console.log(`  ⏭️ 5 分钟涨幅过大 (${change5m.toFixed(0)}% > ${CONFIG.filters.maxPriceChange5m}%)`);
        continue;
      }
      
      if (change1h > CONFIG.filters.maxPriceChange1h) {
        console.log(`  ⏭️ 1 小时涨幅过大 (${change1h.toFixed(0)}% > ${CONFIG.filters.maxPriceChange1h}%)`);
        continue;
      }

      // 安全审计
      const audit = await auditToken(chainId, candidate.contractAddress);
      
      // 快速排除高风险
      if (audit?.riskLevel >= 4) {
        console.log(`  ❌ 高风险 (riskLevel=${audit.riskLevel})`);
        continue;
      }

      // 获取项目方信息
      let devHoldings = { selfTokenPercent: 0, otherTokensCount: 0, migrateCount: candidate.devMigrateCount || 0, devPosition: candidate.devPosition };
      if (candidate.devAddress) {
        try {
          const addressData = await queryAddressInfo(candidate.devAddress, chainId);
          const holdings = addressData?.list || [];
          const selfToken = holdings.find(h => h.contractAddress?.toLowerCase() === candidate.contractAddress?.toLowerCase());
          devHoldings.selfTokenPercent = selfToken ? parseFloat(selfToken.remainQty || 0) : 0;
          devHoldings.otherTokensCount = holdings.length - 1;
        } catch (e) {
          console.log(`  ⚠️ 无法获取项目方持仓`);
        }
      }

      // Smart Money 检查
      let smartMoney = { signal: null, count: 0, exitRate: 0 };
      try {
        const signals = await getSmartMoneySignals(chainId);
        const matchingSignal = signals.find(s => 
          s.contractAddress?.toLowerCase() === candidate.contractAddress?.toLowerCase()
        );
        if (matchingSignal) {
          smartMoney = {
            signal: matchingSignal.direction,
            count: matchingSignal.smartMoneyCount,
            exitRate: matchingSignal.exitRate
          };
        }
      } catch (e) {
        console.log(`  ⚠️ 无法获取 Smart Money 信号`);
      }

      // 信号分级
      const tokenData = {
        symbol: candidate.symbol,
        contractAddress: candidate.contractAddress,
        dynamic,
        audit,
        devHoldings,
        smartMoney
      };

      const gradeData = gradeSignal(tokenData);
      
      console.log(`  📊 评级：${gradeData.grade} (${gradeData.score}分)`);

      // 过滤目标等级
      if (targetGrade.includes(gradeData.grade)) {
        results.push({
          ...tokenData,
          gradeData,
          chainName: 'BSC'  // 固定显示 BSC
        });
      }

    } catch (e) {
      console.log(`  ❌ 分析失败：${e.message}`);
    }

    // 避免速率限制
    await new Promise(r => setTimeout(r, 500));
  }

  return results;
}

/**
 * 主函数 - CLI 入口
 */
async function main() {
  const args = process.argv.slice(2);
  
  if (args.length === 0 || args.includes('--help') || args.includes('-h')) {
    console.log(`
MEME Signal Monitor - MEME 币监控信号系统 (BSC 专用版)

用法:
  node meme-signal-monitor.js scan [选项]
  node meme-signal-monitor.js watch <contract> [选项]
  node meme-signal-monitor.js start [选项]

扫描选项:
  --stage <new|finalizing|migrated>  阶段 (默认：migrated)
  --limit <number>        数量限制 (默认：20)
  --grade <S|A|B>         目标等级 (默认：S,A)

注意：本版本仅支持 BSC 链

示例:
  node meme-signal-monitor.js scan --stage migrated --limit 20
  node meme-signal-monitor.js scan --stage new --grade S,A,B
`);
    return;
  }

  const command = args[0];

  if (command === 'scan') {
    // 解析参数
    const chainId = DEFAULT_CHAIN;  // 固定使用 BSC
    const stageArg = args.includes('--stage') ? args[args.indexOf('--stage') + 1] : 'migrated';
    const limit = args.includes('--limit') ? parseInt(args[args.indexOf('--limit') + 1]) : 20;
    const gradeArg = args.includes('--grade') ? args[args.indexOf('--grade') + 1] : 'S,A';
    
    const rankType = stageArg === 'new' ? CONFIG.stages.NEW :
                     stageArg === 'finalizing' ? CONFIG.stages.FINALIZING :
                     CONFIG.stages.MIGRATED;
    
    const targetGrade = gradeArg.split(',').map(g => g.trim());

    // 执行扫描
    const results = await scanAndGrade(chainId, rankType, limit, targetGrade);

    // 输出结果
    console.log('\n' + '='.repeat(60));
    console.log(`扫描完成 - 找到 ${results.length} 个符合条件的信号`);
    console.log('='.repeat(60));

    for (const result of results) {
      console.log('\n' + formatSignalOutput(result, result.gradeData, result.chainName));
      console.log('\n' + '-'.repeat(60));
    }

  } else if (command === 'watch') {
    const contract = args[1];
    if (!contract) {
      console.log('❌ 请提供合约地址');
      return;
    }
    
    const chainId = DEFAULT_CHAIN;  // 固定使用 BSC
    console.log(`👀 监控代币：${contract} (BSC)`);
    // TODO: 实现持续监控逻辑

  } else if (command === 'start') {
    console.log('🚀 启动持续监控 (BSC)...');
    // TODO: 实现后台监控循环

  } else {
    console.log(`❌ 未知命令：${command}`);
  }
}

// 运行
main().catch(console.error);
