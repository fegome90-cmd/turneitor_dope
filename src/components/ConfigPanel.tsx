import { useState, FormEvent, KeyboardEvent, useEffect } from 'react';
import { Clock, RefreshCw, CornerDownLeft } from 'lucide-react';
import { formatClock, parseClock } from '../scheduler';
import { PRESET_SHIFT_WINDOWS, QUICK_ADJUSTMENTS, TEAM_SIZE } from '../constants';

interface Props {
  startTime: string;
  endTime: string;
  onTimeChange: (start: string, end: string) => void;
  errorMessage: string | null;
}

export function ConfigPanel({
  startTime,
  endTime,
  onTimeChange,
  errorMessage,
}: Props) {
  const [localStart, setLocalStart] = useState(startTime);
  const [localEnd, setLocalEnd] = useState(endTime);

  useEffect(() => {
    setLocalStart(startTime);
  }, [startTime]);

  useEffect(() => {
    setLocalEnd(endTime);
  }, [endTime]);

  const handleSubmit = (e?: FormEvent) => {
    if (e) e.preventDefault();
    onTimeChange(localStart, localEnd);
  };

  const adjustTimeString = (currentTime: string, deltaMinutes: number): string => {
    try {
      const currentMin = parseClock(currentTime);
      return formatClock(currentMin + deltaMinutes);
    } catch {
      return currentTime;
    }
  };

  const handleTimeInputKeyDown = (
    e: KeyboardEvent<HTMLInputElement>,
    field: 'start' | 'end'
  ) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      e.stopPropagation();
      onTimeChange(localStart, localEnd);
      return;
    }

    let delta = 0;
    if (e.key === 'ArrowUp' || e.key === 'ArrowRight') {
      delta = e.shiftKey ? 30 : 15;
    } else if (e.key === 'ArrowDown' || e.key === 'ArrowLeft') {
      delta = e.shiftKey ? -30 : -15;
    }

    if (delta !== 0) {
      e.preventDefault();
      e.stopPropagation();
      if (field === 'start') {
        const updated = adjustTimeString(localStart, delta);
        setLocalStart(updated);
        onTimeChange(updated, localEnd);
      } else {
        const updated = adjustTimeString(localEnd, delta);
        setLocalEnd(updated);
        onTimeChange(localStart, updated);
      }
    }
  };

  // Global keyboard navigation: ←/→ for start time, ↑/↓ for end time, Enter to recalculate
  useEffect(() => {
    const handleGlobalKeyDown = (e: globalThis.KeyboardEvent) => {
      const target = (e.target || document.activeElement) as HTMLElement | null;
      const isStartInput = target?.id === 'start-time';
      const isEndInput = target?.id === 'end-time';
      const isOtherInput =
        (target?.tagName === 'INPUT' ||
          target?.tagName === 'TEXTAREA' ||
          target?.isContentEditable) &&
        !isStartInput &&
        !isEndInput;

      if (isOtherInput || isStartInput || isEndInput) return;

      if (e.key === 'Enter') {
        e.preventDefault();
        onTimeChange(localStart, localEnd);
        return;
      }

      // ← / → modifies Inicio (Start time)
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        e.preventDefault();
        const delta = (e.key === 'ArrowRight' ? 1 : -1) * (e.shiftKey ? 30 : 15);
        const updated = adjustTimeString(localStart, delta);
        setLocalStart(updated);
        onTimeChange(updated, localEnd);
        return;
      }

      // ↑ / ↓ modifies Término (End time)
      if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
        e.preventDefault();
        const delta = (e.key === 'ArrowUp' ? 1 : -1) * (e.shiftKey ? 30 : 15);
        const updated = adjustTimeString(localEnd, delta);
        setLocalEnd(updated);
        onTimeChange(localStart, updated);
      }
    };

    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => {
      window.removeEventListener('keydown', handleGlobalKeyDown);
    };
  }, [localStart, localEnd, onTimeChange]);

  const handleAdjustEnd = (deltaMinutes: number) => {
    try {
      const currentEndMin = parseClock(localEnd);
      const newEndMin = currentEndMin + deltaMinutes;
      const formatted = formatClock(newEndMin);
      setLocalEnd(formatted);
      onTimeChange(localStart, formatted);
    } catch {
      // ignore
    }
  };

  const handlePreset = (start: string, end: string) => {
    setLocalStart(start);
    setLocalEnd(end);
    onTimeChange(start, end);
  };

  const handleStartChange = (val: string) => {
    setLocalStart(val);
    onTimeChange(val, localEnd);
  };

  const handleEndChange = (val: string) => {
    setLocalEnd(val);
    onTimeChange(localStart, val);
  };

  return (
    <section
      id="config-panel"
      className="bg-white rounded-lg border border-gray-200 p-6 shadow-xs"
      aria-labelledby="config-title"
    >
      {/* Heading */}
      <div className="mb-6">
        <h2 id="config-title" className="text-xs font-semibold uppercase tracking-widest text-gray-700">
          CONFIGURACIÓN // VENTANA
        </h2>
        <p className="text-xs text-gray-500 mt-1">
          Definición del turno nocturno
        </p>
      </div>

      <form id="schedule-form" onSubmit={handleSubmit} noValidate className="space-y-4">
        {/* Start Time Field */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label
              htmlFor="start-time"
              className="block text-[11px] font-mono uppercase tracking-wider text-gray-500"
            >
              Inicio de Ventana
            </label>
            <span className="text-[10px] font-mono text-gray-400">
              ←→ ±15m
            </span>
          </div>
          <div className="relative">
            <Clock className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
            <input
              id="start-time"
              name="start"
              type="time"
              value={localStart}
              onChange={(e) => handleStartChange(e.target.value)}
              onKeyDown={(e) => handleTimeInputKeyDown(e, 'start')}
              required
              className="w-full pl-9 pr-3 py-2 bg-white border border-gray-200 rounded-md text-gray-900 font-mono text-sm focus:outline-none focus:border-gray-900 focus:ring-1 focus:ring-gray-900 transition"
            />
          </div>
        </div>

        {/* End Time Field */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label
              htmlFor="end-time"
              className="block text-[11px] font-mono uppercase tracking-wider text-gray-500"
            >
              Término de Ventana
            </label>
            <span className="text-[10px] font-mono text-gray-400">
              ↑↓ ±15m
            </span>
          </div>
          <div className="relative">
            <Clock className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
            <input
              id="end-time"
              name="end"
              type="time"
              value={localEnd}
              onChange={(e) => handleEndChange(e.target.value)}
              onKeyDown={(e) => handleTimeInputKeyDown(e, 'end')}
              required
              className="w-full pl-9 pr-3 py-2 bg-white border border-gray-200 rounded-md text-gray-900 font-mono text-sm focus:outline-none focus:border-gray-900 focus:ring-1 focus:ring-gray-900 transition"
            />
          </div>
        </div>

        {/* Keyboard Shortcuts Helper Pill */}
        <div id="keyboard-shortcuts-pill" className="px-2.5 py-1.5 bg-slate-50 border border-slate-100 rounded text-[10px] font-mono text-gray-500 flex flex-wrap items-center justify-between gap-1">
          <span className="flex items-center gap-1">
            <kbd className="px-1 py-0.5 bg-white border border-gray-200 rounded font-semibold text-gray-700">←→</kbd>
            <span>inicio</span>
            <kbd className="px-1 py-0.5 bg-white border border-gray-200 rounded font-semibold text-gray-700 ml-1">↑↓</kbd>
            <span>término</span>
          </span>
          <span className="flex items-center gap-1">
            <kbd className="px-1 py-0.5 bg-white border border-gray-200 rounded font-semibold text-gray-700">Enter</kbd>
            <span>recalcular</span>
          </span>
        </div>

        {/* Number of Colleagues (Fixed) */}
        <div>
          <label className="block text-[11px] font-mono uppercase tracking-wider text-gray-500 mb-1.5">
            Colegas
          </label>
          <div className="flex items-center justify-between px-3 py-2 bg-gray-50 border border-gray-200 rounded-md">
            <span className="font-mono text-sm font-medium text-gray-900">{TEAM_SIZE} colegas</span>
            <span className="text-[10px] font-mono text-gray-400 uppercase">
              fijo v1
            </span>
          </div>
        </div>

        {/* Rule Callout */}
        <div
          className="p-3 bg-gray-50 border-l-2 border-gray-900 rounded-r text-xs text-gray-600 space-y-1"
          role="note"
        >
          <div className="font-mono text-[10px] uppercase tracking-wider text-gray-900 font-bold">
            REGLA MATEMÁTICA
          </div>
          <p className="leading-relaxed text-[11px] text-gray-500">
            Descanso del 50% por colega (⌊T/2⌋). Minimiza el tiempo continuo con un solo médico despierto.
          </p>
        </div>

        {/* Action Button */}
        <button
          type="submit"
          id="btn-calculate"
          className="w-full py-2.5 px-4 bg-zinc-900 hover:bg-zinc-800 text-white text-xs uppercase tracking-wider font-mono font-medium rounded-md flex items-center justify-center gap-2 cursor-pointer shadow-xs transition"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          Calcular Horarios
        </button>

        {/* Quick Adjustments */}
        <div className="pt-3 border-t border-gray-100">
          <span className="block text-[10px] font-mono uppercase tracking-wider text-gray-400 mb-2">
            AJUSTES RÁPIDOS (+/- MIN)
          </span>
          <div className="grid grid-cols-4 gap-1.5">
            {QUICK_ADJUSTMENTS.map((btn) => (
              <button
                key={btn.label}
                type="button"
                id={`btn-adjust-${btn.label.replace('+', 'plus-').replace('−', 'minus-')}`}
                onClick={() => handleAdjustEnd(btn.delta)}
                className="py-1.5 px-2 text-xs font-mono text-gray-700 bg-gray-50 hover:bg-gray-100 border border-gray-200 rounded transition active:scale-95 cursor-pointer"
              >
                {btn.label}
              </button>
            ))}
          </div>
        </div>

        {/* Preset Windows */}
        <div className="pt-2">
          <span className="block text-[10px] font-mono uppercase tracking-wider text-gray-400 mb-2">
            CASOS DE REFERENCIA
          </span>
          <div className="grid grid-cols-2 gap-1.5">
            {PRESET_SHIFT_WINDOWS.map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => handlePreset(preset.start, preset.end)}
                className={`p-2 text-left text-xs rounded border transition cursor-pointer ${
                  localStart === preset.start && localEnd === preset.end
                    ? 'bg-zinc-900 text-white border-zinc-900 font-mono'
                    : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'
                }`}
              >
                <div className={`font-mono text-xs ${localStart === preset.start && localEnd === preset.end ? 'text-white' : 'text-gray-900'}`}>
                  {preset.label}
                </div>
                <div className={`text-[10px] font-mono ${localStart === preset.start && localEnd === preset.end ? 'text-gray-300' : 'text-gray-400'}`}>
                  {preset.tag}
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Form Error Notice */}
        {errorMessage && (
          <div
            id="form-error"
            className="p-3 bg-red-50 border-l-2 border-red-500 text-red-700 text-xs font-mono rounded-r"
            role="alert"
          >
            {errorMessage}
          </div>
        )}
      </form>
    </section>
  );
}
