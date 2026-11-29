import {
  ActivePosition,
  AegisState,
  AgentId,
  AgentSpec,
  HardRuleCheck,
  LogCategory,
  LogEntry,
  PricePoint,
  QuantIndicator,
} from '../types/aegis';

export const AGENT_SPECS: AgentSpec[] = [
  {
    id: 'SCOUT',
    badge: 'SCAN',
    role: 'Market Liquidity Scanner',
    subtitle: 'Varredura contínua • Liquidez $250k–$15M',
    accent: 'cyan',
    runtimeModule: 'aegis::scout_ws_feed (C++20 / epoll)',
    threadAffinity: 'CORE_0 [ISOLATED]',
    parameters: [
      { label: 'Faixa de Liquidez', value: '$250k – $15.0M' },
      { label: 'Pools Monitorados', value: '14 DEX/CEX Feeds' },
      { label: 'Cadência', value: '250 ticks/seg' },
      { label: 'Hard Handoff', value: 'LOCK → FILTER' },
    ],
  },
  {
    id: 'FILTER',
    badge: 'CHECK',
    role: 'Hard Rules Gatekeeper',
    subtitle: '8 regras rígidas • 1 falha = reprovado',
    accent: 'red',
    runtimeModule: 'aegis::hard_gate_simd (C++20 / AVX2)',
    threadAffinity: 'CORE_1 [ISOLATED]',
    parameters: [
      { label: 'Matriz de Regras', value: '8 Hard Rules' },
      { label: 'Tolerância de Falha', value: '0 (Zero-Tolerance)' },
      { label: 'Anti-MEV / Honeypot', value: 'Dry-Run EVM/SVM' },
      { label: 'Taxa de Kill', value: '~91.2% Reprovados' },
    ],
  },
  {
    id: 'ANALYST',
    badge: 'SCORE',
    role: 'Quantitative Score Engine',
    subtitle: 'Score 0–100 • Libera apenas >= 75',
    accent: 'gold',
    runtimeModule: 'aegis::quant_scorer (C# .NET 9 / AOT)',
    threadAffinity: 'CORE_2 [NUMA_0]',
    parameters: [
      { label: 'Corte Mínimo', value: 'SCORE >= 75 / 100' },
      { label: 'Vetores Quant', value: '6 Fatores Ponderados' },
      { label: 'Alpha Graph', value: '2.4k Smart Wallets' },
      { label: 'Hard Handoff', value: 'LOCK → EXECUTOR' },
    ],
  },
  {
    id: 'EXECUTOR',
    badge: 'EXEC',
    role: 'Smart Order Router',
    subtitle: 'Alocação máxima de 8% por entrada',
    accent: 'emerald',
    runtimeModule: 'aegis::sor_dispatch (C++20 / Lock-Free)',
    threadAffinity: 'CORE_3 [RT_FIFO]',
    parameters: [
      { label: 'Alocação Máxima', value: '8.00% Equity / Entry' },
      { label: 'Slippage Cap', value: '0.45% IOC Limit' },
      { label: 'Concorrência', value: '1 Posição Ativa' },
      { label: 'Assinatura', value: 'Ed25519 Enclave' },
    ],
  },
  {
    id: 'RISK',
    badge: 'GUARD',
    role: 'Autonomous Risk Sentinel',
    subtitle: 'Stop-Loss -6% • Trailing Stop +12%',
    accent: 'red',
    runtimeModule: 'aegis::risk_sentinel (C++20 / RT Timer)',
    threadAffinity: 'CORE_4 [RT_PRIORITY]',
    parameters: [
      { label: 'Hard Stop-Loss', value: '-6.00% Imutável' },
      { label: 'Trailing Trigger', value: '+12.00% Peak' },
      { label: 'Trailing Offset', value: '-6.00% do Pico' },
      { label: 'Circuit Breaker', value: '-10% Diário Max' },
    ],
  },
  {
    id: 'LOGGER',
    badge: 'WRITE',
    role: 'Immutable Audit Telemetry',
    subtitle: 'Gravação contínua • Latência em µs',
    accent: 'cyan',
    runtimeModule: 'aegis::wal_ringbuffer (mmap / O_DIRECT)',
    threadAffinity: 'CORE_5 [IO_URING]',
    parameters: [
      { label: 'Latência P99', value: '9µs – 19µs' },
      { label: 'Persistência', value: 'Append-Only WAL' },
      { label: 'Compilação', value: 'g++ -std=c++20 -O3' },
      { label: 'Integridade', value: 'SHA-256 Hash Chain' },
    ],
  },
];

const MARKET_PAIRS = [
  { pair: 'SOL/USDC', basePrice: 184.5, liqRange: [3_200_000, 14_400_000] },
  { pair: 'INJ/USDT', basePrice: 28.4, liqRange: [1_100_000, 7_800_000] },
  { pair: 'JUP/USDC', basePrice: 1.18, liqRange: [890_000, 6_400_000] },
  { pair: 'PENDLE/USDT', basePrice: 5.42, liqRange: [640_000, 5_900_000] },
  { pair: 'ARB/USDC', basePrice: 1.09, liqRange: [2_400_000, 12_900_000] },
  { pair: 'AVAX/USDT', basePrice: 41.2, liqRange: [3_100_000, 13_800_000] },
  { pair: 'RNDR/USDC', basePrice: 8.65, liqRange: [950_000, 8_200_000] },
  { pair: 'SUI/USDT', basePrice: 3.32, liqRange: [1_900_000, 11_200_000] },
  { pair: 'LINK/USDC', basePrice: 19.75, liqRange: [2_800_000, 14_100_000] },
  { pair: 'AAVE/USDT', basePrice: 268.4, liqRange: [1_600_000, 9_700_000] },
  { pair: 'FET/USDC', basePrice: 1.74, liqRange: [410_000, 4_200_000] },
];

const rand = (min: number, max: number) => Math.random() * (max - min) + min;
const randInt = (min: number, max: number) => Math.floor(rand(min, max + 1));

export function formatTimestamp(date = new Date()): string {
  const hh = String(date.getHours()).padStart(2, '0');
  const mm = String(date.getMinutes()).padStart(2, '0');
  const ss = String(date.getSeconds()).padStart(2, '0');
  const ms = String(date.getMilliseconds()).padStart(3, '0');
  return `${hh}:${mm}:${ss}.${ms}`;
}

export function formatUptime(totalSeconds: number): string {
  const hrs = Math.floor(totalSeconds / 3600);
  const mins = Math.floor((totalSeconds % 3600) / 60);
  const secs = totalSeconds % 60;
  return [hrs, mins, secs].map((v) => String(v).padStart(2, '0')).join(':');
}

export function formatCurrency(value: number): string {
  return (
    '$' +
    value.toLocaleString('pt-BR', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })
  );
}

export function formatCompactUsd(value: number): string {
  if (value >= 1_000_000) return `$${(value / 1_000_000).toFixed(2)}M`;
  if (value >= 1_000) return `$${(value / 1_000).toFixed(0)}k`;
  return `$${value.toFixed(0)}`;
}

export function formatAssetPrice(price: number): string {
  if (price >= 100) return `$${price.toFixed(2)}`;
  if (price >= 10) return `$${price.toFixed(3)}`;
  return `$${price.toFixed(4)}`;
}

function generateHardRules(forcePass: boolean, liquidityUsd: number) {
  const failIndex = forcePass ? -1 : randInt(0, 7);

  const defs: Omit<HardRuleCheck, 'passed'>[] = [
    { id: 1, code: 'R01_LIQ', name: 'Faixa de Liquidez Validada', threshold: '$250k–$15M', measured: failIndex === 0 ? '$162k' : formatCompactUsd(liquidityUsd), xp: 15 },
    { id: 2, code: 'R02_SEC', name: 'Contrato Imutável / No-Mint', threshold: 'VERIFIED', measured: failIndex === 1 ? 'PROXY_MUTABLE' : 'IMMUTABLE_OK', xp: 20 },
    { id: 3, code: 'R03_SLIP', name: 'Impacto de Preço ($10k)', threshold: '< 0.85%', measured: failIndex === 2 ? `${rand(1.2, 2.7).toFixed(2)}%` : `${rand(0.12, 0.56).toFixed(2)}%`, xp: 12 },
    { id: 4, code: 'R04_TOP10', name: 'Concentração Top 10 Wallets', threshold: '< 18.0%', measured: failIndex === 3 ? `${rand(23.1, 39.4).toFixed(1)}%` : `${rand(6.8, 15.6).toFixed(1)}%`, xp: 14 },
    { id: 5, code: 'R05_VOL', name: 'Razão Volume 24h / Liquidez', threshold: '>= 1.40x', measured: failIndex === 4 ? `${rand(0.35, 1.02).toFixed(2)}x` : `${rand(1.65, 4.9).toFixed(2)}x`, xp: 10 },
    { id: 6, code: 'R06_TAX', name: 'Taxa Buy/Sell + Gas Cap', threshold: '<= 2.00%', measured: failIndex === 5 ? `${rand(3.8, 6.2).toFixed(2)}%` : `${rand(0.05, 0.62).toFixed(2)}%`, xp: 10 },
    { id: 7, code: 'R07_BOOK', name: 'Profundidade L2 (±1% Bid/Ask)', threshold: '>= $40k', measured: failIndex === 6 ? `$${randInt(11, 29)}k` : `$${randInt(58, 245)}k`, xp: 11 },
    { id: 8, code: 'R08_MEV', name: 'Simulação Honeypot & Anti-MEV', threshold: 'CLEAN_SIM', measured: failIndex === 7 ? 'SANDWICH_RISK' : 'CLEAN_0_REVERT', xp: 18 },
  ];

  const rules: HardRuleCheck[] = defs.map((r, i) => ({ ...r, passed: i !== failIndex }));
  const failedRule = rules.find((r) => !r.passed);
  return { rules, passedAll: !failedRule, failedRule };
}

function generateQuantScore(forceHigh: boolean): { indicators: QuantIndicator[]; score: number } {
  const min = forceHigh ? 75 : 54;
  const max = forceHigh ? 96 : 93;

  const indicators: QuantIndicator[] = [
    { key: 'momentum', label: 'Momentum', value: randInt(min, max), weight: '22%' },
    { key: 'liqMcap', label: 'Liquidez/MCap', value: randInt(min - 4, max), weight: '18%' },
    { key: 'buyFlow', label: 'Fluxo Comprador', value: randInt(min, max), weight: '20%' },
    { key: 'smartWallets', label: 'Smart Wallets', value: randInt(min - 2, max), weight: '18%' },
    { key: 'volatility', label: 'Volatilidade', value: randInt(min - 8, max - 3), weight: '12%' },
    { key: 'spread', label: 'Spread', value: randInt(min, 98), weight: '10%' },
  ];

  const weights = [0.22, 0.18, 0.2, 0.18, 0.12, 0.1];
  const score = Math.round(indicators.reduce((acc, item, i) => acc + item.value * weights[i], 0));
  return { indicators, score };
}

function buildLog(
  category: LogCategory,
  agent: AgentId,
  message: string,
  asset?: string,
  latencyUs = randInt(9, 21)
): LogEntry {
  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    timestamp: formatTimestamp(),
    category,
    agent,
    latencyUs,
    message,
    asset,
  };
}

function createPosition(
  pair: string,
  basePrice: number,
  liquidityUsd: number,
  balance: number,
  scoreAtEntry: number,
  seedTicks = 1
): ActivePosition {
  const decimals = basePrice >= 100 ? 2 : basePrice >= 10 ? 3 : 4;
  const entryPrice = Number((basePrice * rand(0.99, 1.01)).toFixed(decimals));
  const allocationPct = 8;
  const allocationUsd = Number(((balance * allocationPct) / 100).toFixed(2));
  const stopLossPrice = Number((entryPrice * 0.94).toFixed(decimals));
  const trailingTriggerPrice = Number((entryPrice * 1.12).toFixed(decimals));

  const history: PricePoint[] = [];
  let price = entryPrice;
  let peakPrice = entryPrice;
  const now = Date.now();

  for (let i = 0; i < seedTicks; i++) {
    const dt = new Date(now - (seedTicks - 1 - i) * 2000);
    const label = `${String(dt.getMinutes()).padStart(2, '0')}:${String(dt.getSeconds()).padStart(2, '0')}`;
    if (i > 0) {
      const drift = i < seedTicks * 0.72 ? rand(-0.005, 0.014) : rand(-0.007, 0.011);
      price = Math.max(stopLossPrice * 1.01, price * (1 + drift));
    }
    if (price > peakPrice) peakPrice = price;
    const pct = ((price - entryPrice) / entryPrice) * 100;
    history.push({
      tick: i,
      time: label,
      price: Number(price.toFixed(decimals)),
      pct: Number(pct.toFixed(2)),
    });
  }

  const currentPrice = history[history.length - 1].price;
  const peakPct = Number((((peakPrice - entryPrice) / entryPrice) * 100).toFixed(2));
  const trailingActive = peakPct >= 12;
  const dynamicStopPrice = trailingActive
    ? Number((peakPrice * 0.94).toFixed(decimals))
    : stopLossPrice;
  const unrealizedPnlPct = Number((((currentPrice - entryPrice) / entryPrice) * 100).toFixed(2));
  const unrealizedPnlUsd = Number(((allocationUsd * unrealizedPnlPct) / 100).toFixed(2));

  return {
    id: `AEG-${randInt(2100, 9890)}`,
    pair,
    liquidityUsd,
    entryPrice,
    currentPrice,
    peakPrice: Number(peakPrice.toFixed(decimals)),
    peakPct,
    stopLossPrice,
    trailingTriggerPrice,
    trailingActive,
    dynamicStopPrice,
    allocationUsd,
    allocationPct,
    unrealizedPnlUsd,
    unrealizedPnlPct,
    scoreAtEntry,
    openedAt: formatTimestamp(new Date(now - seedTicks * 2000)),
    history,
  };
}

export function createInitialState(): AegisState {
  const initialBalance = 12485.2;
  const seededPosition = createPosition('SOL/USDC', 184.5, 8_640_000, initialBalance, 84, 24);
  const { rules } = generateHardRules(true, 8_640_000);

  const quantIndicators: QuantIndicator[] = [
    { key: 'momentum', label: 'Momentum', value: 88, weight: '22%' },
    { key: 'liqMcap', label: 'Liquidez/MCap', value: 82, weight: '18%' },
    { key: 'buyFlow', label: 'Fluxo Comprador', value: 86, weight: '20%' },
    { key: 'smartWallets', label: 'Smart Wallets', value: 91, weight: '18%' },
    { key: 'volatility', label: 'Volatilidade', value: 73, weight: '12%' },
    { key: 'spread', label: 'Spread', value: 81, weight: '10%' },
  ];

  const bootLogs: LogEntry[] = [
    buildLog('SYS', 'LOGGER', 'Kernel ring-buffer mounted • g++ -std=c++20 -O3 -pthread', undefined, 11),
    buildLog('SCAN', 'SCOUT', 'Feed sync OK • 14 pools active ($250k–$15M band)', 'SOL/USDC', 12),
    buildLog('KILL', 'FILTER', 'Asset KILLED on R04_TOP10 (28.4% > 18.0%) • Hard Drop', 'PEPE2/USDT', 10),
    buildLog('SCORE', 'ANALYST', 'Quantitative Score 84/100 (>= 75) • HANDOFF TO EXECUTOR', 'SOL/USDC', 15),
    buildLog('EXEC', 'EXECUTOR', `IOC BUY filled @ ${formatAssetPrice(seededPosition.entryPrice)} • Alloc 8.0% (${formatCurrency(seededPosition.allocationUsd)})`, 'SOL/USDC', 14),
    buildLog('RISK', 'RISK', `Guard armed • SL ${formatAssetPrice(seededPosition.stopLossPrice)} (-6%) | Trailing Trigger ${formatAssetPrice(seededPosition.trailingTriggerPrice)} (+12%)`, 'SOL/USDC', 13),
  ];

  return {
    uptimeSeconds: 3 * 3600 + 49 * 60 + 41,
    activeAgentPulse: 'RISK',
    counters: { scanned: 775, killed: 707, scored: 68, executed: 24, stops: 20, logs: 4064 },
    stats: {
      balance: initialBalance,
      initialBalance: 10000,
      totalOps: 24,
      wins: 17,
      losses: 7,
      bestTradePct: 24.8,
      worstLossPct: -6.0,
      avgLatencyUs: 14,
    },
    currentAuditAsset: 'SOL/USDC',
    currentAuditLiquidity: 8_640_000,
    currentAuditStatus: 'PASSED',
    hardRules: rules,
    analystAsset: 'SOL/USDC',
    analystScore: 84,
    analystHandoff: 'HANDOFF TO EXECUTOR',
    quantIndicators,
    activePosition: seededPosition,
    logs: bootLogs,
    lastLatencyUs: 14,
  };
}

export function stepSimulation(prev: AegisState, injectManualSignal = false): AegisState {
  const newLogs: LogEntry[] = [];
  const counters = { ...prev.counters };
  const stats = { ...prev.stats };
  let activePosition = prev.activePosition
    ? { ...prev.activePosition, history: [...prev.activePosition.history] }
    : null;
  let activeAgentPulse: AgentId = 'SCOUT';

  let currentAuditAsset = prev.currentAuditAsset;
  let currentAuditLiquidity = prev.currentAuditLiquidity;
  let currentAuditStatus = prev.currentAuditStatus;
  let hardRules = prev.hardRules;

  let analystAsset = prev.analystAsset;
  let analystScore = prev.analystScore;
  let analystHandoff = prev.analystHandoff;
  let quantIndicators = prev.quantIndicators;

  if (activePosition) {
    const decimals = activePosition.entryPrice >= 100 ? 2 : activePosition.entryPrice >= 10 ? 3 : 4;
    const volatilityBias = activePosition.trailingActive ? rand(-0.022, 0.018) : rand(-0.017, 0.024);
    const nextPrice = Number(Math.max(0.0001, activePosition.currentPrice * (1 + volatilityBias)).toFixed(decimals));

    const nextPeak = Math.max(activePosition.peakPrice, nextPrice);
    const nextPeakPct = Number((((nextPeak - activePosition.entryPrice) / activePosition.entryPrice) * 100).toFixed(2));
    const wasTrailing = activePosition.trailingActive;
    const trailingActive = wasTrailing || nextPeakPct >= 12;
    const dynamicStopPrice = trailingActive
      ? Number(Math.max(activePosition.stopLossPrice, nextPeak * 0.94).toFixed(decimals))
      : activePosition.stopLossPrice;

    const unrealizedPnlPct = Number((((nextPrice - activePosition.entryPrice) / activePosition.entryPrice) * 100).toFixed(2));
    const unrealizedPnlUsd = Number(((activePosition.allocationUsd * unrealizedPnlPct) / 100).toFixed(2));

    const now = new Date();
    const timeLabel = `${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;
    const nextTick = (activePosition.history[activePosition.history.length - 1]?.tick ?? 0) + 1;

    activePosition.currentPrice = nextPrice;
    activePosition.peakPrice = Number(nextPeak.toFixed(decimals));
    activePosition.peakPct = nextPeakPct;
    activePosition.trailingActive = trailingActive;
    activePosition.dynamicStopPrice = dynamicStopPrice;
    activePosition.unrealizedPnlPct = unrealizedPnlPct;
    activePosition.unrealizedPnlUsd = unrealizedPnlUsd;
    activePosition.history = [
      ...activePosition.history.slice(-39),
      { tick: nextTick, time: timeLabel, price: nextPrice, pct: unrealizedPnlPct },
    ];

    if (!wasTrailing && trailingActive) {
      activeAgentPulse = 'RISK';
      newLogs.push(
        buildLog('RISK', 'RISK', `TRAILING STOP ARMED (+12% reached) • Dynamic floor raised to ${formatAssetPrice(dynamicStopPrice)}`, activePosition.pair, randInt(9, 15))
      );
    }

    if (nextPrice <= dynamicStopPrice) {
      const realizedPct = unrealizedPnlPct;
      const realizedUsd = unrealizedPnlUsd;
      const isWin = realizedUsd > 0;

      stats.balance = Number((stats.balance + realizedUsd).toFixed(2));
      stats.totalOps += 1;
      if (isWin) {
        stats.wins += 1;
        stats.bestTradePct = Math.max(stats.bestTradePct, Number(realizedPct.toFixed(1)));
      } else {
        stats.losses += 1;
        stats.worstLossPct = Math.min(stats.worstLossPct, Number(realizedPct.toFixed(1)));
      }

      counters.stops += 1;
      activeAgentPulse = 'RISK';
      newLogs.push(
        buildLog('RISK', 'RISK', `${trailingActive ? 'TRAILING EXIT' : 'HARD STOP-LOSS'} @ ${formatAssetPrice(nextPrice)} • Realized ${realizedUsd >= 0 ? '+' : ''}${formatCurrency(realizedUsd)} (${realizedPct >= 0 ? '+' : ''}${realizedPct.toFixed(2)}%)`, activePosition.pair, randInt(10, 17))
      );
      activePosition = null;
    }
  }

  const candidate = MARKET_PAIRS[randInt(0, MARKET_PAIRS.length - 1)];
  const liqUsd = rand(candidate.liqRange[0], candidate.liqRange[1]);

  counters.scanned += injectManualSignal ? 1 : randInt(1, 3);
  currentAuditAsset = candidate.pair;
  currentAuditLiquidity = liqUsd;

  const passChance = injectManualSignal ? 1 : activePosition ? 0.24 : 0.45;
  const passesFilter = Math.random() < passChance;
  const { rules, passedAll, failedRule } = generateHardRules(passesFilter, liqUsd);
  hardRules = rules;

  if (!passedAll && failedRule) {
    currentAuditStatus = 'KILLED';
    counters.killed += 1;
    activeAgentPulse = 'FILTER';
    newLogs.push(
      buildLog('KILL', 'FILTER', `KILLED on ${failedRule.code} (${failedRule.measured} vs ${failedRule.threshold}) • 0-Tolerance Drop`, candidate.pair, randInt(8, 15))
    );
  } else {
    currentAuditStatus = 'PASSED';
    counters.scored += 1;
    const { indicators, score } = generateQuantScore(injectManualSignal || !activePosition);
    quantIndicators = indicators;
    analystAsset = candidate.pair;
    analystScore = score;
    activeAgentPulse = 'ANALYST';

    if (score >= 75) {
      if (!activePosition || injectManualSignal) {
        analystHandoff = 'HANDOFF TO EXECUTOR';
        const opened = createPosition(candidate.pair, candidate.basePrice, liqUsd, stats.balance, score, 1);
        activePosition = opened;
        counters.executed += 1;
        activeAgentPulse = 'EXECUTOR';
        newLogs.push(
          buildLog('EXEC', 'EXECUTOR', `${injectManualSignal ? '[MANUAL SIGNAL] ' : ''}Score ${score}/100 • IOC Entry @ ${formatAssetPrice(opened.entryPrice)} | 8% Alloc (${formatCurrency(opened.allocationUsd)})`, candidate.pair, randInt(11, 18))
        );
      } else {
        analystHandoff = 'SLOT OCCUPIED';
        newLogs.push(
          buildLog('SCORE', 'ANALYST', `Score ${score}/100 PASSED • Queued (1 active position guard on ${activePosition.pair})`, candidate.pair, randInt(10, 16))
        );
      }
    } else {
      analystHandoff = 'REJECTED (< 75)';
      newLogs.push(
        buildLog('KILL', 'ANALYST', `Score ${score}/100 below threshold (>= 75) • Handoff Blocked`, candidate.pair, randInt(10, 16))
      );
    }
  }

  const latestLatency = newLogs[newLogs.length - 1]?.latencyUs ?? randInt(11, 18);
  counters.logs += newLogs.length + randInt(1, 3);
  stats.avgLatencyUs = Math.round(stats.avgLatencyUs * 0.8 + latestLatency * 0.2);

  return {
    ...prev,
    activeAgentPulse,
    counters,
    stats,
    currentAuditAsset,
    currentAuditLiquidity,
    currentAuditStatus,
    hardRules,
    analystAsset,
    analystScore,
    analystHandoff,
    quantIndicators,
    activePosition,
    logs: [...prev.logs, ...newLogs].slice(-120),
    lastLatencyUs: latestLatency,
  };
}
