import { useMemo, useState } from 'react'
import {
  ArrowDown,
  ArrowUp,
  Check,
  ChevronRight,
  Contrast,
  Dumbbell,
  History,
  Play,
  Plus,
  Trash2,
  X,
} from 'lucide-react'
import type {
  ActiveWorkout,
  Exercise,
  SessionExercise,
  SetEntry,
  WeightStep,
  WorkoutSession,
  WorkoutTemplate,
} from '../../types/workout'
import { createId } from '../../storage/db'
import {
  computeSetMetrics,
  formatDateShort,
  formatNumberDE,
  formatSetsCompact,
  getCompletedSets,
  getLastExerciseRecord,
} from '../../utils/stats'
import type { ThemeMode } from '../../utils/theme'
import { ExerciseSchematic } from '../schematics/ExerciseSchematic'
import { ExercisePickerSheet } from './ExercisePickerSheet'
import { SetRow } from './SetRow'

interface TrainingTabProps {
  exercises: Exercise[]
  templates: WorkoutTemplate[]
  sessions: WorkoutSession[]
  activeWorkout: ActiveWorkout | null
  weightStep: WeightStep
  theme: ThemeMode
  onToggleTheme: () => void
  onWeightStepChange: (step: WeightStep) => void
  onStartTemplate: (template: WorkoutTemplate) => void
  onStartFreeWorkout: () => void
  onUpdateActiveWorkout: (updater: (current: ActiveWorkout) => ActiveWorkout) => void
  onFinishWorkout: () => void
  onDiscardWorkout: () => void
  onDeleteSession: (sessionId: string) => void
  onOpenCreateExercise: () => void
}

const WEIGHT_STEPS: WeightStep[] = [1.25, 2.5, 5]

export function TrainingTab({
  exercises,
  templates,
  sessions,
  activeWorkout,
  weightStep,
  theme,
  onToggleTheme,
  onWeightStepChange,
  onStartTemplate,
  onStartFreeWorkout,
  onUpdateActiveWorkout,
  onFinishWorkout,
  onDiscardWorkout,
  onDeleteSession,
  onOpenCreateExercise,
}: TrainingTabProps) {
  const [pickerOpen, setPickerOpen] = useState(false)
  const [confirmDiscard, setConfirmDiscard] = useState(false)
  const [expandedSessionId, setExpandedSessionId] = useState<string | null>(null)

  const exerciseMap = useMemo(
    () => new Map(exercises.map((ex) => [ex.id, ex])),
    [exercises]
  )

  const recentSessions = useMemo(
    () =>
      [...sessions]
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
        .slice(0, 5),
    [sessions]
  )

  const cycleWeightStep = () => {
    const idx = WEIGHT_STEPS.indexOf(weightStep)
    const next = WEIGHT_STEPS[(idx + 1) % WEIGHT_STEPS.length]
    onWeightStepChange(next)
  }

  const createSmartPrefilledSets = (exerciseId: string, count = 3): SetEntry[] => {
    const last = getLastExerciseRecord(sessions, exerciseId)
    if (last && last.sets.length > 0) {
      return last.sets.map((s) => ({
        id: createId('set'),
        weight: s.weight,
        reps: s.reps,
        completed: false,
      }))
    }
    return Array.from({ length: count }, () => ({
      id: createId('set'),
      weight: 20,
      reps: 10,
      completed: false,
    }))
  }

  const handleAddExerciseToActive = (exerciseId: string) => {
    const newEntry: SessionExercise = {
      id: createId('sex'),
      exerciseId,
      sets: createSmartPrefilledSets(exerciseId, 3),
    }
    onUpdateActiveWorkout((current) => ({
      ...current,
      exercises: [...current.exercises, newEntry],
    }))
    setPickerOpen(false)
  }

  const handleMoveExercise = (index: number, direction: -1 | 1) => {
    onUpdateActiveWorkout((current) => {
      const target = index + direction
      if (target < 0 || target >= current.exercises.length) return current
      const next = [...current.exercises]
      const [item] = next.splice(index, 1)
      next.splice(target, 0, item)
      return { ...current, exercises: next }
    })
  }

  const handleRemoveExercise = (sessionExerciseId: string) => {
    onUpdateActiveWorkout((current) => ({
      ...current,
      exercises: current.exercises.filter((ex) => ex.id !== sessionExerciseId),
    }))
  }

  const handleUpdateSet = (
    sessionExerciseId: string,
    setId: string,
    patch: Partial<SetEntry>
  ) => {
    onUpdateActiveWorkout((current) => ({
      ...current,
      exercises: current.exercises.map((ex) => {
        if (ex.id !== sessionExerciseId) return ex
        return {
          ...ex,
          sets: ex.sets.map((s) => (s.id === setId ? { ...s, ...patch } : s)),
        }
      }),
    }))
  }

  const handleAddSet = (sessionExerciseId: string) => {
    onUpdateActiveWorkout((current) => ({
      ...current,
      exercises: current.exercises.map((ex) => {
        if (ex.id !== sessionExerciseId) return ex
        const lastSet = ex.sets[ex.sets.length - 1]
        const nextSet: SetEntry = {
          id: createId('set'),
          weight: lastSet ? lastSet.weight : 20,
          reps: lastSet ? lastSet.reps : 10,
          completed: false,
        }
        return { ...ex, sets: [...ex.sets, nextSet] }
      }),
    }))
  }

  const handleDeleteSet = (sessionExerciseId: string, setId: string) => {
    onUpdateActiveWorkout((current) => ({
      ...current,
      exercises: current.exercises.map((ex) => {
        if (ex.id !== sessionExerciseId) return ex
        if (ex.sets.length <= 1) return ex
        return { ...ex, sets: ex.sets.filter((s) => s.id !== setId) }
      }),
    }))
  }

  // ACTIVE WORKOUT MODE
  if (activeWorkout) {
    const totalSets = activeWorkout.exercises.reduce((acc, ex) => acc + ex.sets.length, 0)
    const completedSets = activeWorkout.exercises.reduce(
      (acc, ex) => acc + ex.sets.filter((s) => s.completed).length,
      0
    )
    const activeIds = new Set(activeWorkout.exercises.map((e) => e.exerciseId))

    return (
      <div className="pb-28">
        {/* Sticky Workout Header */}
        <header className="t-header sticky top-0 z-30 px-3 pt-safe pb-3 backdrop-blur-md">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0 flex-1">
              <input
                type="text"
                aria-label="Trainingsname"
                value={activeWorkout.name}
                onChange={(e) =>
                  onUpdateActiveWorkout((cur) => ({ ...cur, name: e.target.value }))
                }
                className="t-h1 w-full truncate bg-transparent text-lg tracking-tight outline-none"
              />
              <div
                style={{ color: 'var(--text-secondary)' }}
                className="t-num mt-0.5 flex items-center gap-2 text-xs"
              >
                <span>
                  {completedSets} / {totalSets} Sätze erledigt
                </span>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-1.5">
              <button
                type="button"
                onClick={cycleWeightStep}
                title="Gewichtsschritt wechseln"
                className="pressable t-ctrl-btn t-num flex h-11 items-center px-2.5 text-xs"
              >
                ±{formatNumberDE(weightStep, 2)} kg
              </button>
              <button
                type="button"
                onClick={() => setConfirmDiscard(true)}
                aria-label="Training abbrechen"
                className="pressable t-ctrl-btn flex h-11 w-11 items-center justify-center"
              >
                <X className="h-4.5 w-4.5" strokeWidth={2.5} />
              </button>
            </div>
          </div>

          {/* Slim progress bar */}
          <div
            style={{
              backgroundColor: 'var(--progress-track)',
              borderRadius: 'var(--radius-pill)',
            }}
            className="mt-2.5 h-1.5 w-full overflow-hidden"
          >
            <div
              style={{
                backgroundColor: 'var(--progress-fill)',
                borderRadius: 'var(--radius-pill)',
                width: `${totalSets > 0 ? Math.round((completedSets / totalSets) * 100) : 0}%`,
              }}
              className="h-full transition-all duration-200"
            />
          </div>
        </header>

        {/* Discard Confirmation Banner */}
        {confirmDiscard && (
          <div
            style={{
              borderColor: 'var(--danger-border)',
              backgroundColor: 'var(--danger-bg)',
              borderWidth: 'var(--bw-ctrl)',
              borderStyle: 'solid',
              borderRadius: 'var(--radius-md)',
              boxShadow: 'var(--shadow-sm)',
            }}
            className="mx-3 mt-3 p-3"
          >
            <p className="t-title text-sm">Laufendes Training wirklich verwerfen?</p>
            <div className="mt-2.5 flex gap-2">
              <button
                type="button"
                onClick={() => {
                  setConfirmDiscard(false)
                  onDiscardWorkout()
                }}
                className="pressable t-danger-btn flex h-11 flex-1 items-center justify-center text-sm font-bold"
              >
                Verwerfen
              </button>
              <button
                type="button"
                onClick={() => setConfirmDiscard(false)}
                className="pressable t-secondary-btn flex h-11 flex-1 items-center justify-center text-sm"
              >
                Weiter trainieren
              </button>
            </div>
          </div>
        )}

        {/* Exercise Cards */}
        <div className="space-y-3.5 px-3 pt-3">
          {activeWorkout.exercises.length === 0 ? (
            <div className="t-card-dashed px-4 py-10 text-center">
              <p className="t-title text-sm">Noch keine Übung im Training</p>
              <p style={{ color: 'var(--text-secondary)' }} className="mt-1 text-xs">
                Füge deine erste Übung hinzu – Sätze werden automatisch vorausgefüllt.
              </p>
              <button
                type="button"
                onClick={() => setPickerOpen(true)}
                className="pressable t-primary-btn mt-4 inline-flex h-11 items-center gap-2 px-4 text-sm"
              >
                <Plus className="h-4 w-4" strokeWidth={2.6} />
                Übung hinzufügen
              </button>
            </div>
          ) : (
            activeWorkout.exercises.map((sessionEx, exIdx) => {
              const exercise = exerciseMap.get(sessionEx.exerciseId)
              if (!exercise) return null
              const lastRecord = getLastExerciseRecord(sessions, exercise.id)

              return (
                <section key={sessionEx.id} className="animate-enter t-card p-2.5">
                  {/* Exercise Header */}
                  <div className="flex items-start gap-2.5 px-0.5">
                    <div className="t-icon-box flex h-12 w-12 shrink-0 items-center justify-center">
                      <ExerciseSchematic type={exercise.schematic} size={42} />
                    </div>
                    <div className="min-w-0 flex-1 pt-0.5">
                      <h2 className="t-title line-clamp-2 break-words text-[15px] leading-snug">
                        {exercise.name}
                      </h2>
                      {exercise.note && (
                        <p
                          style={{ color: 'var(--text-secondary)' }}
                          className="mt-0.5 truncate text-xs"
                        >
                          {exercise.note}
                        </p>
                      )}
                    </div>

                    {/* Reorder & Remove */}
                    <div className="flex shrink-0 items-center gap-0.5">
                      <button
                        type="button"
                        disabled={exIdx === 0}
                        onClick={() => handleMoveExercise(exIdx, -1)}
                        aria-label={`${exercise.name} nach oben`}
                        style={{ color: 'var(--text-muted)' }}
                        className="pressable flex h-9 w-8 items-center justify-center rounded-sm hover:opacity-100 disabled:opacity-25"
                      >
                        <ArrowUp className="h-4 w-4" strokeWidth={2.4} />
                      </button>
                      <button
                        type="button"
                        disabled={exIdx === activeWorkout.exercises.length - 1}
                        onClick={() => handleMoveExercise(exIdx, 1)}
                        aria-label={`${exercise.name} nach unten`}
                        style={{ color: 'var(--text-muted)' }}
                        className="pressable flex h-9 w-8 items-center justify-center rounded-sm hover:opacity-100 disabled:opacity-25"
                      >
                        <ArrowDown className="h-4 w-4" strokeWidth={2.4} />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRemoveExercise(sessionEx.id)}
                        aria-label={`${exercise.name} entfernen`}
                        style={{ color: 'var(--text-muted)' }}
                        className="pressable flex h-9 w-8 items-center justify-center rounded-sm hover:text-red-400"
                      >
                        <Trash2 className="h-4 w-4" strokeWidth={2.3} />
                      </button>
                    </div>
                  </div>

                  {/* Last session reference strip */}
                  <div className="t-strip mt-2.5 flex items-center justify-between px-2.5 py-1.5 text-xs tabular-nums">
                    <span className="t-label">Letztes Mal</span>
                    <span
                      style={{ color: 'var(--text-secondary)' }}
                      className="t-num truncate pl-2"
                    >
                      {lastRecord ? formatSetsCompact(lastRecord.sets) : 'Erste Einheit'}
                    </span>
                  </div>

                  {/* Column Labels */}
                  <div className="t-label mt-2.5 flex items-center gap-1.5 px-1.5 text-[11px] uppercase tracking-wider">
                    <span className="w-6 shrink-0 text-center">Satz</span>
                    <span className="flex-[1.2] text-center">Gewicht (kg)</span>
                    <span className="flex-1 text-center">Wdh.</span>
                    <span className="w-11 shrink-0 text-center">OK</span>
                  </div>

                  {/* Sets */}
                  <div className="mt-1.5 space-y-1.5">
                    {sessionEx.sets.map((set, setIdx) => (
                      <SetRow
                        key={set.id}
                        index={setIdx}
                        set={set}
                        weightStep={weightStep}
                        canDelete={sessionEx.sets.length > 1}
                        onChange={(patch) => handleUpdateSet(sessionEx.id, set.id, patch)}
                        onDelete={() => handleDeleteSet(sessionEx.id, set.id)}
                      />
                    ))}
                  </div>

                  {/* Add Set Button */}
                  <button
                    type="button"
                    onClick={() => handleAddSet(sessionEx.id)}
                    style={{ color: 'var(--text-secondary)' }}
                    className="pressable t-inset mt-2 flex h-11 w-full items-center justify-center gap-1.5 text-xs font-bold"
                  >
                    <Plus className="h-4 w-4" strokeWidth={2.5} />
                    Satz hinzufügen
                  </button>
                </section>
              )
            })
          )}

          {/* Add Exercise & Finish CTAs */}
          <div className="space-y-2.5 pt-1">
            <button
              type="button"
              onClick={() => setPickerOpen(true)}
              className="pressable t-secondary-btn flex h-12 w-full items-center justify-center gap-2 text-sm"
            >
              <Plus
                style={{ color: 'var(--accent)' }}
                className="h-4.5 w-4.5"
                strokeWidth={2.6}
              />
              Übung hinzufügen
            </button>

            <button
              type="button"
              disabled={completedSets === 0}
              onClick={onFinishWorkout}
              className="pressable t-primary-btn flex h-13 w-full items-center justify-center gap-2 text-[15px] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Check className="h-5 w-5" strokeWidth={2.8} />
              Training abschließen
              {completedSets > 0 && (
                <span className="t-num ml-0.5 text-xs opacity-85">
                  ({completedSets} {completedSets === 1 ? 'Satz' : 'Sätze'})
                </span>
              )}
            </button>
          </div>
        </div>

        <ExercisePickerSheet
          isOpen={pickerOpen}
          exercises={exercises}
          excludeIds={activeIds}
          onSelect={handleAddExerciseToActive}
          onClose={() => setPickerOpen(false)}
          onCreateNew={() => {
            setPickerOpen(false)
            onOpenCreateExercise()
          }}
        />
      </div>
    )
  }

  // START SCREEN (NO ACTIVE WORKOUT)
  return (
    <div className="px-3 pt-safe pb-28">
      <header className="flex items-center justify-between gap-2 py-3">
        <div>
          <h1 className="t-h1 text-2xl tracking-tight">Training</h1>
          <p style={{ color: 'var(--text-secondary)' }} className="mt-0.5 text-xs">
            Vorlage wählen oder direkt frei starten
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <div
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
              borderWidth: 'var(--bw-ctrl)',
              borderStyle: 'solid',
              borderRadius: 'var(--radius-pill)',
              color: 'var(--text-secondary)',
            }}
            className="flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-semibold"
          >
            <span
              style={{ backgroundColor: 'var(--accent)' }}
              className="h-1.5 w-1.5 rounded-full"
            />
            Offline bereit
          </div>
          <button
            type="button"
            onClick={onToggleTheme}
            title={
              theme === 'dark'
                ? 'Zu Bold Mono wechseln'
                : 'Zu Dark Theme wechseln'
            }
            aria-label={
              theme === 'dark'
                ? 'Design auf Bold Mono umschalten'
                : 'Design auf Dark umschalten'
            }
            className="pressable t-ctrl-btn flex h-11 w-11 items-center justify-center"
          >
            <Contrast className="h-4.5 w-4.5" strokeWidth={2.3} />
          </button>
        </div>
      </header>

      {/* Templates */}
      <section className="mt-2">
        <div className="mb-2 flex items-center justify-between px-0.5">
          <h2 className="t-label text-xs uppercase tracking-wider">Vorlagen</h2>
          <span className="t-label t-num text-xs">{templates.length}</span>
        </div>

        {templates.length === 0 ? (
          <div className="t-card-dashed p-5 text-center">
            <p style={{ color: 'var(--text-secondary)' }} className="text-sm">
              Noch keine Vorlagen gespeichert.
            </p>
            <p style={{ color: 'var(--text-muted)' }} className="mt-1 text-xs">
              Erstelle Pläne unter „Pläne &amp; Übungen“ oder starte ein freies Training.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {templates.map((tpl) => {
              const tplExercises = tpl.exercises
                .map((item) => exerciseMap.get(item.exerciseId))
                .filter((ex): ex is Exercise => Boolean(ex))

              const lastForTemplate = sessions
                .filter((s) => s.templateId === tpl.id || s.name === tpl.name)
                .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())[0]

              return (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => onStartTemplate(tpl)}
                  className="pressable t-card group w-full p-3.5 text-left"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <h3 className="t-title truncate text-base tracking-tight">
                        {tpl.name}
                      </h3>
                      <p
                        style={{ color: 'var(--text-secondary)' }}
                        className="t-num mt-0.5 text-xs"
                      >
                        {tplExercises.length}{' '}
                        {tplExercises.length === 1 ? 'Übung' : 'Übungen'}
                        {lastForTemplate && (
                          <span style={{ color: 'var(--text-muted)' }}>
                            {' '}
                            · Zuletzt {formatDateShort(lastForTemplate.date)}
                          </span>
                        )}
                      </p>
                    </div>
                    <div
                      style={{
                        backgroundColor: 'var(--accent-soft)',
                        color: 'var(--accent-soft-ink)',
                        borderRadius: 'var(--radius-md)',
                      }}
                      className="flex h-11 w-11 shrink-0 items-center justify-center transition-colors"
                    >
                      <Play className="ml-0.5 h-4.5 w-4.5 fill-current" />
                    </div>
                  </div>

                  {tplExercises.length > 0 && (
                    <div className="mt-3 flex items-center gap-1.5 overflow-hidden">
                      {tplExercises.slice(0, 5).map((ex) => (
                        <div
                          key={ex.id}
                          title={ex.name}
                          className="t-icon-box-sm flex h-9 w-9 shrink-0 items-center justify-center"
                        >
                          <ExerciseSchematic type={ex.schematic} size={30} />
                        </div>
                      ))}
                      {tplExercises.length > 5 && (
                        <span className="t-label t-num ml-1 text-xs">
                          +{tplExercises.length - 5}
                        </span>
                      )}
                    </div>
                  )}
                </button>
              )
            })}
          </div>
        )}
      </section>

      {/* Free Workout Button */}
      <button
        type="button"
        onClick={onStartFreeWorkout}
        className="pressable t-card mt-3.5 flex min-h-[60px] w-full items-center justify-between px-3.5 py-2.5 text-left"
      >
        <div className="flex items-center gap-3">
          <div className="t-icon-box-sm flex h-10 w-10 items-center justify-center">
            <Dumbbell
              style={{ color: 'var(--text-primary)' }}
              className="h-4.5 w-4.5"
              strokeWidth={2.4}
            />
          </div>
          <div>
            <div className="t-title text-sm">Freies Training</div>
            <div style={{ color: 'var(--text-muted)' }} className="text-xs">
              Übungen flexibel im Studio wählen
            </div>
          </div>
        </div>
        <ChevronRight
          style={{ color: 'var(--text-muted)' }}
          className="h-4.5 w-4.5"
          strokeWidth={2.4}
        />
      </button>

      {/* Recent Sessions */}
      {recentSessions.length > 0 && (
        <section className="mt-6">
          <div className="mb-2 flex items-center gap-1.5 px-0.5">
            <History
              style={{ color: 'var(--text-muted)' }}
              className="h-3.5 w-3.5"
              strokeWidth={2.4}
            />
            <h2 className="t-label text-xs uppercase tracking-wider">
              Letzte Einheiten
            </h2>
          </div>

          <div className="space-y-2.5">
            {recentSessions.map((session) => {
              const totalSets = session.exercises.reduce(
                (sum, ex) => sum + getCompletedSets(ex.sets).length,
                0
              )
              const totalVol = session.exercises.reduce(
                (sum, ex) => sum + computeSetMetrics(getCompletedSets(ex.sets)).volume,
                0
              )
              const isExpanded = expandedSessionId === session.id

              return (
                <div key={session.id} className="t-card overflow-hidden">
                  <button
                    type="button"
                    onClick={() =>
                      setExpandedSessionId(isExpanded ? null : session.id)
                    }
                    className="flex min-h-[56px] w-full items-center justify-between gap-2 px-3.5 py-2.5 text-left"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="t-title truncate text-sm">{session.name}</span>
                        {session.isSeed && (
                          <span
                            style={{
                              backgroundColor: 'var(--bg-strip)',
                              color: 'var(--text-muted)',
                              border: 'var(--bw-ctrl) solid var(--border-subtle)',
                              borderRadius: 'var(--radius-sm)',
                            }}
                            className="px-1.5 py-0.5 text-[10px] font-bold"
                          >
                            Beispiel
                          </span>
                        )}
                      </div>
                      <div
                        style={{ color: 'var(--text-muted)' }}
                        className="t-num mt-0.5 text-xs"
                      >
                        {formatDateShort(session.date)} · {totalSets} Sätze ·{' '}
                        {formatNumberDE(totalVol, 0)} kg
                      </div>
                    </div>
                    <ChevronRight
                      style={{
                        color: isExpanded ? 'var(--accent)' : 'var(--text-muted)',
                      }}
                      className={`h-4 w-4 shrink-0 transition-transform ${
                        isExpanded ? 'rotate-90' : ''
                      }`}
                      strokeWidth={2.4}
                    />
                  </button>

                  {isExpanded && (
                    <div
                      style={{ backgroundColor: 'var(--bg-surface-inset)' }}
                      className="t-divider-t px-3.5 py-2.5"
                    >
                      <div className="space-y-1.5">
                        {session.exercises.map((ex) => {
                          const meta = exerciseMap.get(ex.exerciseId)
                          const done = getCompletedSets(ex.sets)
                          if (done.length === 0) return null
                          return (
                            <div
                              key={ex.id}
                              className="flex items-center justify-between gap-2 text-xs"
                            >
                              <span
                                style={{ color: 'var(--text-secondary)' }}
                                className="truncate"
                              >
                                {meta?.name ?? 'Übung'}
                              </span>
                              <span
                                style={{ color: 'var(--text-primary)' }}
                                className="t-num shrink-0"
                              >
                                {formatSetsCompact(done)}
                              </span>
                            </div>
                          )
                        })}
                      </div>
                      <div className="t-divider-t mt-3 flex justify-end pt-2">
                        <button
                          type="button"
                          onClick={() => onDeleteSession(session.id)}
                          className="pressable t-danger-btn inline-flex h-9 items-center gap-1.5 px-2.5 text-xs font-bold"
                        >
                          <Trash2 className="h-3.5 w-3.5" strokeWidth={2.4} />
                          Einheit löschen
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </section>
      )}
    </div>
  )
}
