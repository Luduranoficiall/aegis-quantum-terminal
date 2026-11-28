import React, { useEffect, useState, useCallback } from 'react';
import { AgentId, EngineMode, SimulationSpeed } from './types/aegis';
import { createInitialState, stepSimulation } from './engine/simulation';
import { Header } from './components/Header';
import { AgentPipeline } from './components/AgentPipeline';
import { FlowAndAudit } from './components/FlowAndAudit';
import { TrailingChart } from './components/TrailingChart';
import { TelemetryAndTerminal } from './components/TelemetryAndTerminal';

export default function App() {
  const [state, setState] = useState(() => createInitialState());
  const [isRunning, setIsRunning] = useState(true);
  const [mode, setMode] = useState<EngineMode>('PAPER RUN');
  const [speed, setSpeed] = useState<SimulationSpeed>(1);
  const [selectedAgent, setSelectedAgent] = useState<AgentId>('ANALYST');
  const [statusBanner, setStatusBanner] = useState<string | null>(null);

  useEffect(() => {
    if (!isRunning) return;
    const timer = window.setInterval(() => {
      setState((prev) => ({ ...prev, uptimeSeconds: prev.uptimeSeconds + 1 }));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isRunning]);

  useEffect(() => {
    if (!isRunning) return;
    const intervalMs = Math.round(1600 / speed);
    const simTimer = window.setInterval(() => {
      setState((prev) => stepSimulation(prev, false));
    }, intervalMs);
    return () => window.clearInterval(simTimer);
  }, [isRunning, speed]);

  const showBanner = useCallback((msg: string) => {
    setStatusBanner(msg);
    window.setTimeout(() => {
      setStatusBanner((curr) => (curr === msg ? null : curr));
    }, 3200);
  }, []);

  const handleModeChange = useCallback(
    (nextMode: EngineMode) => {
      setMode(nextMode);
      showBanner(
        nextMode === 'LIVE ENGINE'
          ? 'Modo LIVE ENGINE ativado (simulação determinística de roteamento IOC em cliente).'
          : 'Modo PAPER RUN ativado • Sandbox quantitativo de execução.'
      );
    },
    [showBanner]
  );

  const handleInjectSignal = useCallback(() => {
    setState((prev) => stepSimulation(prev, true));
    setSelectedAgent('EXECUTOR');
    showBanner('Sinal quantitativo manual injetado no pipeline → Handoff direto ao EXECUTOR.');
  }, [showBanner]);

  return (
    <div className="min-h-screen bg-[#07090e] aegis-grid-bg text-slate-100 flex flex-col">
      <Header
        isRunning={isRunning}
        onToggleRun={() => setIsRunning((r) => !r)}
        uptimeSeconds={state.uptimeSeconds}
        mode={mode}
        onModeChange={handleModeChange}
        stats={state.stats}
        lastLatencyUs={state.lastLatencyUs}
      />

      {statusBanner && (
        <div className="mx-auto mt-3 w-full max-w-[1920px] px-4">
          <div className="flex items-center justify-between rounded-lg border border-cyan-500/40 bg-cyan-500/10 px-3.5 py-2 font-mono text-xs text-cyan-200">
            <span>{statusBanner}</span>
            <button
              type="button"
              onClick={() => setStatusBanner(null)}
              className="ml-4 text-[10px] uppercase text-cyan-400 hover:text-white"
            >
              [DISMISS]
            </button>
          </div>
        </div>
      )}

      <main className="mx-auto w-full max-w-[1920px] flex-1 p-4">
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-12 items-start">
          <div className="xl:col-span-3">
            <AgentPipeline
              state={state}
              selectedAgent={selectedAgent}
              onSelectAgent={setSelectedAgent}
            />
          </div>

          <div className="xl:col-span-6 flex flex-col gap-4">
            <FlowAndAudit
              state={state}
              selectedAgent={selectedAgent}
              onSelectAgent={setSelectedAgent}
            />
            <TrailingChart
              position={state.activePosition}
              onInjectSignal={handleInjectSignal}
            />
          </div>

          <div className="xl:col-span-3">
            <TelemetryAndTerminal
              state={state}
              speed={speed}
              onSpeedChange={setSpeed}
              onInjectSignal={handleInjectSignal}
            />
          </div>
        </div>
      </main>

      <footer className="border-t border-[#1a2234] bg-[#07090e]/90 px-4 py-2.5 text-center font-mono text-[11px] text-slate-500">
        AEGIS QUANTUM TERMINAL v2.4 • Engineered by{' '}
        <span className="text-[#d4af37] font-semibold">Lucas Duran (Luduranoficiall)</span> •
        Client-Side Multi-Agent Telemetry Simulation
      </footer>
    </div>
  );
}
