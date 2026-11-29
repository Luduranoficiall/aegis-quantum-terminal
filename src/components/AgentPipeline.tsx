import React from 'react';
import { Radar, Filter, BrainCircuit, Zap, ShieldAlert, FileCode2, Cpu, ChevronRight } from 'lucide-react';
import { AegisState, AgentId } from '../types/aegis';
import { AGENT_SPECS, formatCompactUsd } from '../engine/simulation';

interface AgentPipelineProps {
  state: AegisState;
  selectedAgent: AgentId;
  onSelectAgent: (id: AgentId) => void;
}

const AGENT_ICONS: Record<AgentId, React.ReactNode> = {
  SCOUT: <Radar className="h-4 w-4" />,
  FILTER: <Filter className="h-4 w-4" />,
  ANALYST: <BrainCircuit className="h-4 w-4" />,
  EXECUTOR: <Zap className="h-4 w-4" />,
  RISK: <ShieldAlert className="h-4 w-4" />,
  LOGGER: <FileCode2 className="h-4 w-4" />,
};

const ACCENT_STYLES = {
  cyan: {
    badge: 'border-cyan-500/40 bg-cyan-500/15 text-cyan-300',
    ring: 'border-cyan-500/60 bg-cyan-500/[0.06] shadow-[0_0_18px_rgba(6,182,212,0.12)]',
    icon: 'text-cyan-400',
  },
  red: {
    badge: 'border-red-500/40 bg-red-500/15 text-red-300',
    ring: 'border-red-500/60 bg-red-500/[0.06] shadow-[0_0_18px_rgba(239,68,68,0.12)]',
    icon: 'text-red-400',
  },
  gold: {
    badge: 'border-[#d4af37]/40 bg-[#d4af37]/15 text-[#d4af37]',
    ring: 'border-[#d4af37]/60 bg-[#d4af37]/[0.06] shadow-[0_0_18px_rgba(212,175,55,0.12)]',
    icon: 'text-[#d4af37]',
  },
  emerald: {
    badge: 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300',
    ring: 'border-emerald-500/60 bg-emerald-500/[0.06] shadow-[0_0_18px_rgba(16,185,129,0.12)]',
    icon: 'text-emerald-400',
  },
};

export const AgentPipeline: React.FC<AgentPipelineProps> = ({
  state,
  selectedAgent,
  onSelectAgent,
}) => {
  const activeSpec = AGENT_SPECS.find((a) => a.id === selectedAgent) ?? AGENT_SPECS[0];

  const getLiveMetric = (id: AgentId): { primary: string; secondary: string } => {
    switch (id) {
      case 'SCOUT':
        return { primary: `${state.counters.scanned} scanned`, secondary: `Liq: ${formatCompactUsd(state.currentAuditLiquidity)}` };
      case 'FILTER':
        return { primary: `${state.counters.killed} killed`, secondary: `${state.hardRules.filter((r) => r.passed).length}/8 rules OK` };
      case 'ANALYST':
        return { primary: `Score ${state.analystScore}/100`, secondary: `${state.counters.scored} scored` };
      case 'EXECUTOR':
        return { primary: `${state.counters.executed} execs`, secondary: state.activePosition ? `Alloc 8% (${state.activePosition.pair})` : 'Slot Ready (8% max)' };
      case 'RISK':
        return { primary: `${state.counters.stops} stops`, secondary: state.activePosition?.trailingActive ? 'Trailing +12% ARMED' : 'SL -6% | TR +12%' };
      case 'LOGGER':
        return { primary: `${state.counters.logs} logs`, secondary: `Lat: ${state.lastLatencyUs}µs` };
    }
  };

  return (
    <aside className="flex flex-col gap-3">
      <div className="rounded-xl border border-[#1a2234] bg-[#0b0f18] p-3.5">
        <div className="mb-3 flex items-center justify-between">
          <div>
            <h2 className="text-xs font-bold uppercase tracking-widest text-slate-200">
              Multi-Agent Pipeline
            </h2>
            <p className="text-[11px] font-mono text-slate-500">
              6 Autonomous Units • Click to inspect
            </p>
          </div>
          <span className="rounded border border-[#1a2234] bg-[#07090e] px-2 py-0.5 font-mono text-[10px] text-cyan-400">
            STRICT_SEQ
          </span>
        </div>

        <div className="flex flex-col gap-2">
          {AGENT_SPECS.map((agent, idx) => {
            const isSelected = selectedAgent === agent.id;
            const isPulsing = state.activeAgentPulse === agent.id;
            const style = ACCENT_STYLES[agent.accent];
            const live = getLiveMetric(agent.id);

            return (
              <button
                key={agent.id}
                type="button"
                onClick={() => onSelectAgent(agent.id)}
                className={`group relative w-full rounded-lg border p-3 text-left transition-all ${
                  isSelected
                    ? style.ring
                    : 'border-[#1a2234] bg-[#090d16] hover:border-slate-600/70 hover:bg-[#0e1422]'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <div className={`flex h-8 w-8 items-center justify-center rounded-md border border-[#1a2234] bg-[#07090e] ${style.icon}`}>
                      {AGENT_ICONS[agent.id]}
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono text-[10px] text-slate-500">0{idx + 1}</span>
                        <span className="text-xs font-bold tracking-wider text-white">{agent.id}</span>
                        {isPulsing && <span className="h-1.5 w-1.5 rounded-full bg-cyan-400 animate-ping" />}
                      </div>
                      <p className="text-[11px] text-slate-400 leading-tight mt-0.5">{agent.subtitle}</p>
                    </div>
                  </div>
                  <span className={`shrink-0 rounded border px-1.5 py-0.5 font-mono text-[10px] font-bold tracking-wider ${style.badge}`}>
                    {agent.badge}
                  </span>
                </div>

                <div className="mt-2.5 flex items-center justify-between border-t border-[#1a2234]/70 pt-2 font-mono text-[11px]">
                  <span className="font-semibold text-slate-200">{live.primary}</span>
                  <span className="flex items-center gap-1 text-slate-400">
                    {live.secondary}
                    <ChevronRight className={`h-3 w-3 transition-transform ${isSelected ? 'translate-x-0.5 text-cyan-400' : 'text-slate-600'}`} />
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <div className="rounded-xl border border-cyan-500/30 bg-[#0b0f18] p-3.5">
        <div className="mb-2.5 flex items-center justify-between border-b border-[#1a2234] pb-2">
          <div className="flex items-center gap-2">
            <Cpu className="h-4 w-4 text-cyan-400" />
            <span className="font-mono text-xs font-bold text-white">INSPECTOR • {activeSpec.id}</span>
          </div>
          <span className="font-mono text-[10px] text-emerald-400">{activeSpec.threadAffinity}</span>
        </div>

        <div className="mb-2.5 rounded-md border border-[#1a2234] bg-[#07090e] px-2.5 py-1.5 font-mono text-[11px] text-cyan-300/90">
          {activeSpec.runtimeModule}
        </div>

        <div className="grid grid-cols-1 gap-1.5 font-mono text-[11px]">
          {activeSpec.parameters.map((param) => (
            <div key={param.label} className="flex items-center justify-between rounded border border-[#1a2234]/70 bg-[#080c14] px-2.5 py-1.5">
              <span className="text-slate-400">{param.label}</span>
              <span className="font-semibold text-slate-100">{param.value}</span>
            </div>
          ))}
        </div>
      </div>
    </aside>
  );
};
