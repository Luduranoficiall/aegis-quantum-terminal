import React, { useEffect, useRef, useState } from 'react';
import { BarChart3, Terminal, PlusCircle, Gauge } from 'lucide-react';
import { AegisState, LogFilter, SimulationSpeed } from '../types/aegis';

interface TelemetryAndTerminalProps {
  state: AegisState;
  speed: SimulationSpeed;
  onSpeedChange: (speed: SimulationSpeed) => void;
  onInjectSignal: () => void;
}

const CATEGORY_BADGE: Record<string, string> = {
  EXEC: 'text-emerald-300 bg-emerald-500/15 border-emerald-500/35',
  KILL: 'text-red-300 bg-red-500/15 border-red-500/35',
  RISK: 'text-amber-300 bg-amber-500/15 border-amber-500/35',
  SCAN: 'text-cyan-300 bg-cyan-500/15 border-cyan-500/35',
  SCORE: 'text-[#d4af37] bg-[#d4af37]/15 border-[#d4af37]/35',
  SYS: 'text-slate-300 bg-slate-700/30 border-slate-600/40',
};

export const TelemetryAndTerminal: React.FC<TelemetryAndTerminalProps> = ({
  state,
  speed,
  onSpeedChange,
  onInjectSignal,
}) => {
  const [filter, setFilter] = useState<LogFilter>('ALL');
  const logBoxRef = useRef<HTMLDivElement | null>(null);

  const filteredLogs = state.logs.filter((entry) => (filter === 'ALL' ? true : entry.category === filter));

  useEffect(() => {
    if (logBoxRef.current) {
      logBoxRef.current.scrollTop = logBoxRef.current.scrollHeight;
    }
  }, [filteredLogs.length]);

  const scanned = Math.max(1, state.counters.scanned);
  const filteredPass = Math.max(0, state.counters.scanned - state.counters.killed);
  const funnelBars = [
    { label: 'Scanned', value: state.counters.scanned, pct: 100, color: 'bg-cyan-400' },
    { label: 'Filtered (Pass)', value: filteredPass, pct: Math.max(6, Math.round((filteredPass / scanned) * 100)), color: 'bg-sky-400' },
    { label: 'Scored (>=75)', value: state.counters.scored, pct: Math.max(5, Math.round((state.counters.scored / scanned) * 100)), color: 'bg-[#d4af37]' },
    { label: 'Executed', value: state.counters.executed, pct: Math.max(4, Math.round((state.counters.executed / scanned) * 100)), color: 'bg-emerald-400' },
  ];

  const winLossRatio =
    state.stats.losses > 0 ? (state.stats.wins / state.stats.losses).toFixed(2) : `${state.stats.wins}.00`;

  return (
    <aside className="flex flex-col gap-3">
      <section className="rounded-xl border border-[#1a2234] bg-[#0b0f18] p-3.5">
        <div className="mb-3 flex items-center justify-between border-b border-[#1a2234] pb-2">
          <div className="flex items-center gap-2">
            <BarChart3 className="h-4 w-4 text-cyan-400" />
            <h2 className="text-xs font-bold uppercase tracking-widest text-white">PERFORMANCE TELEMETRY</h2>
          </div>
          <span className="font-mono text-[10px] text-emerald-400">AVG {state.stats.avgLatencyUs}µs</span>
        </div>

        <div className="flex flex-col gap-2.5">
          {funnelBars.map((bar) => (
            <div key={bar.label}>
              <div className="mb-1 flex items-center justify-between font-mono text-[11px]">
                <span className="text-slate-300">{bar.label}</span>
                <span className="font-bold text-slate-100">
                  {bar.value.toLocaleString('pt-BR')} <span className="text-[10px] text-slate-500">({bar.pct}%)</span>
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-[#131b2c]">
                <div className={`h-full rounded-full transition-all duration-500 ${bar.color}`} style={{ width: `${bar.pct}%` }} />
              </div>
            </div>
          ))}
        </div>

        <div className="mt-3.5 grid grid-cols-3 gap-2 font-mono">
          <div className="rounded-lg border border-[#1a2234] bg-[#07090e] p-2 text-center">
            <div className="text-[9px] text-slate-500">WIN / LOSS</div>
            <div className="mt-0.5 text-sm font-extrabold text-[#d4af37]">{winLossRatio}x</div>
            <div className="text-[10px] text-slate-400">{state.stats.wins}W / {state.stats.losses}L</div>
          </div>
          <div className="rounded-lg border border-emerald-500/25 bg-[#07090e] p-2 text-center">
            <div className="text-[9px] text-slate-500">BEST TRADE</div>
            <div className="mt-0.5 text-sm font-extrabold text-emerald-400">+{state.stats.bestTradePct.toFixed(1)}%</div>
            <div className="text-[10px] text-slate-400">Trailing Peak</div>
          </div>
          <div className="rounded-lg border border-red-500/25 bg-[#07090e] p-2 text-center">
            <div className="text-[9px] text-slate-500">WORST LOSS</div>
            <div className="mt-0.5 text-sm font-extrabold text-red-400">{state.stats.worstLossPct.toFixed(1)}%</div>
            <div className="text-[10px] text-slate-400">Capped @ -6%</div>
          </div>
        </div>
      </section>

      <section className="flex flex-1 flex-col rounded-xl border border-[#1a2234] bg-[#0b0f18] p-3.5">
        <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2 border-b border-[#1a2234] pb-2">
          <div className="flex items-center gap-2">
            <Terminal className="h-4 w-4 text-emerald-400" />
            <h2 className="font-mono text-xs font-bold text-white">tail -f aegis_engine.log</h2>
          </div>

          <div className="flex items-center gap-1 rounded border border-[#1a2234] bg-[#07090e] p-0.5 font-mono text-[10px]">
            <Gauge className="mx-1 h-3 w-3 text-slate-400" />
            {([1, 2, 5] as SimulationSpeed[]).map((spd) => (
              <button
                key={spd}
                type="button"
                onClick={() => onSpeedChange(spd)}
                className={`rounded px-2 py-0.5 font-bold transition-colors ${
                  speed === spd ? 'bg-cyan-500/25 text-cyan-300' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {spd}x
              </button>
            ))}
          </div>
        </div>

        <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1 font-mono text-[10px]">
            {(['ALL', 'EXEC', 'KILL', 'RISK'] as LogFilter[]).map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setFilter(f)}
                className={`rounded border px-2 py-1 font-semibold transition-colors ${
                  filter === f
                    ? 'border-cyan-500/50 bg-cyan-500/15 text-cyan-300'
                    : 'border-[#1a2234] bg-[#07090e] text-slate-400 hover:text-slate-200'
                }`}
              >
                {f}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={onInjectSignal}
            className="inline-flex items-center gap-1.5 rounded border border-emerald-500/40 bg-emerald-500/15 px-2.5 py-1 font-mono text-[10px] font-bold text-emerald-300 hover:bg-emerald-500/25 transition-colors"
          >
            <PlusCircle className="h-3.5 w-3.5" />
            INJECT SIGNAL
          </button>
        </div>

        <div
          ref={logBoxRef}
          className="h-[340px] xl:h-[420px] overflow-y-auto rounded-lg border border-[#1a2234] bg-[#05070c] p-2.5 font-mono text-[11px] leading-relaxed"
        >
          {filteredLogs.length === 0 ? (
            <div className="py-12 text-center text-slate-500">
              Aguardando eventos da categoria [{filter}]...
            </div>
          ) : (
            filteredLogs.map((log) => (
              <div key={log.id} className="mb-1.5 border-b border-[#1a2234]/40 pb-1.5 last:border-b-0">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-slate-500">[{log.timestamp}]</span>
                  <span className={`rounded border px-1 py-0 text-[9px] font-bold ${CATEGORY_BADGE[log.category] ?? CATEGORY_BADGE.SYS}`}>
                    {log.category}
                  </span>
                  <span className="text-cyan-400/90 font-semibold">{log.agent}</span>
                  {log.asset && <span className="text-white font-semibold">{log.asset}</span>}
                  <span className="ml-auto text-[10px] text-emerald-400/80">{log.latencyUs}µs</span>
                </div>
                <div className="mt-0.5 text-slate-300">{log.message}</div>
              </div>
            ))
          )}
        </div>
      </section>
    </aside>
  );
};
