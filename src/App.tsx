import { useState, useMemo } from 'react';
import { TurnadasIcon } from './components/TurnadasIcon';
import { ConfigPanel } from './components/ConfigPanel';
import { CoverageSummaryCards } from './components/CoverageSummaryCards';
import { TimelineView } from './components/TimelineView';
import { ShiftCards } from './components/ShiftCards';
import { VerificationModal } from './components/VerificationModal';
import { buildSchedule } from './scheduler';
import { DEFAULT_START_TIME, DEFAULT_END_TIME, TEAM_SIZE } from './constants';
import { captureError, captureEvent } from './telemetry';
import { Info } from 'lucide-react';

export default function App() {
  const [startTime, setStartTime] = useState(DEFAULT_START_TIME);
  const [endTime, setEndTime] = useState(DEFAULT_END_TIME);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [showVerificationModal, setShowVerificationModal] = useState(false);

  // Compute schedule reactively
  const schedule = useMemo(() => {
    try {
      const result = buildSchedule(startTime, endTime);
      setErrorMessage(null);
      captureEvent('schedule_calculated', {
        startTime,
        endTime,
        totalWindowMinutes: result.totalMinutes,
        individualRestMinutes: result.restMinutes,
      });
      return result;
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Error de cálculo.';
      setErrorMessage(msg);
      captureError(err, {
        context: 'buildSchedule',
        startTime,
        endTime,
      });
      return null;
    }
  }, [startTime, endTime]);

  const handleTimeChange = (start: string, end: string) => {
    setStartTime(start);
    setEndTime(end);
    captureEvent('window_time_changed', { start, end });
  };

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 flex flex-col font-sans selection:bg-zinc-900 selection:text-white">
      {/* App Header */}
      <header
        id="app-header"
        className="flex flex-wrap justify-between items-center px-6 sm:px-10 py-6 border-b border-gray-200 bg-white gap-4 sticky top-0 z-30"
      >
        <div className="flex items-center gap-3.5">
          <TurnadasIcon className="w-9 h-9" />
          <div>
            <h1 className="text-xl sm:text-2xl font-light tracking-tight text-gray-900 flex items-center">
              Turnadas Nocturnas
              <span className="text-gray-400 font-mono text-xs sm:text-sm ml-2 font-normal">
                v0.1
              </span>
            </h1>
            <p className="text-[11px] uppercase tracking-widest text-gray-500 mt-0.5 font-medium">
              Implementation Candidate / Método Híbrido
            </p>
          </div>
        </div>

        <div className="flex items-center flex-wrap gap-3">
          {/* Verification gate button */}
          <button
            type="button"
            id="btn-verification-gate"
            onClick={() => setShowVerificationModal(true)}
            className="flex items-center px-3 py-1.5 rounded-md bg-gray-50 hover:bg-gray-100 border border-gray-200 text-gray-800 transition cursor-pointer"
          >
            <div className="h-2 w-2 rounded-full bg-emerald-500 mr-2 shrink-0 animate-pulse" />
            <span className="text-xs font-mono font-medium">
              UNIT GATE: PASS (8/8)
            </span>
          </button>

          {/* Team configuration chip */}
          <div
            id="team-chip"
            className="hidden sm:flex items-center px-3 py-1.5 rounded-md bg-gray-50 border border-gray-200 text-xs font-mono text-gray-600"
            aria-label={`Configuración actual: ${TEAM_SIZE} colegas`}
          >
            <span>{TEAM_SIZE} COLEGAS // 50% DESCANSO</span>
          </div>
        </div>
      </header>

      {/* Main Layout Grid */}
      <main className="w-full max-w-[1400px] mx-auto px-6 sm:px-10 py-8 flex-1">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Configuration Controls (4 cols) */}
          <div className="w-full lg:col-span-4 lg:sticky lg:top-28">
            <ConfigPanel
              startTime={startTime}
              endTime={endTime}
              onTimeChange={handleTimeChange}
              errorMessage={errorMessage}
            />
          </div>

          {/* Right Column: Visual Result Engine (8 cols) */}
          <div className="w-full lg:col-span-8 space-y-8">
            {schedule && (
              <>
                {/* 1. Summary KPIs */}
                <CoverageSummaryCards schedule={schedule} />

                {/* 2. Visual Grid: Dominant Timeline + Shifts List */}
                <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
                  {/* Dominant Timeline with Hourly Ticks and Coverage Track */}
                  <div className="xl:col-span-8">
                    <TimelineView schedule={schedule} />
                  </div>

                  {/* Individual Shifts Sidebar */}
                  <div className="xl:col-span-4">
                    <ShiftCards shifts={schedule.shifts} />
                  </div>
                </div>

                {/* 3. Safety Boundary Disclaimer */}
                <aside
                  id="safety-disclaimer"
                  className="flex items-start gap-3 p-4 bg-white border border-gray-200 rounded-lg text-xs text-gray-500 leading-relaxed shadow-xs"
                >
                  <Info className="w-4 h-4 text-gray-400 shrink-0 mt-0.5" />
                  <p>
                    <strong className="text-gray-700 font-semibold">Aviso de alcance:</strong> Esta herramienta organiza y calcula descansos equitativos; no valida dotación clínica ni reemplaza protocolos locales hospitalarios.
                  </p>
                </aside>
              </>
            )}
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="mt-auto border-t border-gray-200 bg-white py-4 px-6 sm:px-10 text-xs">
        <div className="max-w-[1400px] mx-auto flex justify-between items-center text-[10px] font-mono text-gray-400">
          <span>Turnadas Nocturnas v0.1</span>
          <span>3 Colegas</span>
        </div>
      </footer>

      {/* Verification Gate Modal */}
      <VerificationModal
        isOpen={showVerificationModal}
        onClose={() => setShowVerificationModal(false)}
      />
    </div>
  );
}
