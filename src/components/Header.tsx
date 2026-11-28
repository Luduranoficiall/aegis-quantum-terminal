import React from 'react';
import { Play, Pause, Cpu, ShieldCheck, Activity, TrendingUp } from 'lucide-react';
import { EngineMode, TelemetryStats } from '../types/aegis';
import { formatCurrency, formatUptime } from '../engine/simulation';

interface HeaderProps {
  isRunning: boolean;
  onToggleRun: () => void;
  uptimeSeconds: number;
  mode: EngineMode;
  onModeChange: (mode: EngineMode) => void;
  stats: TelemetryStats;
  lastLatencyUs: number;
}

export const Header: React.FC<HeaderProps> = ({
  isRunning,
  onToggleRun,
  uptimeSeconds,
  mode,
  onModeChange,
  stats,
  lastLatencyUs,
}) => {
  const winRate = stats.totalOps > 0 ? ((stats.wins / stats.totalOps) * 100).toFixed(1) : '0.0';
  const netReturnPct = (((stats.balance - stats.initialBalance) / stats.initialBalance) * 100).toFixed(2);

  return (
    <header className="sticky top-0 z-30 border-b border-[#1a2234] bg-[#07090e]/95 backdrop-blur-md">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#1a2234]/80 bg-[#0a0e17] px-4 py-1.5 text-[11px] font-mono text-slate-400">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#ef4444]/85" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#d4af37]/85" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#10b981]/85" />
          </div>
          <span className="hidden sm:inline text-slate-500">lucas@aegis-core:~$</span>
          <span className="truncate max-w-[260px] md:max-w-none text-cyan-400/90">
            g++ -std=c++20 -O3 -pthread engine/aegis_quantum_terminal.cpp -o engine/aegis_terminal &amp;&amp; ./engine/aegis_terminal
          </span>
        </div>

        <div className="flex items-center gap-3">
          <span className="hidden lg:inline-flex items-center gap-1.5 text-slate-400">
            <Cpu className="h-3.5 w-3.5 text-cyan-400" />
            LATENCY: <strong className="text-emerald-400">{lastLatencyUs}µs</strong>
          </span>
          <span className="text-slate-500">|</span>
          <span className="text-[#d4af37] font-semibold tracking-wide">
            LUCAS DURAN • LUDURANOFICIALL
          </span>
        </div>
      </div>

      <div className="mx-auto flex flex-col gap-3 px-4 py-3 xl:flex-row xl:items-center xl:justify-between">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-cyan-500/30 bg-cyan-500/10 shadow-[0_0_20px_rgba(6,182,212,0.18)]">
              <ShieldCheck className="h-5 w-5 text-cyan-400" />
            </div>
            <div>
              <h1 className="text-sm sm:text-base font-extrabold tracking-wider text-white">
                AEGIS QUANTUM TERMINAL
              </h1>
              <p className="text-[11px] font-mono text-slate-400 tracking-wide">
                Autonomous Multi-Agent Execution Engine
              </p>
            </div>
          </div>

          <div className="hidden sm:block h-7 w-px bg-[#1a2234]" />

          <button
            type="button"
            onClick={onToggleRun}
            className={`inline-flex items-center gap-2 rounded-md border px-3 py-1.5 text-xs font-mono font-semibold transition-all ${
              isRunning
                ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/20'
                : 'border-amber-500/40 bg-amber-500/10 text-amber-300 hover:bg-amber-500/20'
            }`}
          >
            {isRunning ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            {isRunning ? 'PAUSE' : 'RESUME'}
          </button>

          <div className="inline-flex items-center gap-2 rounded-md border border-[#1a2234] bg-[#0b101b] px-3 py-1.5 font-mono text-xs">
            <Activity className={`h-3.5 w-3.5 ${isRunning ? 'text-cyan-400 animate-pulse' : 'text-slate-500'}`} />
            <span className="text-slate-200 tracking-widest">{formatUptime(uptimeSeconds)}</span>
          </div>

          <div
            className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 font-mono text-[11px] font-semibold tracking-wider ${
              isRunning
                ? 'border-emerald-500/35 bg-emerald-500/10 text-emerald-300'
                : 'border-slate-600/50 bg-slate-800/50 text-slate-400'
            }`}
          >
            <span className={`h-2 w-2 rounded-full ${isRunning ? 'bg-emerald-400 animate-ping' : 'bg-slate-500'}`} />
            {isRunning ? 'RUNNING • 6 AGENTS • HARD HANDOFFS' : 'PAUSED • 6 AGENTS • STANDBY'}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 xl:justify-end">
          <div className="inline-flex rounded-lg border border-[#1a2234] bg-[#0b101b] p-0.5 font-mono text-[11px]">
            {(['PAPER RUN', 'LIVE ENGINE'] as EngineMode[]).map((option) => {
              const selected = mode === option;
              return (
                <button
                  key={option}
                  type="button"
                  onClick={() => onModeChange(option)}
                  className={`rounded-md px-3 py-1 font-semibold transition-all ${
                    selected
                      ? option === 'LIVE ENGINE'
                        ? 'bg-red-500/20 text-red-300 border border-red-500/40'
                        : 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                      : 'text-slate-400 hover:text-slate-200 border border-transparent'
                  }`}
                >
                  {option}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-4 rounded-lg border border-[#1a2234] bg-[#0b101b] px-4 py-1.5">
            <div>
              <div className="text-[10px] font-mono uppercase tracking-wider text-slate-400">
                Total Equity ({mode === 'LIVE ENGINE' ? 'LIVE' : 'SIM'})
              </div>
              <div className="flex items-baseline gap-2">
                <span className="font-mono text-lg sm:text-xl font-bold text-white">
                  {formatCurrency(stats.balance)}
                </span>
                <span className="inline-flex items-center gap-0.5 font-mono text-xs font-semibold text-emerald-400">
                  <TrendingUp className="h-3 w-3" />+{netReturnPct}%
                </span>
              </div>
            </div>

            <div className="h-8 w-px bg-[#1a2234]" />

            <div className="flex gap-3 font-mono text-xs">
              <div>
                <div className="text-[10px] text-slate-500">WIN RATE</div>
                <div className="font-bold text-[#d4af37]">{winRate}%</div>
              </div>
              <div>
                <div className="text-[10px] text-slate-500">OPS</div>
                <div className="font-bold text-cyan-300">{stats.totalOps}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};
