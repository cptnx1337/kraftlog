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
import type { ThemeMode } from '../../utils/theme'
import { ExerciseSchematic } from '../schematics/ExerciseSchematic'
import { ExercisePickerSheet } from '../training/ExercisePickerSheet'

interface StatsTabProps {
  exercises: Exercise[]
  sessions: WorkoutSession[]
  theme: ThemeMode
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
  theme: ThemeMode
}

function ChartTooltip({ active, payload, metric, theme }: CustomTooltipProps) {
  if (!active || !payload || payload.length === 0) return null
  const point = payload[0].payload
  const isBrutal = theme === 'brutal'

  return (
    <div
      style={
        isBrutal
          ? {
              backgroundColor: '#FFFFFF',
              border: '2.5px solid #000000',
              borderRadius: '2px',
              boxShadow: '3px 3px 0px #000000',
              color: '#000000',
            }
          : {
              backgroundColor: 'rgba(15, 19, 26, 0.95)',
              border: '1px solid rgba(255, 255, 255, 0.12)',
              borderRadius: '12px',
              boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.5)',
              color: '#F3F5F8',
            }
      }
      className="px-3 py-2.5 backdrop-blur-md"
    >
      <div
        style={{ color: isBrutal ? '#000000' : '#98A3B6' }}
        className={`text-[11px] ${isBrutal ? 'font-extrabold uppercase' : 'font-medium'}`}
      >
        {point.fullDate}
      </div>
      <div className="mt-1 flex items-baseline gap-2">
        <span
          style={{ color: isBrutal ? '#1A1A1A' : '#657187' }}
          className={`text-xs ${isBrutal ? 'font-bold' : ''}`}
        >
          {getMetricLabel(metric)}
        </span>
        <span
          style={{ color: isBrutal ? '#000000' : '#2DD4BF' }}
          className={`text-sm tabular-nums ${isBrutal ? 'font-black' : 'font-semibold'}`}
        >
          {formatMetricValue(point.value, metric)}
        </span>
      </div>
      <div
        style={{
          borderTop: isBrutal ? '2px solid #000000' : '1px solid rgba(255,255,255,0.06)',
          color: isBrutal ? '#000000' : '#F3F5F8',
        }}
        className={`mt-1.5 pt-1 text-xs tabular-nums ${isBrutal ? 'font-extrabold' : 'font-medium'}`}
      >
        {point.setsLabel}
      </div>
    </div>
  )
}

export function StatsTab({ exercises, sessions, theme }: StatsTabProps) {
  const [metric, setMetric] = useState<MetricType>('estimated1RM')
  const [pickerOpen, setPickerOpen] = useState(false)
  const isBrutal = theme === 'brutal'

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
        <h1 className="t-h1 text-2xl tracking-tight">Statistik</h1>
        <p style={{ color: 'var(--text-secondary)' }} className="mt-0.5 text-xs">
          Kraftentwicklung &amp; Verlauf pro Übung
        </p>
      </header>

      {/* Exercise Selector Card */}
      {selectedExercise ? (
        <button
          type="button"
          onClick={() => setPickerOpen(true)}
          className="pressable t-card flex min-h-[64px] w-full items-center gap-3 p-3 text-left"
        >
          <div className="t-icon-box flex h-12 w-12 shrink-0 items-center justify-center">
            <ExerciseSchematic type={selectedExercise.schematic} size={40} />
          </div>
          <div className="min-w-0 flex-1">
            <div className="t-title line-clamp-2 break-words text-[15px] leading-snug">
              {selectedExercise.name}
            </div>
            <div
              style={{ color: 'var(--text-secondary)' }}
              className="t-num mt-0.5 truncate text-xs"
            >
              {exerciseSessionCounts.get(selectedExercise.id) ?? 0}{' '}
              {(exerciseSessionCounts.get(selectedExercise.id) ?? 0) === 1
                ? 'Einheit'
                : 'Einheiten'}
              {selectedExercise.note ? ` · ${selectedExercise.note}` : ''}
            </div>
          </div>
          <div
            style={{
              backgroundColor: 'var(--bg-strip)',
              color: 'var(--text-secondary)',
              borderRadius: 'var(--radius-sm)',
              border: isBrutal ? '2px solid #000000' : 'none',
            }}
            className="flex h-9 w-9 shrink-0 items-center justify-center"
          >
            <ChevronDown className="h-4.5 w-4.5" strokeWidth={2.5} />
          </div>
        </button>
      ) : (
        <div
          style={{ color: 'var(--text-secondary)' }}
          className="t-card-dashed p-5 text-center text-sm"
        >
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
                style={{
                  backgroundColor: active ? 'var(--chip-active-bg)' : 'var(--bg-surface)',
                  color: active ? 'var(--chip-active-ink)' : 'var(--text-secondary)',
                  borderColor: active ? 'var(--chip-active-border)' : 'var(--border-subtle)',
                  borderWidth: 'var(--bw-ctrl)',
                  borderStyle: 'solid',
                  borderRadius: 'var(--radius-pill)',
                }}
                className={`pressable shrink-0 px-3 py-1.5 text-xs transition-colors ${
                  isBrutal ? 'font-extrabold' : 'font-medium'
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
        className="t-segment mt-3 grid grid-cols-3 gap-1 p-1"
      >
        {METRICS.map((item) => {
          const active = metric === item.id
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={active}
              data-active={active ? 'true' : 'false'}
              onClick={() => setMetric(item.id)}
              className="pressable t-segment-btn flex h-10 items-center justify-center text-xs transition-colors"
            >
              {item.shortLabel}
            </button>
          )
        })}
      </div>

      {/* Main Chart Card */}
      <section className="t-card mt-3 p-3.5">
        <div className="mb-3 flex items-baseline justify-between">
          <div>
            <h2 className="t-label text-xs uppercase tracking-wider">
              {getMetricLabel(metric)}
            </h2>
            {kpis && (
              <div
                style={{ color: 'var(--text-primary)' }}
                className="t-num mt-0.5 text-xl tracking-tight"
              >
                {formatMetricValue(kpis.latestValue, metric)}
              </div>
            )}
          </div>
          {kpis && kpis.deltaPercent !== null && (
            <div
              style={{
                backgroundColor:
                  kpis.deltaValue > 0
                    ? 'var(--positive-bg)'
                    : kpis.deltaValue < 0
                      ? 'var(--danger-bg)'
                      : 'var(--bg-strip)',
                color:
                  kpis.deltaValue > 0
                    ? 'var(--positive-ink)'
                    : kpis.deltaValue < 0
                      ? 'var(--danger-ink)'
                      : 'var(--text-secondary)',
                border: isBrutal ? '2px solid #000000' : 'none',
                borderRadius: 'var(--radius-pill)',
              }}
              className="t-num inline-flex items-center gap-1 px-2.5 py-1 text-xs"
            >
              <TrendingUp className="h-3.5 w-3.5" strokeWidth={2.5} />
              {kpis.deltaValue > 0 ? '+' : ''}
              {formatNumberDE(kpis.deltaPercent, 1)} %
            </div>
          )}
        </div>

        {chartData.length === 0 ? (
          <div className="t-card-dashed flex h-52 flex-col items-center justify-center px-4 text-center">
            <p className="t-title text-sm">Noch keine Trainingsdaten</p>
            <p style={{ color: 'var(--text-muted)' }} className="mt-1 text-xs">
              Schließe eine Einheit mit dieser Übung ab, um den Verlauf hier zu sehen.
            </p>
          </div>
        ) : (
          <div className="h-56 w-full select-none">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={chartData}
                margin={{ top: 10, right: 12, left: -14, bottom: 4 }}
              >
                {!isBrutal && (
                  <defs>
                    <linearGradient id="kraftChartGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#2DD4BF" stopOpacity={0.28} />
                      <stop offset="100%" stopColor="#2DD4BF" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                )}
                <CartesianGrid
                  stroke={isBrutal ? 'rgba(0, 0, 0, 0.22)' : 'rgba(255, 255, 255, 0.05)'}
                  strokeDasharray={isBrutal ? '4 4' : '3 4'}
                  vertical={false}
                />
                <XAxis
                  dataKey="dateLabel"
                  axisLine={isBrutal ? { stroke: '#000000', strokeWidth: 2 } : false}
                  tickLine={isBrutal ? { stroke: '#000000', strokeWidth: 2 } : false}
                  tick={{
                    fill: isBrutal ? '#000000' : '#657187',
                    fontSize: 11,
                    fontWeight: isBrutal ? 800 : 500,
                  }}
                  dy={8}
                  minTickGap={18}
                />
                <YAxis
                  domain={yDomain}
                  axisLine={isBrutal ? { stroke: '#000000', strokeWidth: 2 } : false}
                  tickLine={isBrutal ? { stroke: '#000000', strokeWidth: 2 } : false}
                  tick={{
                    fill: isBrutal ? '#000000' : '#657187',
                    fontSize: 11,
                    fontWeight: isBrutal ? 800 : 500,
                  }}
                  width={52}
                  tickFormatter={(val: number) =>
                    metric === 'volume' && val >= 1000
                      ? `${formatNumberDE(val / 1000, 1)}k`
                      : formatNumberDE(val, 0)
                  }
                />
                <Tooltip
                  content={<ChartTooltip metric={metric} theme={theme} />}
                  cursor={{
                    stroke: isBrutal ? '#000000' : 'rgba(45, 212, 191, 0.35)',
                    strokeWidth: isBrutal ? 2 : 1,
                    strokeDasharray: '3 3',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="value"
                  stroke={isBrutal ? '#000000' : '#2DD4BF'}
                  strokeWidth={isBrutal ? 3.5 : 2.5}
                  fill={isBrutal ? 'transparent' : 'url(#kraftChartGradient)'}
                  fillOpacity={isBrutal ? 0 : 1}
                  dot={
                    isBrutal
                      ? {
                          r: 5,
                          fill: '#000000',
                          stroke: '#FFFFFF',
                          strokeWidth: 2,
                        }
                      : {
                          r: 4,
                          fill: '#0B0D10',
                          stroke: '#2DD4BF',
                          strokeWidth: 2.2,
                        }
                  }
                  activeDot={
                    isBrutal
                      ? {
                          r: 7,
                          fill: '#FFFFFF',
                          stroke: '#000000',
                          strokeWidth: 3,
                        }
                      : {
                          r: 6,
                          fill: '#2DD4BF',
                          stroke: '#0B0D10',
                          strokeWidth: 2.5,
                        }
                  }
                  isAnimationActive={true}
                  animationDuration={300}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
      </section>

      {/* KPI Cards */}
      {kpis && (
        <section className="mt-3 grid grid-cols-3 gap-2">
          <div className="t-card px-2.5 py-3">
            <div className="t-label truncate text-[10px] uppercase">Bestleistung</div>
            <div
              style={{ color: 'var(--text-primary)' }}
              className="t-num mt-1 text-[15px]"
            >
              {formatMetricValue(kpis.bestValue, metric)}
            </div>
            <div style={{ color: 'var(--text-muted)' }} className="t-num mt-0.5 text-[11px]">
              {kpis.bestDate}
            </div>
          </div>

          <div className="t-card px-2.5 py-3">
            <div className="t-label truncate text-[10px] uppercase">Letzter Wert</div>
            <div
              style={{ color: 'var(--text-primary)' }}
              className="t-num mt-1 text-[15px]"
            >
              {formatMetricValue(kpis.latestValue, metric)}
            </div>
            <div style={{ color: 'var(--text-muted)' }} className="t-num mt-0.5 text-[11px]">
              {kpis.latestDate}
            </div>
          </div>

          <div className="t-card px-2.5 py-3">
            <div className="t-label truncate text-[10px] uppercase">Entwicklung</div>
            <div
              style={{
                color:
                  kpis.deltaValue > 0
                    ? 'var(--positive-text)'
                    : kpis.deltaValue < 0
                      ? 'var(--danger-ink)'
                      : 'var(--text-primary)',
              }}
              className="t-num mt-1 text-[15px]"
            >
              {kpis.sessionCount > 1
                ? `${kpis.deltaValue > 0 ? '+' : ''}${formatMetricValue(kpis.deltaValue, metric)}`
                : '–'}
            </div>
            <div style={{ color: 'var(--text-muted)' }} className="t-num mt-0.5 text-[11px]">
              {kpis.sessionCount > 1 ? 'seit Start' : '1 Einheit'}
            </div>
          </div>
        </section>
      )}

      {/* Chronological Session History for Selected Exercise */}
      {historyReversed.length > 0 && (
        <section className="mt-5">
          <h2 className="t-label mb-2 px-0.5 text-xs uppercase tracking-wider">
            Verlauf ({historyReversed.length})
          </h2>
          <div className="space-y-2.5">
            {historyReversed.map((point) => (
              <div
                key={point.sessionId}
                className="t-card flex items-center justify-between gap-3 px-3.5 py-3"
              >
                <div className="min-w-0 flex-1">
                  <div
                    style={{ color: 'var(--text-secondary)' }}
                    className={`text-xs ${isBrutal ? 'font-bold' : 'font-medium'}`}
                  >
                    {formatDateFull(point.dateIso)}
                  </div>
                  <div
                    style={{ color: 'var(--text-primary)' }}
                    className="t-num mt-0.5 truncate text-sm"
                  >
                    {formatSetsCompact(point.sets)}
                  </div>
                </div>
                <div className="t-num shrink-0 text-right">
                  <div style={{ color: 'var(--accent)' }} className="text-sm">
                    {formatMetricValue(point.value, metric)}
                  </div>
                  <div style={{ color: 'var(--text-muted)' }} className="text-[11px]">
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
