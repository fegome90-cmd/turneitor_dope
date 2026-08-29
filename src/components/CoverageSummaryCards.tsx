import { Moon, Sun, AlertTriangle } from 'lucide-react';
import { ScheduleResult, formatDuration } from '../scheduler';

interface Props {
  schedule: ScheduleResult;
}

export function CoverageSummaryCards({ schedule }: Props) {
  const percentage = `${Math.round(schedule.restRatio * 100)}%`;

  return (
    <div className="space-y-4">
      {/* Result Heading & Verifiable status pill */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-200 pb-4">
        <div>
          <span className="text-[10px] font-mono uppercase tracking-widest text-gray-500 font-semibold block mb-1">
            VERIFIED OUTCOME
          </span>
          <h2 className="text-xl font-semibold tracking-tight text-gray-900">
            Turnadas Optimizadas
          </h2>
        </div>

        {schedule.hasTripleRest && (
          <div className="flex items-center flex-wrap gap-2">
            <span
              id="status-triple-rest-warning"
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono font-medium text-red-700 bg-red-50 border border-red-200"
            >
              <AlertTriangle className="w-3.5 h-3.5" />
              ALERTA: TRIPLE DESCANSO
            </span>
          </div>
        )}
      </div>

      {/* Primary Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Metric 1: Total Window */}
        <article
          id="metric-total-duration"
          className="bg-white p-5 rounded-lg border border-gray-200 shadow-xs flex flex-col justify-between"
        >
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-gray-400 block">
              Tiempo Total
            </span>
            <strong className="text-2xl sm:text-3xl font-light tracking-tight text-gray-900 font-mono block my-1">
              {formatDuration(schedule.totalMinutes)}
            </strong>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-gray-500 font-mono mt-2 pt-2 border-t border-gray-100">
            <span>{schedule.startValue}</span>
            <span className="text-gray-300">→</span>
            <span>{schedule.endValue}</span>
            {schedule.isCrossMidnight && (
              <span className="text-[10px] font-mono px-1.5 py-0.5 bg-gray-100 text-gray-600 rounded">
                +1d
              </span>
            )}
          </div>
        </article>

        {/* Metric 2: Rest per Colleague */}
        <article
          id="metric-rest-duration"
          className="bg-white p-5 rounded-lg border border-gray-200 shadow-xs flex flex-col justify-between"
        >
          <div>
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-gray-400">
                Descanso / Colega
              </span>
              <Moon className="w-3.5 h-3.5 text-gray-400" />
            </div>
            <strong className="text-2xl sm:text-3xl font-light tracking-tight text-gray-900 font-mono block my-1">
              {formatDuration(schedule.restMinutes)}
            </strong>
          </div>
          <div className="text-xs text-gray-500 font-mono pt-2 border-t border-gray-100">
            <span className="font-semibold text-gray-700">{percentage}</span> de la ventana total
          </div>
        </article>

        {/* Metric 3: Time with 1 in Vigilia */}
        <article
          id="metric-one-awake-duration"
          className="bg-white p-5 rounded-lg border border-gray-200 shadow-xs flex flex-col justify-between"
        >
          <div>
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-gray-400">
                Tiempo 1 en Vigilia
              </span>
              <Sun className="w-3.5 h-3.5 text-amber-500" />
            </div>
            <strong className="text-2xl sm:text-3xl font-light tracking-tight text-gray-900 font-mono block my-1">
              {formatDuration(schedule.minOneAwakeMinutes)}
            </strong>
          </div>
          <div className="text-xs text-gray-500 font-mono pt-2 border-t border-gray-100">
            Mínimo matemático
          </div>
        </article>
      </div>
    </div>
  );
}
