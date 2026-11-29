import React, { useState } from 'react';
import { TrendingUp, TrendingDown, Target, ShieldAlert, Crosshair } from 'lucide-react';
import { ActivePosition } from '../types/aegis';
import { formatAssetPrice, formatCompactUsd, formatCurrency } from '../engine/simulation';

interface TrailingChartProps {
  position: ActivePosition | null;
  onInjectSignal: () => void;
}

export const TrailingChart: React.FC<TrailingChartProps> = ({ position, onInjectSignal }) => {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  if (!position) {
    return (
      <section className="flex flex-col items-center justify-center rounded-xl border border-[#1a2234] bg-[#0b0f18] p-8 text-center">
        <Crosshair className="mb-3 h-8 w-8 text-cyan-400/70" />
        <h3 className="text-sm font-bold uppercase tracking-wider text-slate-200">
          Nenhuma Posição Aberta • Aguardando Score &gt;= 75
        </h3>
        <p className="mt-1 max-w-md font-mono text-xs text-slate-400">
          O agente EXECUTOR mantém capital protegido em caixa até o hard handoff do ANALYST.
        </p>
        <button
          type="button"
          onClick={onInjectSignal}
          className="mt-4 rounded-md border border-cyan-500/40 bg-cyan-500/15 px-4 py-2 font-mono text-xs font-semibold text-cyan-300 hover:bg-cyan-500/25 transition-colors"
        >
          + INJETAR SINAL MANUAL AGORA
        </button>
      </section>
    );
  }

  const width = 680;
  const height = 240;
  const pad = { top: 20, right: 64, bottom: 26, left: 16 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  const prices = position.history.map((p) => p.price);
  const allValues = [
    ...prices,
    position.stopLossPrice,
    position.trailingTriggerPrice,
    position.dynamicStopPrice,
    position.peakPrice,
    position.entryPrice,
  ];

  const minVal = Math.min(...allValues) * 0.992;
  const maxVal = Math.max(...allValues) * 1.008;
  const range = Math.max(0.0001, maxVal - minVal);

  const getX = (idx: number) => pad.left + (idx / Math.max(1, position.history.length - 1)) * plotW;
  const getY = (val: number) => pad.top + plotH - ((val - minVal) / range) * plotH;

  const linePath = position.history
    .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${getX(i).toFixed(1)} ${getY(pt.price).toFixed(1)}`)
    .join(' ');
  const areaPath = `${linePath} L ${getX(position.history.length - 1).toFixed(1)} ${(pad.top + plotH).toFixed(1)} L ${getX(0).toFixed(1)} ${(pad.top + plotH).toFixed(1)} Z`;

  const slY = getY(position.stopLossPrice);
  const trailingY = getY(position.trailingTriggerPrice);
  const dynStopY = getY(position.dynamicStopPrice);
  const peakY = getY(position.peakPrice);
  const entryY = getY(position.entryPrice);

  const isPositive = position.unrealizedPnlUsd >= 0;
  const strokeColor = isPositive ? '#10b981' : '#ef4444';
  const activePoint =
    hoverIdx !== null && position.history[hoverIdx]
      ? position.history[hoverIdx]
      : position.history[position.history.length - 1];

  return (
    <section className="rounded-xl border border-[#1a2234] bg-[#0b0f18] p-3.5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3 border-b border-[#1a2234] pb-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="rounded border border-emerald-500/40 bg-emerald-500/15 px-2 py-0.5 font-mono text-[10px] font-bold text-emerald-300">
            ACTIVE POSITION • {position.id}
          </span>
          <h3 className="font-mono text-base font-extrabold text-white">{position.pair}</h3>
          <span className="font-mono text-xs text-slate-400">
            Liq {formatCompactUsd(position.liquidityUsd)} • Entry Score{' '}
            <strong className="text-[#d4af37]">{position.scoreAtEntry}/100</strong>
          </span>
        </div>

        <div className="flex items-center gap-3 font-mono">
          <div className="text-right">
            <div className="text-[10px] text-slate-500">UNREALIZED P&amp;L</div>
            <div className={`flex items-center justify-end gap-1 text-base font-extrabold ${isPositive ? 'text-emerald-400' : 'text-red-400'}`}>
              {isPositive ? <TrendingUp className="h-4 w-4" /> : <TrendingDown className="h-4 w-4" />}
              {isPositive ? '+' : ''}
              {formatCurrency(position.unrealizedPnlUsd)} ({isPositive ? '+' : ''}
              {position.unrealizedPnlPct.toFixed(2)}%)
            </div>
          </div>
        </div>
      </div>

      <div className="relative w-full overflow-hidden rounded-lg border border-[#1a2234] bg-[#07090e] p-2">
        <svg viewBox={`0 0 ${width} ${height}`} className="h-[220px] w-full select-none" onMouseLeave={() => setHoverIdx(null)}>
          <defs>
            <linearGradient id="aegisPriceGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={strokeColor} stopOpacity="0.32" />
              <stop offset="100%" stopColor={strokeColor} stopOpacity="0.01" />
            </linearGradient>
          </defs>

          {[0.2, 0.5, 0.8].map((ratio) => (
            <line key={ratio} x1={pad.left} x2={width - pad.right} y1={pad.top + plotH * ratio} y2={pad.top + plotH * ratio} stroke="#1a2234" strokeDasharray="2 4" strokeWidth="1" />
          ))}

          <line x1={pad.left} x2={width - pad.right} y1={trailingY} y2={trailingY} stroke="#d4af37" strokeDasharray="5 4" strokeWidth="1.2" />
          <text x={width - pad.right + 4} y={trailingY + 3} fill="#d4af37" className="font-mono text-[9px] font-bold">+12% TR</text>

          <line x1={pad.left} x2={width - pad.right} y1={peakY} y2={peakY} stroke="#06b6d4" strokeDasharray="2 3" strokeWidth="1" opacity="0.8" />
          <text x={pad.left + 4} y={Math.max(12, peakY - 4)} fill="#06b6d4" className="font-mono text-[9px]">
            PEAK {formatAssetPrice(position.peakPrice)} (+{position.peakPct.toFixed(1)}%)
          </text>

          <line x1={pad.left} x2={width - pad.right} y1={entryY} y2={entryY} stroke="#475569" strokeDasharray="3 3" strokeWidth="1" />
          <text x={width - pad.right + 4} y={entryY + 3} fill="#94a3b8" className="font-mono text-[9px]">ENTRY</text>

          <line x1={pad.left} x2={width - pad.right} y1={slY} y2={slY} stroke="#ef4444" strokeDasharray="5 4" strokeWidth="1.3" />
          <text x={width - pad.right + 4} y={slY + 3} fill="#ef4444" className="font-mono text-[9px] font-bold">-6% SL</text>

          {position.trailingActive && (
            <>
              <line x1={pad.left} x2={width - pad.right} y1={dynStopY} y2={dynStopY} stroke="#10b981" strokeWidth="1.5" />
              <text x={width - pad.right + 4} y={dynStopY - 4} fill="#10b981" className="font-mono text-[9px] font-bold">DYN STOP</text>
            </>
          )}

          <path d={areaPath} fill="url(#aegisPriceGrad)" />
          <path d={linePath} fill="none" stroke={strokeColor} strokeWidth="2.2" />

          {position.history.map((pt, i) => {
            const cx = getX(i);
            const cy = getY(pt.price);
            const isHovered = hoverIdx === i;
            const isLast = i === position.history.length - 1;
            return (
              <g key={pt.tick}>
                {(isHovered || (hoverIdx === null && isLast)) && (
                  <>
                    <line x1={cx} x2={cx} y1={pad.top} y2={pad.top + plotH} stroke="#334155" strokeDasharray="2 2" />
                    <circle cx={cx} cy={cy} r={isHovered ? 5 : 4} fill={strokeColor} stroke="#07090e" strokeWidth="2" />
                  </>
                )}
                <rect
                  x={cx - plotW / Math.max(2, position.history.length * 2)}
                  y={pad.top}
                  width={plotW / Math.max(1, position.history.length)}
                  height={plotH}
                  fill="transparent"
                  onMouseEnter={() => setHoverIdx(i)}
                />
              </g>
            );
          })}

          {[0, Math.floor(position.history.length / 2), position.history.length - 1]
            .filter((v, idx, arr) => arr.indexOf(v) === idx && position.history[v])
            .map((idx) => (
              <text key={idx} x={getX(idx)} y={height - 6} textAnchor="middle" fill="#64748b" className="font-mono text-[9px]">
                {position.history[idx].time}
              </text>
            ))}
        </svg>

        <div className="mt-1 flex flex-wrap items-center justify-between gap-2 border-t border-[#1a2234]/70 pt-1.5 font-mono text-[11px] text-slate-400">
          <span>
            Cursor [{activePoint.time}]:{' '}
            <strong className="text-white">{formatAssetPrice(activePoint.price)}</strong> (
            <span className={activePoint.pct >= 0 ? 'text-emerald-400' : 'text-red-400'}>
              {activePoint.pct >= 0 ? '+' : ''}
              {activePoint.pct.toFixed(2)}%
            </span>
            )
          </span>
          <span className={`inline-flex items-center gap-1 rounded px-2 py-0.5 text-[10px] font-bold ${position.trailingActive ? 'bg-emerald-500/15 text-emerald-300' : 'bg-[#d4af37]/15 text-[#d4af37]'}`}>
            <Target className="h-3 w-3" />
            {position.trailingActive
              ? `TRAILING LOCKED @ ${formatAssetPrice(position.dynamicStopPrice)}`
              : `AGUARDANDO +12% (${formatAssetPrice(position.trailingTriggerPrice)})`}
          </span>
        </div>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4 font-mono">
        <div className="rounded-lg border border-[#1a2234] bg-[#080c14] p-2.5">
          <div className="text-[10px] text-slate-500">ENTRY / ALLOC (8%)</div>
          <div className="mt-0.5 text-xs font-bold text-white">{formatAssetPrice(position.entryPrice)}</div>
          <div className="text-[11px] text-cyan-400">{formatCurrency(position.allocationUsd)}</div>
        </div>
        <div className="rounded-lg border border-[#1a2234] bg-[#080c14] p-2.5">
          <div className="text-[10px] text-slate-500">MARK / PEAK MAX</div>
          <div className="mt-0.5 text-xs font-bold text-white">{formatAssetPrice(position.currentPrice)}</div>
          <div className="text-[11px] text-emerald-400">Peak {formatAssetPrice(position.peakPrice)} (+{position.peakPct.toFixed(1)}%)</div>
        </div>
        <div className="rounded-lg border border-red-500/25 bg-[#080c14] p-2.5">
          <div className="flex items-center gap-1 text-[10px] text-red-400">
            <ShieldAlert className="h-3 w-3" /> HARD STOP (-6%)
          </div>
          <div className="mt-0.5 text-xs font-bold text-red-300">{formatAssetPrice(position.stopLossPrice)}</div>
          <div className="text-[11px] text-slate-500">Imutável na entrada</div>
        </div>
        <div className="rounded-lg border border-[#d4af37]/30 bg-[#080c14] p-2.5">
          <div className="text-[10px] text-[#d4af37]">TRAILING (+12%)</div>
          <div className="mt-0.5 text-xs font-bold text-[#d4af37]">{formatAssetPrice(position.trailingTriggerPrice)}</div>
          <div className="text-[11px] text-slate-400">Floor: {formatAssetPrice(position.dynamicStopPrice)}</div>
        </div>
      </div>
    </section>
  );
};
