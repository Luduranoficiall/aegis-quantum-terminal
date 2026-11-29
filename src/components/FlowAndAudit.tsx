import React from 'react';
import { ArrowRight, CheckCircle2, XCircle, Shield, Gauge } from 'lucide-react';
import { AegisState, AgentId } from '../types/aegis';
import { formatCompactUsd } from '../engine/simulation';

interface FlowAndAuditProps {
  state: AegisState;
  selectedAgent: AgentId;
  onSelectAgent: (id: AgentId) => void;
}

export const FlowAndAudit: React.FC<FlowAndAuditProps> = ({
  state,
  selectedAgent,
  onSelectAgent,
}) => {
  const flowNodes: { id: AgentId; label: string; count: number; color: string }[] = [
    { id: 'SCOUT', label: 'Scanned', count: state.counters.scanned, color: 'text-cyan-400' },
    { id: 'FILTER', label: 'Killed', count: state.counters.killed, color: 'text-red-400' },
    { id: 'ANALYST', label: 'Scored', count: state.counters.scored, color: 'text-[#d4af37]' },
    { id: 'EXECUTOR', label: 'Executed', count: state.counters.executed, color: 'text-emerald-400' },
    { id: 'RISK', label: 'Stops', count: state.counters.stops, color: 'text-amber-400' },
    { id: 'LOGGER', label: 'Logs', count: state.counters.logs, color: 'text-cyan-300' },
  ];

  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const clampedScore = Math.max(0, Math.min(100, state.analystScore));
  const strokeDashoffset = circumference - (clampedScore / 100) * circumference;
  const ringColor = clampedScore >= 75 ? '#10b981' : '#ef4444';
  const totalXp = state.hardRules.reduce((acc, r) => (r.passed ? acc + r.xp : acc), 0);

  return (
    <div className="flex flex-col gap-3">
      <section className="rounded-xl border border-[#1a2234] bg-[#0b0f18] p-3.5">
        <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-cyan-400 animate-pulse" />
            <h2 className="text-xs font-bold uppercase tracking-widest text-slate-200">
              Live Pipeline Flow • Hard Handoffs
            </h2>
          </div>
          <span className="font-mono text-[11px] text-slate-400">
            Active Audit: <strong className="text-cyan-300">{state.currentAuditAsset}</strong> (
            {formatCompactUsd(state.currentAuditLiquidity)})
          </span>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {flowNodes.map((node, i) => {
            const isActive = state.activeAgentPulse === node.id || selectedAgent === node.id;
            return (
              <React.Fragment key={node.id}>
                <button
                  type="button"
                  onClick={() => onSelectAgent(node.id)}
                  className={`min-w-[102px] flex-1 rounded-lg border px-2.5 py-2 text-left transition-all ${
                    isActive
                      ? 'border-cyan-500/50 bg-cyan-500/10'
                      : 'border-[#1a2234] bg-[#07090e] hover:border-slate-600'
                  }`}
                >
                  <div className="font-mono text-[10px] font-semibold tracking-wider text-slate-400">
                    {node.id}
                  </div>
                  <div className={`font-mono text-base font-bold ${node.color}`}>
                    {node.count.toLocaleString('pt-BR')}
                  </div>
                  <div className="font-mono text-[10px] text-slate-500">{node.label}</div>
                </button>
                {i < flowNodes.length - 1 && (
                  <ArrowRight className="h-4 w-4 shrink-0 text-cyan-500/70 animate-flowPulse" />
                )}
              </React.Fragment>
            );
          })}
        </div>
      </section>

      <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
        <section className="rounded-xl border border-[#1a2234] bg-[#0b0f18] p-3.5">
          <div className="mb-3 flex items-center justify-between gap-2 border-b border-[#1a2234] pb-2">
            <div className="flex items-center gap-2">
              <Shield className="h-4 w-4 text-red-400" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-white">
                FILTER • 8 HARD RULES
              </h3>
            </div>
            <div className="flex items-center gap-2 font-mono text-[10px]">
              <span className="text-cyan-300">+{totalXp} XP</span>
              <span
                className={`rounded border px-1.5 py-0.5 font-bold ${
                  state.currentAuditStatus === 'PASSED'
                    ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                    : 'border-red-500/40 bg-red-500/15 text-red-300'
                }`}
              >
                {state.currentAuditAsset} • {state.currentAuditStatus}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-1.5">
            {state.hardRules.map((rule) => (
              <div
                key={rule.id}
                className={`flex items-center justify-between gap-2 rounded-md border px-2.5 py-1.5 font-mono text-[11px] transition-colors ${
                  rule.passed ? 'border-[#1a2234] bg-[#080c14]' : 'border-red-500/50 bg-red-500/10'
                }`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  {rule.passed ? (
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                  ) : (
                    <XCircle className="h-3.5 w-3.5 shrink-0 text-red-400" />
                  )}
                  <div className="truncate">
                    <span className="text-slate-200">{rule.name}</span>
                    <span className="ml-1.5 text-[10px] text-slate-500">({rule.threshold})</span>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <span className={rule.passed ? 'text-slate-300' : 'font-bold text-red-300'}>
                    {rule.measured}
                  </span>
                  <span
                    className={`rounded px-1 py-0.5 text-[10px] font-bold ${
                      rule.passed ? 'bg-emerald-500/15 text-emerald-300' : 'bg-red-500/20 text-red-300'
                    }`}
                  >
                    {rule.passed ? `+${rule.xp}XP` : 'KILL'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="flex flex-col justify-between rounded-xl border border-[#1a2234] bg-[#0b0f18] p-3.5">
          <div className="mb-3 flex items-center justify-between gap-2 border-b border-[#1a2234] pb-2">
            <div className="flex items-center gap-2">
              <Gauge className="h-4 w-4 text-[#d4af37]" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-white">
                ANALYST • QUANTITATIVE SCORE (0–100)
              </h3>
            </div>
            <span className="font-mono text-[11px] font-semibold text-[#d4af37]">
              {state.analystAsset}
            </span>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-12 items-center my-auto">
            <div className="sm:col-span-7 flex flex-col gap-2.5">
              {state.quantIndicators.map((ind) => {
                const barColor =
                  ind.value >= 80 ? 'bg-emerald-400' : ind.value >= 70 ? 'bg-cyan-400' : 'bg-amber-400';
                return (
                  <div key={ind.key}>
                    <div className="mb-1 flex items-center justify-between font-mono text-[11px]">
                      <span className="text-slate-300">
                        {ind.label} <span className="text-[10px] text-slate-500">({ind.weight})</span>
                      </span>
                      <span className="font-bold text-slate-100">{ind.value}</span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-[#131b2c]">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${barColor}`}
                        style={{ width: `${ind.value}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="sm:col-span-5 flex flex-col items-center justify-center">
              <div className="relative flex h-36 w-36 items-center justify-center">
                <svg className="h-full w-full -rotate-90" viewBox="0 0 132 132">
                  <circle cx="66" cy="66" r={radius} fill="none" stroke="#131b2c" strokeWidth="10" />
                  <circle
                    cx="66"
                    cy="66"
                    r={radius}
                    fill="none"
                    stroke={ringColor}
                    strokeWidth="10"
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={strokeDashoffset}
                    className="transition-all duration-500"
                    style={{ filter: `drop-shadow(0 0 8px ${ringColor}66)` }}
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center font-mono">
                  <span className="text-3xl font-extrabold text-white">{clampedScore}</span>
                  <span className="text-[10px] text-slate-400">/ 100 SCORE</span>
                </div>
              </div>

              <div
                className={`mt-2 w-full rounded-md border px-2 py-1.5 text-center font-mono text-[10px] font-bold tracking-wider ${
                  state.analystHandoff === 'HANDOFF TO EXECUTOR'
                    ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                    : state.analystHandoff === 'SLOT OCCUPIED'
                    ? 'border-[#d4af37]/40 bg-[#d4af37]/15 text-[#d4af37]'
                    : 'border-red-500/40 bg-red-500/15 text-red-300'
                }`}
              >
                {state.analystHandoff}
              </div>
              <span className="mt-1 font-mono text-[10px] text-slate-500">
                Threshold obrigatório: &gt;= 75
              </span>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
