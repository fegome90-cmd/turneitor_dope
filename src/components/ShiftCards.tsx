import { useState } from 'react';
import { Shift, formatDuration } from '../scheduler';
import { Moon, Copy, Check } from 'lucide-react';
import { COLLEAGUE_THEMES, COPY_FEEDBACK_DURATION_MS, TEAM_SIZE } from '../constants';
import { captureEvent } from '../telemetry';

interface Props {
  shifts: Shift[];
}

export function ShiftCards({ shifts }: Props) {
  const [copiedId, setCopiedId] = useState<number | null>(null);

  const handleCopy = (shift: Shift) => {
    const text = `${shift.label}: ${shift.startLabel} a ${shift.endLabel} (${formatDuration(shift.durationMinutes)} de descanso)`;
    navigator.clipboard.writeText(text);
    setCopiedId(shift.id);
    captureEvent('shift_copied', {
      colleagueId: shift.id,
      colleagueLabel: shift.label,
    });
    setTimeout(() => setCopiedId(null), COPY_FEEDBACK_DURATION_MS);
  };

  return (
    <aside
      id="shift-list-panel"
      className="bg-white rounded-lg border border-gray-200 p-5 shadow-xs flex flex-col justify-between"
      aria-labelledby="shift-list-title"
    >
      <div>
        <div className="flex items-center justify-between pb-3 border-b border-gray-100 mb-4">
          <div>
            <h3
              id="shift-list-title"
              className="text-xs font-semibold uppercase tracking-widest text-gray-700"
            >
              HORARIOS INDIVIDUALES
            </h3>
            <p className="text-xs text-gray-500 mt-0.5">
              Descanso simétrico para {TEAM_SIZE} colegas
            </p>
          </div>
          <Moon className="w-3.5 h-3.5 text-gray-400" />
        </div>

        <div id="shift-cards-container" className="flex flex-col gap-3 my-0 border-l border-gray-200 pl-3 overflow-hidden">
          {shifts.map((shift, idx) => {
            const theme = COLLEAGUE_THEMES[idx] || COLLEAGUE_THEMES[0];
            return (
              <article
                key={shift.id}
                id={`shift-card-${shift.id}`}
                className="p-3 rounded-md border border-gray-200 bg-white hover:border-gray-300 transition-colors shadow-2xs"
              >
                <div className="flex items-center justify-between gap-2 mb-2">
                  <div className="flex items-center gap-2">
                    <span
                      className={`w-2 h-2 rounded-full ${theme.dotClass}`}
                    />
                    <strong className="text-xs font-mono uppercase tracking-wider text-gray-900">
                      {shift.label}
                    </strong>
                  </div>

                  <button
                    type="button"
                    id={`btn-copy-shift-${shift.id}`}
                    onClick={() => handleCopy(shift)}
                    title="Copiar horario"
                    className="p-1 rounded text-gray-400 hover:text-gray-900 hover:bg-gray-50 transition-colors cursor-pointer"
                  >
                    {copiedId === shift.id ? (
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>

                <div className="flex items-baseline justify-between">
                  <div className="text-base font-medium font-mono text-gray-900 tracking-tight">
                    {shift.startLabel} <span className="text-gray-300 font-sans text-xs">→</span> {shift.endLabel}
                  </div>
                </div>

                <div className="flex items-center gap-2 text-xs text-gray-500 font-mono mt-2 pt-2 border-t border-gray-100">
                  <span>{formatDuration(shift.durationMinutes)} descanso</span>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      <div className="mt-4 pt-3 border-t border-gray-100 text-[10px] font-mono text-gray-400 leading-relaxed uppercase">
        ORDEN: 1 → 2 → 3 (MINIMIZA 1 EN VIGILIA)
      </div>
    </aside>
  );
}
