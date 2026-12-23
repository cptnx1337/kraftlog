import { useMemo, useState } from 'react'
import { ChevronDown, TrendingUp } from 'lucide-react'
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import type { Exercise, MetricType, WorkoutSession } from '../../types/workout'
import {
  buildExerciseChartData,
  computeExerciseKPIs,
  formatDateFull,
  formatMetricValue,
  formatNumberDE,
  formatSetsCompact,
  getMetricLabel,
  getSessionExerciseSets,
  type ChartDataPoint,
} from '../../utils/stats'
import { ExerciseSchematic } from '../schematics/ExerciseSchematic'
import { ExercisePickerSheet } from '../training/ExercisePickerSheet'

interface StatsTabProps {
  exercises: Exercise[]
  sessions: WorkoutSession[]
}

const METRICS: Array<{ id: MetricType; shortLabel: string }> = [
  { id: 'maxWeight', shortLabel: 'Max. Gewicht' },
  { id: 'estimated1RM', shortLabel: '1RM (Epley)' },
  { id: 'volume', shortLabel: 'Volumen' },
]

interface CustomTooltipProps {
  active?: boolean
  payload?: Array<{ payload: ChartDataPoint }>
  metric: MetricType
}

function ChartTooltip({ active, payload, metric }: CustomTooltipProps) {
  if (!active || !payload || payload.length === 0) return null
  const point = payload[0].payload

  return (
    <div className="rounded-xl border border-white/[0.12] bg-[#0F131A]/95 px-3 py-2.5 shadow-xl backdrop-blur-md">
      <div className="text-[11px] font-medium text-[#98A3B6]">{point.fullDate}</div>
      <div className="mt-1 flex items-baseline gap-2">
        <span className="text-xs text-[#657187]">{getMetricLabel(metric)}</span>
        <span className="text-sm font-semibold text-[#2DD4BF] tabular-nums">
          {formatMetricValue(point.value, metric)}
        </span>
      </div>
      <div className="mt-1 border-t border-white/[0.06] pt-1 text-xs font-medium text-[#F3F5F8] tabular-nums">
        {point.setsLabel}
      </div>
    </div>
  )
}

export function StatsTab({ exercises, sessions }: StatsTabProps) {
  const [metric, setMetric] = useState<MetricType>('estimated1RM')
  const [pickerOpen, setPickerOpen] = useState(false)

  // Count sessions per exercise to sort most-trained exercises first
  const exerciseSessionCounts = useMemo(() => {
    const counts = new Map<string, number>()
    for (const session of sessions) {
      const seenInSession = new Set<string>()
      for (const ex of session.exercises) {
        if (seenInSession.has(ex.exerciseId)) continue
        if (getSessionExerciseSets(session, ex.exerciseId).length > 0) {
          seenInSession.add(ex.exerciseId)
          counts.set(ex.exerciseId, (counts.get(ex.exerciseId) ?? 0) + 1)
        }
      }
    }
    return counts
  }, [sessions])

  const sortedExercises = useMemo(() => {
    return [...exercises].sort((a, b) => {
      const diff = (exerciseSessionCounts.get(b.id) ?? 0) - (exerciseSessionCounts.get(a.id) ?? 0)
      if (diff !== 0) return diff
      return a.name.localeCompare(b.name, 'de')
    })
  }, [exercises, exerciseSessionCounts])

  const [selectedExerciseId, setSelectedExerciseId] = useState<string>(
    () => sortedExercises[0]?.id ?? ''
  )

  const activeExerciseId = useMemo(() => {
    if (sortedExercises.length === 0) return ''
    return sortedExercises.some((e) => e.id === selectedExerciseId)
      ? selectedExerciseId
      : sortedExercises[0].id
  }, [sortedExercises, selectedExerciseId])

  const selectedExercise = useMemo(
    () => exercises.find((e) => e.id === activeExerciseId) ?? null,
    [exercises, activeExerciseId]
  )

  const chartData = useMemo(() => {
    if (!activeExerciseId) return []
    return buildExerciseChartData(sessions, activeExerciseId, metric)
  }, [sessions, activeExerciseId, metric])

  const kpis = useMemo(() => computeExerciseKPIs(chartData), [chartData])

  const yDomain = useMemo<[number, number]>(() => {
    if (chartData.length === 0) return [0, 100]
    const values = chartData.map((d) => d.value)
    const min = Math.min(...values)
    const max = Math.max(...values)
    if (min === max) {
      const pad = Math.max(min * 0.15, 5)
      return [Math.max(0, Math.floor(min - pad)), Math.ceil(max + pad)]
    }
    const range = max - min
    const pad = Math.max(range * 0.22, metric === 'volume' ? 50 : 2.5)
    return [Math.max(0, Math.floor(min - pad)), Math.ceil(max + pad)]
  }, [chartData, metric])

  const historyReversed = useMemo(() => [...chartData].reverse(), [chartData])

  const trainedQuickChips = useMemo(
    () => sortedExercises.filter((ex) => (exerciseSessionCounts.get(ex.id) ?? 0) > 0).slice(0, 8),
    [sortedExercises, exerciseSessionCounts]
  )

  return (
    <div className="px-3 pt-safe pb-28">
      <header className="py-3">
        <h1 className="text-2xl font-bold tracking-tight text-[#F3F5F8]">Statistik</h1>
        <p className="mt-0.5 text-xs text-[#98A3B6]">
          Kraftentwicklung &amp; Verlauf pro Übung
        </p>
      </header>

      {/* Exercise Selector Card */}
      {selectedExercise ? (
        <button
          type="button"
          onClick={() => setPickerOpen(true)}
          className="pressable flex min-h-[64px] w-full items-center gap-3 rounded-2xl border border-white/[0.08] bg-[#151921] p-3 text-left hover:border-white/[0.16]"
        >
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-white/[0.06] bg-[#10141B]">
            <ExerciseSchematic type={selectedExercise.schematic} size={40} />
          </div>
          <div className="min-w-0 flex-1">
            <div className="truncate text-[15px] font-semibold text-[#F3F5F8]">
              {selectedExercise.name}
            </div>
            <div className="mt-0.5 truncate text-xs text-[#98A3B6] tabular-nums">
              {exerciseSessionCounts.get(selectedExercise.id) ?? 0}{' '}
              {(exerciseSessionCounts.get(selectedExercise.id) ?? 0) === 1
                ? 'Einheit'
                : 'Einheiten'}
              {selectedExercise.note ? ` · ${selectedExercise.note}` : ''}
            </div>
          </div>
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/[0.04] text-[#98A3B6]">
            <ChevronDown className="h-4.5 w-4.5" />
          </div>
        </button>
      ) : (
        <div className="rounded-2xl border border-dashed border-white/[0.1] bg-[#151921] p-5 text-center text-sm text-[#98A3B6]">
          Lege zuerst eine Übung an, um Fortschritte zu verfolgen.
        </div>
      )}

      {/* Fast Horizontal Switch Chips */}
      {trainedQuickChips.length > 1 && (
        <div className="no-scrollbar mt-2.5 flex gap-1.5 overflow-x-auto pb-1">
          {trainedQuickChips.map((ex) => {
            const active = ex.id === activeExerciseId
            return (
              <button
                key={ex.id}
                type="button"
                onClick={() => setSelectedExerciseId(ex.id)}
                className={`pressable shrink-0 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
                  active
                    ? 'border-[#2DD4BF]/50 bg-[#2DD4BF]/14 text-[#2DD4BF]'
                    : 'border-white/[0.06] bg-[#151921] text-[#98A3B6] hover:text-[#F3F5F8]'
                }`}
              >
                {ex.name}
              </button>
            )
          })}
        </div>
      )}

      {/* Metric Segmented Control */}
      <div
        role="tablist"
        aria-label="Statistik-Metrik"
        className="mt-3 grid grid-cols-3 gap-1 rounded-xl border border-white/[0.07] bg-[#10141B] p-1"
      >
        {METRICS.map((item) => {
          const active = metric === item.id
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setMetric(item.id)}
              className={`pressable flex h-10 items-center justify-center rounded-lg text-xs font-semibold transition-colors ${
                active
                  ? 'bg-[#1B222E] text-[#2DD4BF] shadow-xs'
                  : 'text-[#657187] hover:text-[#98A3B6]'
              }`}
            >
              {item.shortLabel}
            </button>
          )
        })}
      </div>

      {/* Main Chart Card */}
      <section className="mt-3 rounded-2xl border border-white/[0.07] bg-[#151921] p-3.5">
        <div className="mb-3 flex items-baseline justify-between">
          <div>
            <h2 className="text-xs font-semibold uppercase tracking-wider text-[#657187]">
              {getMetricLabel(metric)}
            </h2>
            {kpis && (
              <div className="mt-0.5 text-xl font-bold tracking-tight text-[#F3F5F8] tabular-nums">
                {formatMetricValue(kpis.latestValue, metric)}
              </div>
            )}
          </div>
          {kpis && kpis.deltaPercent !== null && (
            <div
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold tabular-nums ${
                kpis.deltaValue > 0
                  ? 'bg-[#34D399]/12 text-[#34D399]'
                  : kpis.deltaValue < 0
                    ? 'bg-red-400/12 text-red-400'
                    : 'bg-white/[0.06] text-[#98A3B6]'
              }`}
            >
              <TrendingUp className="h-3.5 w-3.5" />
              {kpis.deltaValue > 0 ? '+' : ''}
              {formatNumberDE(kpis.deltaPercent, 1)} %
            </div>
          )}
        </div>

        {chartData.length === 0 ? (
          <div className="flex h-52 flex-col items-center justify-center rounded-xl border border-dashed border-white/[0.08] bg-[#10141B] px-4 text-center">
            <p className="text-sm font-medium text-[#98A3B6]">Noch keine Trainingsdaten</p>
            <p className="mt-1 text-xs text-[#657187]">
              Schließe eine Einheit mit dieser Übung ab, um den Verlauf hier zu sehen.
            </p>
          </div>
        ) : (
          <div className="h-56 w-full select-none">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={chartData}
                margin={{ top: 10, right: 10, left: -16, bottom: 2 }}
              >
                <defs>
                  <linearGradient id="kraftChartGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#2DD4BF" stopOpacity={0.28} />
                    <stop offset="100%" stopColor="#2DD4BF" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  stroke="rgba(255,255,255,0.05)"
                  strokeDasharray="3 4"
                  vertical={false}
                />
                <XAxis
                  dataKey="dateLabel"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#657187', fontSize: 11 }}
                  dy={8}
                  minTickGap={18}
                />
                <YAxis
                  domain={yDomain}
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#657187', fontSize: 11 }}
                  width={52}
                  tickFormatter={(val: number) =>
                    metric === 'volume' && val >= 1000
                      ? `${formatNumberDE(val / 1000, 1)}k`
                      : formatNumberDE(val, 0)
                  }
                />
                <Tooltip
                  content={<ChartTooltip metric={metric} />}
                  cursor={{
                    stroke: 'rgba(45, 212, 191, 0.35)',
                    strokeWidth: 1,
                    strokeDasharray: '3 3',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="value"
                  stroke="#2DD4BF"
                  strokeWidth={2.5}
                  fill="url(#kraftChartGradient)"
                  dot={{
                    r: 4,
                    fill: '#0B0D10',
                    stroke: '#2DD4BF',
                    strokeWidth: 2.2,
                  }}
                  activeDot={{
                    r: 6,
                    fill: '#2DD4BF',
                    stroke: '#0B0D10',
                    strokeWidth: 2.5,
                  }}
                  isAnimationActive={true}
                  animationDuration={320}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
      </section>

      {/* KPI Cards */}
      {kpis && (
        <section className="mt-3 grid grid-cols-3 gap-2">
          <div className="rounded-xl border border-white/[0.07] bg-[#151921] p-3">
            <div className="text-[11px] font-medium text-[#657187]">Bestleistung</div>
            <div className="mt-1 text-[15px] font-semibold text-[#F3F5F8] tabular-nums">
              {formatMetricValue(kpis.bestValue, metric)}
            </div>
            <div className="mt-0.5 text-[11px] text-[#657187] tabular-nums">{kpis.bestDate}</div>
          </div>

          <div className="rounded-xl border border-white/[0.07] bg-[#151921] p-3">
            <div className="text-[11px] font-medium text-[#657187]">Letzter Wert</div>
            <div className="mt-1 text-[15px] font-semibold text-[#F3F5F8] tabular-nums">
              {formatMetricValue(kpis.latestValue, metric)}
            </div>
            <div className="mt-0.5 text-[11px] text-[#657187] tabular-nums">
              {kpis.latestDate}
            </div>
          </div>

          <div className="rounded-xl border border-white/[0.07] bg-[#151921] p-3">
            <div className="text-[11px] font-medium text-[#657187]">Entwicklung</div>
            <div
              className={`mt-1 text-[15px] font-semibold tabular-nums ${
                kpis.deltaValue > 0
                  ? 'text-[#34D399]'
                  : kpis.deltaValue < 0
                    ? 'text-red-400'
                    : 'text-[#F3F5F8]'
              }`}
            >
              {kpis.sessionCount > 1
                ? `${kpis.deltaValue > 0 ? '+' : ''}${formatMetricValue(kpis.deltaValue, metric)}`
                : '–'}
            </div>
            <div className="mt-0.5 text-[11px] text-[#657187] tabular-nums">
              {kpis.sessionCount > 1 ? `seit Start` : '1 Einheit'}
            </div>
          </div>
        </section>
      )}

      {/* Chronological Session History for Selected Exercise */}
      {historyReversed.length > 0 && (
        <section className="mt-5">
          <h2 className="mb-2 px-0.5 text-xs font-semibold uppercase tracking-wider text-[#657187]">
            Verlauf ({historyReversed.length})
          </h2>
          <div className="space-y-2">
            {historyReversed.map((point) => (
              <div
                key={point.sessionId}
                className="flex items-center justify-between gap-3 rounded-xl border border-white/[0.06] bg-[#151921] px-3.5 py-3"
              >
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-medium text-[#98A3B6]">
                    {formatDateFull(point.dateIso)}
                  </div>
                  <div className="mt-0.5 truncate text-sm font-semibold text-[#F3F5F8] tabular-nums">
                    {formatSetsCompact(point.sets)}
                  </div>
                </div>
                <div className="shrink-0 text-right tabular-nums">
                  <div className="text-sm font-semibold text-[#2DD4BF]">
                    {formatMetricValue(point.value, metric)}
                  </div>
                  <div className="text-[11px] text-[#657187]">
                    {metric === 'estimated1RM'
                      ? `Vol. ${formatNumberDE(point.volume, 0)} kg`
                      : `1RM ${formatNumberDE(point.estimated1RM, 1)} kg`}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      <ExercisePickerSheet
        isOpen={pickerOpen}
        exercises={sortedExercises}
        title="Übung für Statistik wählen"
        onSelect={(id) => {
          setSelectedExerciseId(id)
          setPickerOpen(false)
        }}
        onClose={() => setPickerOpen(false)}
      />
    </div>
  )
}
