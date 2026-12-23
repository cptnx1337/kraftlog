import type {
  Exercise,
  MetricType,
  PersonalRecordHit,
  SetEntry,
  WorkoutSession,
  WorkoutSummary,
} from '../types/workout'

export function calculateEpley1RM(weight: number, reps: number): number {
  if (!Number.isFinite(weight) || !Number.isFinite(reps) || weight <= 0 || reps <= 0) {
    return 0
  }
  if (reps === 1) return weight
  return weight * (1 + reps / 30)
}

export function formatNumberDE(value: number, maxDecimals = 1): string {
  if (!Number.isFinite(value)) return '0'
  return new Intl.NumberFormat('de-DE', {
    minimumFractionDigits: 0,
    maximumFractionDigits: maxDecimals,
  }).format(value)
}

export function formatKg(value: number, maxDecimals = 2): string {
  return `${formatNumberDE(value, maxDecimals)} kg`
}

export function formatDateShort(isoDate: string): string {
  const date = new Date(isoDate)
  if (Number.isNaN(date.getTime())) return ''
  return new Intl.DateTimeFormat('de-DE', {
    day: '2-digit',
    month: 'short',
  }).format(date)
}

export function formatDateFull(isoDate: string): string {
  const date = new Date(isoDate)
  if (Number.isNaN(date.getTime())) return ''
  return new Intl.DateTimeFormat('de-DE', {
    weekday: 'short',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date)
}

export function getCompletedSets(sets: SetEntry[]): SetEntry[] {
  return sets.filter((s) => s.completed && s.reps > 0)
}

export function getSessionExerciseSets(session: WorkoutSession, exerciseId: string): SetEntry[] {
  const matching = session.exercises.filter((ex) => ex.exerciseId === exerciseId)
  return matching.flatMap((ex) => getCompletedSets(ex.sets))
}

export function getLastExerciseRecord(
  sessions: WorkoutSession[],
  exerciseId: string
): { date: string; sets: SetEntry[] } | null {
  const sorted = [...sessions].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  )
  for (const session of sorted) {
    const sets = getSessionExerciseSets(session, exerciseId)
    if (sets.length > 0) {
      return { date: session.date, sets }
    }
  }
  return null
}

export function formatSetsCompact(sets: SetEntry[]): string {
  if (sets.length === 0) return '–'
  const allSameWeight = sets.every((s) => s.weight === sets[0].weight)
  if (allSameWeight) {
    const repsStr = sets.map((s) => s.reps).join(' / ')
    return `${formatNumberDE(sets[0].weight, 2)} kg × ${repsStr}`
  }

  // Group consecutive sets with identical weight
  const groups: Array<{ weight: number; reps: number[] }> = []
  for (const set of sets) {
    const last = groups[groups.length - 1]
    if (last && last.weight === set.weight) {
      last.reps.push(set.reps)
    } else {
      groups.push({ weight: set.weight, reps: [set.reps] })
    }
  }
  return groups
    .map((g) => `${formatNumberDE(g.weight, 2)} kg × ${g.reps.join('/')}`)
    .join(' · ')
}

export function formatSetsComma(sets: SetEntry[]): string {
  if (sets.length === 0) return '–'
  const allSameWeight = sets.every((s) => s.weight === sets[0].weight)
  if (allSameWeight) {
    return `${formatNumberDE(sets[0].weight, 2)} kg × ${sets.map((s) => s.reps).join(', ')}`
  }
  return sets.map((s) => `${formatNumberDE(s.weight, 2)}×${s.reps}`).join(', ')
}

export interface ExerciseMetrics {
  maxWeight: number
  estimated1RM: number
  volume: number
}

export function computeSetMetrics(sets: SetEntry[]): ExerciseMetrics {
  let maxWeight = 0
  let estimated1RM = 0
  let volume = 0

  for (const set of sets) {
    if (set.weight > maxWeight) maxWeight = set.weight
    const e1rm = calculateEpley1RM(set.weight, set.reps)
    if (e1rm > estimated1RM) estimated1RM = e1rm
    volume += set.weight * set.reps
  }

  return {
    maxWeight: Math.round(maxWeight * 100) / 100,
    estimated1RM: Math.round(estimated1RM * 10) / 10,
    volume: Math.round(volume),
  }
}

export interface ChartDataPoint {
  sessionId: string
  dateIso: string
  dateLabel: string
  fullDate: string
  value: number
  maxWeight: number
  estimated1RM: number
  volume: number
  sets: SetEntry[]
  setsLabel: string
}

export function buildExerciseChartData(
  sessions: WorkoutSession[],
  exerciseId: string,
  metric: MetricType
): ChartDataPoint[] {
  const sorted = [...sessions].sort(
    (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
  )

  const points: ChartDataPoint[] = []
  for (const session of sorted) {
    const sets = getSessionExerciseSets(session, exerciseId)
    if (sets.length === 0) continue

    const metrics = computeSetMetrics(sets)
    const value =
      metric === 'maxWeight'
        ? metrics.maxWeight
        : metric === 'estimated1RM'
          ? metrics.estimated1RM
          : metrics.volume

    points.push({
      sessionId: session.id,
      dateIso: session.date,
      dateLabel: formatDateShort(session.date),
      fullDate: formatDateFull(session.date),
      value,
      maxWeight: metrics.maxWeight,
      estimated1RM: metrics.estimated1RM,
      volume: metrics.volume,
      sets,
      setsLabel: formatSetsComma(sets),
    })
  }

  return points
}

export interface ExerciseKPIs {
  bestValue: number
  bestDate: string
  latestValue: number
  latestDate: string
  deltaValue: number
  deltaPercent: number | null
  sessionCount: number
}

export function computeExerciseKPIs(points: ChartDataPoint[]): ExerciseKPIs | null {
  if (points.length === 0) return null

  let best = points[0]
  for (const point of points) {
    if (point.value >= best.value) {
      best = point
    }
  }

  const first = points[0]
  const latest = points[points.length - 1]
  const deltaValue = Math.round((latest.value - first.value) * 10) / 10
  const deltaPercent =
    points.length > 1 && first.value > 0
      ? Math.round(((latest.value - first.value) / first.value) * 1000) / 10
      : null

  return {
    bestValue: best.value,
    bestDate: best.dateLabel,
    latestValue: latest.value,
    latestDate: latest.dateLabel,
    deltaValue,
    deltaPercent,
    sessionCount: points.length,
  }
}

export function getMetricLabel(metric: MetricType): string {
  switch (metric) {
    case 'maxWeight':
      return 'Max. Gewicht'
    case 'estimated1RM':
      return 'Geschätztes 1RM'
    case 'volume':
      return 'Volumen'
  }
}

export function formatMetricValue(value: number, metric: MetricType): string {
  if (metric === 'volume') {
    return `${formatNumberDE(Math.round(value), 0)} kg`
  }
  if (metric === 'estimated1RM') {
    return `${formatNumberDE(value, 1)} kg`
  }
  return `${formatNumberDE(value, 2)} kg`
}

export function computeWorkoutSummary(
  session: WorkoutSession,
  previousSessions: WorkoutSession[],
  exercises: Exercise[]
): WorkoutSummary {
  const exerciseMap = new Map(exercises.map((e) => [e.id, e]))
  let totalSets = 0
  let totalVolume = 0
  const newRecords: PersonalRecordHit[] = []

  const activeExercises = session.exercises.filter((ex) => getCompletedSets(ex.sets).length > 0)

  for (const sessEx of activeExercises) {
    const completed = getCompletedSets(sessEx.sets)
    totalSets += completed.length
    const current = computeSetMetrics(completed)
    totalVolume += current.volume

    // Compute historical best prior to this session
    let prevMaxWeight = 0
    let prevBest1RM = 0
    let hadHistory = false

    for (const prev of previousSessions) {
      const prevSets = getSessionExerciseSets(prev, sessEx.exerciseId)
      if (prevSets.length === 0) continue
      hadHistory = true
      const prevMetrics = computeSetMetrics(prevSets)
      if (prevMetrics.maxWeight > prevMaxWeight) prevMaxWeight = prevMetrics.maxWeight
      if (prevMetrics.estimated1RM > prevBest1RM) prevBest1RM = prevMetrics.estimated1RM
    }

    const exName = exerciseMap.get(sessEx.exerciseId)?.name ?? 'Übung'

    if (hadHistory && current.maxWeight > prevMaxWeight) {
      const diff = Math.round((current.maxWeight - prevMaxWeight) * 100) / 100
      newRecords.push({
        exerciseId: sessEx.exerciseId,
        exerciseName: exName,
        label: 'Max. Gewicht',
        value: formatKg(current.maxWeight),
        delta: `+${formatNumberDE(diff, 2)} kg`,
      })
    } else if (hadHistory && current.estimated1RM > prevBest1RM + 0.1) {
      const diff = Math.round((current.estimated1RM - prevBest1RM) * 10) / 10
      newRecords.push({
        exerciseId: sessEx.exerciseId,
        exerciseName: exName,
        label: 'Gesch. 1RM',
        value: `${formatNumberDE(current.estimated1RM, 1)} kg`,
        delta: `+${formatNumberDE(diff, 1)} kg`,
      })
    }
  }

  return {
    sessionName: session.name,
    totalSets,
    totalVolume: Math.round(totalVolume),
    exerciseCount: activeExercises.length,
    newRecords,
  }
}
