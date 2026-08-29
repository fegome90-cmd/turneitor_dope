import { useState, useRef, MouseEvent } from 'react';
import { ScheduleResult, formatClock, formatDuration } from '../scheduler';
import { Users, Eye } from 'lucide-react';
import {
  COLLEAGUE_THEMES,
  TIMELINE_MIN_TICKS,
  TIMELINE_MAX_TICKS,
  MINUTES_PER_HOUR,
  TEAM_SIZE,
} from '../constants';

interface Props {
  schedule: ScheduleResult;
}

export function TimelineView({ schedule }: Props) {
  const { totalMinutes, startAbsolute, shifts, coverageSegments } = schedule;
  const [hoveredMinute, setHoveredMinute] = useState<number | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Generate clean axis ticks
  const tickCount = Math.min(
    TIMELINE_MAX_TICKS,
    Math.max(TIMELINE_MIN_TICKS, Math.floor(totalMinutes / MINUTES_PER_HOUR) + 1)
  );
  const ticks = Array.from({ length: tickCount }, (_, index) => {
    const ratio = index / (tickCount - 1);
    const minute = startAbsolute + totalMinutes * ratio;
    return {
      ratio,
      timeLabel: formatClock(minute),
      minute,
    };
  });

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = Math.max(0, Math.min(e.clientX - rect.left, rect.width));
    const ratio = x / rect.width;
    const minute = startAbsolute + totalMinutes * ratio;
    setHoveredMinute(Math.round(minute));
  };

  const handleMouseLeave = () => {
    setHoveredMinute(null);
  };

  // Compute status at hovered minute if any
  const getHoverStatus = (minute: number) => {
    const restingShifts = shifts.filter((s) => s.start <= minute && minute < s.end);
    const restingIds = restingShifts.map((s) => s.id);
    const allColleagueIds = Array.from({ length: TEAM_SIZE }, (_, i) => i + 1);
    const awakeIds = allColleagueIds.filter((id) => !restingIds.includes(id));
    return {
      time: formatClock(minute),
      restingShifts,
      restingIds,
      awakeIds,
    };
  };

  const hoverStatus = hoveredMinute !== null ? getHoverStatus(hoveredMinute) : null;

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6 sm:p-7 shadow-xs">
      {/* Subheading */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-6">
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-widest text-gray-700">
            DOMINANT TIMELINE // DESCANSO
          </h3>
          <p className="text-xs text-gray-500 mt-1">
            Distribución simétrica de descansos por colega
          </p>
        </div>

        {/* Legend */}
        <div className="flex items-center gap-4 text-[10px] font-mono text-gray-500 font-medium">
          {COLLEAGUE_THEMES.map((theme) => (
            <span key={theme.id} className="flex items-center gap-1.5">
              <span className={`w-2.5 h-2.5 rounded-xs ${theme.legendIndicatorClass}`} />
              {theme.label}
            </span>
          ))}
        </div>
      </div>

      {/* Main Interactive Timeline Container */}
      <div className="relative select-none">
        <div className="flex gap-3 relative">
          {/* Colleague Labels Column */}
          <div className="w-24 sm:w-28 shrink-0 flex flex-col justify-start space-y-3">
            {shifts.map((shift, idx) => {
              const theme = COLLEAGUE_THEMES[idx] || COLLEAGUE_THEMES[0];
              return (
                <div
                  key={shift.id}
                  className="h-9 flex items-center gap-2 text-xs font-mono uppercase text-gray-700 font-medium truncate"
                >
                  <span className={`w-2.5 h-2.5 rounded-full ${theme.dotClass} shrink-0`} />
                  <span>Colega {shift.id}</span>
                </div>
              );
            })}
          </div>

          {/* Tracks + Axis + Scrubber Area */}
          <div
            id="timeline-interactive-tracks"
            ref={containerRef}
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
            className="flex-1 min-w-0 relative"
          >
            {/* Tracks Stack */}
            <div className="space-y-3">
              {shifts.map((shift, index) => {
                const leftPct = ((shift.start - startAbsolute) / totalMinutes) * 100;
                const widthPct = (shift.durationMinutes / totalMinutes) * 100;
                const theme = COLLEAGUE_THEMES[index] || COLLEAGUE_THEMES[0];

                return (
                  <div
                    key={shift.id}
                    id={`timeline-row-colleague-${shift.id}`}
                    className="relative h-9 bg-slate-50/80 rounded-md overflow-hidden border border-slate-200/70"
                  >
                    {/* Subtle Grid Divider Marks */}
                    <div className="absolute inset-0 grid grid-cols-6 pointer-events-none">
                      <div className="border-r border-slate-200/50" />
                      <div className="border-r border-slate-200/50" />
                      <div className="border-r border-slate-200/50" />
                      <div className="border-r border-slate-200/50" />
                      <div className="border-r border-slate-200/50" />
                    </div>

                    {/* Shift Resting Bar */}
                    <div
                      id={`shift-bar-${shift.id}`}
                      className={`absolute top-1 bottom-1 rounded-sm transition-all duration-150 flex items-center justify-between px-2 sm:px-3 text-[10px] font-mono font-medium shadow-xs overflow-hidden ${theme.timelineBarClass}`}
                      style={{
                        left: `${leftPct}%`,
                        width: `${widthPct}%`,
                      }}
                    >
                      <span className="truncate">{shift.startLabel}</span>
                      <span className="truncate opacity-80">{shift.endLabel}</span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Time Axis */}
            <div className="relative h-6 border-t border-gray-100 mt-4 pt-1">
              {ticks.map((tick, i) => (
                <div
                  key={i}
                  className="absolute top-0 -translate-x-1/2 flex flex-col items-center pointer-events-none"
                  style={{ left: `${tick.ratio * 100}%` }}
                >
                  <span className="text-[10px] font-mono text-gray-400">
                    {tick.timeLabel}
                  </span>
                </div>
              ))}
            </div>

            {/* Interactive Scrub Hover Line */}
            {hoveredMinute !== null && (
              <div
                id="timeline-scrubber-line"
                className="absolute top-0 bottom-6 w-[1.5px] bg-zinc-900 pointer-events-none z-10"
                style={{
                  left: `${Math.max(0, Math.min(100, ((hoveredMinute - startAbsolute) / totalMinutes) * 100))}%`,
                }}
              >
                <div className="absolute -top-6 -translate-x-1/2 px-1.5 py-0.5 bg-zinc-900 text-white text-[10px] font-mono rounded shadow whitespace-nowrap">
                  {formatClock(hoveredMinute)}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Hover Inspector Tooltip Bar */}
        {hoverStatus && (
          <div className="mt-4 p-2.5 bg-gray-50 border border-gray-200 rounded text-xs flex flex-wrap items-center justify-between gap-2 text-gray-800">
            <div className="flex items-center gap-2 font-mono text-[11px] font-semibold text-gray-900">
              <Eye className="w-3.5 h-3.5 text-gray-500" />
              <span>Minuto {hoverStatus.time}:</span>
            </div>
            <div className="flex items-center gap-4 text-xs">
              <span className="text-emerald-700 font-mono font-medium">
                Vigilia ({hoverStatus.awakeIds.length}):{' '}
                {hoverStatus.awakeIds.map((id) => `C${id}`).join(', ')}
              </span>
              <span className="text-gray-500 font-mono">
                Descanso ({hoverStatus.restingIds.length}):{' '}
                {hoverStatus.restingIds.length > 0
                  ? hoverStatus.restingIds.map((id) => `C${id}`).join(', ')
                  : 'Ninguno'}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Coverage Track (Cobertura de vigilia) */}
      <div className="mt-8 pt-6 border-t border-gray-100">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <Users className="w-3.5 h-3.5 text-gray-500" />
            <h4 className="text-xs font-semibold uppercase tracking-widest text-gray-700">
              COBERTURA DE VIGILIA ACTIVA
            </h4>
          </div>
          <span className="text-[10px] font-mono text-gray-500 font-medium">
            COLEGAS DESPIERTOS SIMULTÁNEAMENTE
          </span>
        </div>

        <div className="flex gap-3 items-center">
          {/* Label to match timeline indentation */}
          <div className="w-24 sm:w-28 shrink-0 flex items-center gap-2 text-xs font-mono uppercase text-gray-700 font-medium truncate">
            <span className="w-2.5 h-2.5 rounded-full bg-slate-400 shrink-0" />
            <span>Vigilia</span>
          </div>

          <div
            id="coverage-track"
            className="flex-1 min-w-0 flex min-h-[46px] rounded-sm overflow-hidden border border-gray-200 shadow-xs"
          >
            {coverageSegments.map((segment, idx) => {
              const widthPct = (segment.durationMinutes / totalMinutes) * 100;
              const isTwo = segment.awake === 2;
              const isOne = segment.awake === 1;

              let styleClass = 'bg-gray-50 text-gray-600';
              if (isTwo) {
                styleClass = 'bg-emerald-50 text-emerald-800 border-r border-emerald-100 last:border-r-0';
              } else if (isOne) {
                styleClass = 'bg-amber-50 text-amber-900 border-r border-amber-100 last:border-r-0';
              }

              return (
                <div
                  key={idx}
                  id={`coverage-segment-${idx}`}
                  className={`flex flex-col items-center justify-center p-1 text-center transition-all overflow-hidden ${styleClass}`}
                  style={{ width: `${widthPct}%`, flexShrink: 0 }}
                  title={`${formatClock(segment.start)}–${formatClock(segment.end)} (${formatDuration(segment.durationMinutes)}): ${segment.awake} en vigilia (${segment.awakeColegas.map((id) => `C${id}`).join('+')})`}
                >
                  <span className="text-xs font-mono font-medium whitespace-nowrap truncate px-1">
                    {segment.awake} vigilia
                  </span>
                  <span className="text-[10px] font-mono opacity-70 whitespace-nowrap truncate mt-0.5 px-1">
                    {formatDuration(segment.durationMinutes)}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Segments breakdown explanation */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-3 text-xs font-mono pl-0 sm:pl-[calc(6rem+0.75rem)] md:pl-[calc(7rem+0.75rem)]">
          <div className="flex items-center gap-2 p-2 rounded bg-gray-50 text-gray-600 border border-gray-100">
            <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
            <span>
              <strong>2 en vigilia:</strong> {formatDuration(schedule.twoAwakeMinutes)}
            </span>
          </div>
          <div className="flex items-center gap-2 p-2 rounded bg-gray-50 text-gray-600 border border-gray-100">
            <span className="w-2 h-2 rounded-full bg-amber-500 shrink-0" />
            <span>
              <strong>1 en vigilia:</strong> {formatDuration(schedule.minOneAwakeMinutes)} (mínimo)
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
