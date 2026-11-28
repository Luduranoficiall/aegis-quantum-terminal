export type AgentId = 'SCOUT' | 'FILTER' | 'ANALYST' | 'EXECUTOR' | 'RISK' | 'LOGGER';
export type EngineMode = 'PAPER RUN' | 'LIVE ENGINE';
export type SimulationSpeed = 1 | 2 | 5;
export type LogCategory = 'EXEC' | 'KILL' | 'RISK' | 'SCAN' | 'SCORE' | 'SYS';
export type LogFilter = 'ALL' | 'EXEC' | 'KILL' | 'RISK';

export interface AgentSpec {
  id: AgentId;
  badge: 'SCAN' | 'CHECK' | 'SCORE' | 'EXEC' | 'GUARD' | 'WRITE';
  role: string;
  subtitle: string;
  accent: 'cyan' | 'red' | 'gold' | 'emerald';
  runtimeModule: string;
  threadAffinity: string;
  parameters: { label: string; value: string }[];
}

export interface HardRuleCheck {
  id: number;
  code: string;
  name: string;
  threshold: string;
  measured: string;
  passed: boolean;
  xp: number;
}

export interface QuantIndicator {
  key: string;
  label: string;
  value: number;
  weight: string;
}

export interface PricePoint {
  tick: number;
  time: string;
  price: number;
  pct: number;
}

export interface ActivePosition {
  id: string;
  pair: string;
  liquidityUsd: number;
  entryPrice: number;
  currentPrice: number;
  peakPrice: number;
  peakPct: number;
  stopLossPrice: number;
  trailingTriggerPrice: number;
  trailingActive: boolean;
  dynamicStopPrice: number;
  allocationUsd: number;
  allocationPct: number;
  unrealizedPnlUsd: number;
  unrealizedPnlPct: number;
  scoreAtEntry: number;
  openedAt: string;
  history: PricePoint[];
}

export interface LogEntry {
  id: string;
  timestamp: string;
  category: LogCategory;
  agent: AgentId;
  latencyUs: number;
  message: string;
  asset?: string;
}

export interface PipelineCounters {
  scanned: number;
  killed: number;
  scored: number;
  executed: number;
  stops: number;
  logs: number;
}

export interface TelemetryStats {
  balance: number;
  initialBalance: number;
  totalOps: number;
  wins: number;
  losses: number;
  bestTradePct: number;
  worstLossPct: number;
  avgLatencyUs: number;
}

export interface AegisState {
  uptimeSeconds: number;
  activeAgentPulse: AgentId;
  counters: PipelineCounters;
  stats: TelemetryStats;
  currentAuditAsset: string;
  currentAuditLiquidity: number;
  currentAuditStatus: 'PASSED' | 'KILLED';
  hardRules: HardRuleCheck[];
  analystAsset: string;
  analystScore: number;
  analystHandoff: 'HANDOFF TO EXECUTOR' | 'REJECTED (< 75)' | 'SLOT OCCUPIED';
  quantIndicators: QuantIndicator[];
  activePosition: ActivePosition | null;
  logs: LogEntry[];
  lastLatencyUs: number;
}
