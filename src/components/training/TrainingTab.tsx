import { useMemo, useState } from 'react'
import {
  ArrowDown,
  ArrowUp,
  Check,
  ChevronRight,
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
import { ExerciseSchematic } from '../schematics/ExerciseSchematic'
import { ExercisePickerSheet } from './ExercisePickerSheet'
import { SetRow } from './SetRow'

interface TrainingTabProps {
  exercises: Exercise[]
  templates: WorkoutTemplate[]
  sessions: WorkoutSession[]
  activeWorkout: ActiveWorkout | null
  weightStep: WeightStep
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
        <header className="sticky top-0 z-30 border-b border-white/[0.07] bg-[#0B0D10]/92 px-3 pt-safe pb-3 backdrop-blur-md">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0 flex-1">
              <input
                type="text"
                aria-label="Trainingsname"
                value={activeWorkout.name}
                onChange={(e) =>
                  onUpdateActiveWorkout((cur) => ({ ...cur, name: e.target.value }))
                }
                className="w-full truncate bg-transparent text-lg font-semibold tracking-tight text-[#F3F5F8] outline-none focus:text-[#2DD4BF]"
              />
              <div className="mt-0.5 flex items-center gap-2 text-xs text-[#98A3B6] tabular-nums">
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
                className="pressable flex h-11 items-center rounded-xl border border-white/[0.08] bg-[#151921] px-2.5 text-xs font-semibold text-[#98A3B6] tabular-nums hover:border-white/[0.16] hover:text-[#F3F5F8]"
              >
                ±{formatNumberDE(weightStep, 2)} kg
              </button>
              <button
                type="button"
                onClick={() => setConfirmDiscard(true)}
                aria-label="Training abbrechen"
                className="pressable flex h-11 w-11 items-center justify-center rounded-xl border border-white/[0.08] bg-[#151921] text-[#98A3B6] hover:border-red-500/30 hover:text-red-400"
              >
                <X className="h-4.5 w-4.5" />
              </button>
            </div>
          </div>

          {/* Slim progress bar */}
          <div className="mt-2.5 h-1 w-full overflow-hidden rounded-full bg-white/[0.07]">
            <div
              className="h-full rounded-full bg-[#2DD4BF] transition-all duration-200"
              style={{ width: `${totalSets > 0 ? Math.round((completedSets / totalSets) * 100) : 0}%` }}
            />
          </div>
        </header>

        {/* Discard Confirmation Banner */}
        {confirmDiscard && (
          <div className="mx-3 mt-3 rounded-xl border border-red-500/30 bg-red-500/10 p-3">
            <p className="text-sm text-[#F3F5F8]">Laufendes Training wirklich verwerfen?</p>
            <div className="mt-2.5 flex gap-2">
              <button
                type="button"
                onClick={() => {
                  setConfirmDiscard(false)
                  onDiscardWorkout()
                }}
                className="pressable flex h-11 flex-1 items-center justify-center rounded-lg bg-red-500/25 text-sm font-semibold text-red-300"
              >
                Verwerfen
              </button>
              <button
                type="button"
                onClick={() => setConfirmDiscard(false)}
                className="pressable flex h-11 flex-1 items-center justify-center rounded-lg border border-white/[0.1] bg-[#151921] text-sm font-medium text-[#F3F5F8]"
              >
                Weiter trainieren
              </button>
            </div>
          </div>
        )}

        {/* Exercise Cards */}
        <div className="space-y-3 px-3 pt-3">
          {activeWorkout.exercises.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-white/[0.12] bg-[#151921]/70 px-4 py-10 text-center">
              <p className="text-sm font-medium text-[#F3F5F8]">Noch keine Übung im Training</p>
              <p className="mt-1 text-xs text-[#98A3B6]">
                Füge deine erste Übung hinzu – Sätze werden automatisch vorausgefüllt.
              </p>
              <button
                type="button"
                onClick={() => setPickerOpen(true)}
                className="pressable mt-4 inline-flex h-11 items-center gap-2 rounded-xl bg-[#2DD4BF] px-4 text-sm font-semibold text-[#061311]"
              >
                <Plus className="h-4 w-4" />
                Übung hinzufügen
              </button>
            </div>
          ) : (
            activeWorkout.exercises.map((sessionEx, exIdx) => {
              const exercise = exerciseMap.get(sessionEx.exerciseId)
              if (!exercise) return null
              const lastRecord = getLastExerciseRecord(sessions, exercise.id)

              return (
                <section
                  key={sessionEx.id}
                  className="animate-enter rounded-2xl border border-white/[0.07] bg-[#151921] p-2.5"
                >
                  {/* Exercise Header */}
                  <div className="flex items-start gap-2.5 px-0.5">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-white/[0.06] bg-[#10141B]">
                      <ExerciseSchematic type={exercise.schematic} size={42} />
                    </div>
                    <div className="min-w-0 flex-1 pt-0.5">
                      <h2 className="truncate text-[15px] font-semibold leading-tight text-[#F3F5F8]">
                        {exercise.name}
                      </h2>
                      {exercise.note && (
                        <p className="mt-0.5 truncate text-xs text-[#98A3B6]">{exercise.note}</p>
                      )}
                    </div>

                    {/* Reorder & Remove */}
                    <div className="flex shrink-0 items-center gap-0.5">
                      <button
                        type="button"
                        disabled={exIdx === 0}
                        onClick={() => handleMoveExercise(exIdx, -1)}
                        aria-label={`${exercise.name} nach oben`}
                        className="pressable flex h-9 w-8 items-center justify-center rounded-lg text-[#657187] hover:bg-white/[0.05] hover:text-[#F3F5F8] disabled:opacity-25"
                      >
                        <ArrowUp className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        disabled={exIdx === activeWorkout.exercises.length - 1}
                        onClick={() => handleMoveExercise(exIdx, 1)}
                        aria-label={`${exercise.name} nach unten`}
                        className="pressable flex h-9 w-8 items-center justify-center rounded-lg text-[#657187] hover:bg-white/[0.05] hover:text-[#F3F5F8] disabled:opacity-25"
                      >
                        <ArrowDown className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRemoveExercise(sessionEx.id)}
                        aria-label={`${exercise.name} entfernen`}
                        className="pressable flex h-9 w-8 items-center justify-center rounded-lg text-[#657187] hover:bg-red-500/10 hover:text-red-400"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  {/* Last session reference strip */}
                  <div className="mt-2 flex items-center justify-between rounded-lg bg-[#10141B]/75 px-2.5 py-1.5 text-xs tabular-nums">
                    <span className="text-[#657187]">Letztes Mal</span>
                    <span className="truncate pl-2 font-medium text-[#98A3B6]">
                      {lastRecord ? formatSetsCompact(lastRecord.sets) : 'Erste Einheit'}
                    </span>
                  </div>

                  {/* Column Labels */}
                  <div className="mt-2.5 flex items-center gap-1.5 px-1.5 text-[11px] font-medium uppercase tracking-wider text-[#657187]">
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
                    className="pressable mt-2 flex h-11 w-full items-center justify-center gap-1.5 rounded-xl border border-white/[0.06] bg-[#10141B] text-xs font-semibold text-[#98A3B6] hover:border-white/[0.14] hover:text-[#F3F5F8]"
                  >
                    <Plus className="h-4 w-4" />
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
              className="pressable flex h-12 w-full items-center justify-center gap-2 rounded-xl border border-white/[0.1] bg-[#151921] text-sm font-medium text-[#F3F5F8] hover:border-white/[0.2] hover:bg-[#1B212C]"
            >
              <Plus className="h-4.5 w-4.5 text-[#2DD4BF]" />
              Übung hinzufügen
            </button>

            <button
              type="button"
              disabled={completedSets === 0}
              onClick={onFinishWorkout}
              className="pressable flex h-13 w-full items-center justify-center gap-2 rounded-xl bg-[#2DD4BF] text-[15px] font-semibold text-[#061311] shadow-lg shadow-[#2DD4BF]/10 hover:bg-[#24C4AF] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Check className="h-5 w-5" strokeWidth={2.6} />
              Training abschließen
              {completedSets > 0 && (
                <span className="ml-0.5 text-xs font-medium opacity-80 tabular-nums">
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
      <header className="flex items-center justify-between py-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#F3F5F8]">Training</h1>
          <p className="mt-0.5 text-xs text-[#98A3B6]">
            Vorlage wählen oder direkt frei starten
          </p>
        </div>
        <div className="flex items-center gap-1.5 rounded-full border border-white/[0.07] bg-[#151921] px-2.5 py-1 text-[11px] font-medium text-[#98A3B6]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#2DD4BF]" />
          Offline bereit
        </div>
      </header>

      {/* Templates */}
      <section className="mt-2">
        <div className="mb-2 flex items-center justify-between px-0.5">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-[#657187]">
            Vorlagen
          </h2>
          <span className="text-xs text-[#657187] tabular-nums">{templates.length}</span>
        </div>

        {templates.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-white/[0.1] bg-[#151921] p-5 text-center">
            <p className="text-sm text-[#98A3B6]">Noch keine Vorlagen gespeichert.</p>
            <p className="mt-1 text-xs text-[#657187]">
              Erstelle Pläne unter „Pläne &amp; Übungen“ oder starte ein freies Training.
            </p>
          </div>
        ) : (
          <div className="space-y-2.5">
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
                  className="pressable group w-full rounded-2xl border border-white/[0.07] bg-[#151921] p-3.5 text-left hover:border-white/[0.16] hover:bg-[#191F29]"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <h3 className="truncate text-base font-semibold tracking-tight text-[#F3F5F8]">
                        {tpl.name}
                      </h3>
                      <p className="mt-0.5 text-xs text-[#98A3B6] tabular-nums">
                        {tplExercises.length}{' '}
                        {tplExercises.length === 1 ? 'Übung' : 'Übungen'}
                        {lastForTemplate && (
                          <span className="text-[#657187]">
                            {' '}
                            · Zuletzt {formatDateShort(lastForTemplate.date)}
                          </span>
                        )}
                      </p>
                    </div>
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#2DD4BF]/14 text-[#2DD4BF] transition-colors group-hover:bg-[#2DD4BF] group-hover:text-[#061311]">
                      <Play className="ml-0.5 h-4.5 w-4.5 fill-current" />
                    </div>
                  </div>

                  {tplExercises.length > 0 && (
                    <div className="mt-3 flex items-center gap-1.5 overflow-hidden">
                      {tplExercises.slice(0, 5).map((ex) => (
                        <div
                          key={ex.id}
                          title={ex.name}
                          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/[0.05] bg-[#10141B]"
                        >
                          <ExerciseSchematic type={ex.schematic} size={30} />
                        </div>
                      ))}
                      {tplExercises.length > 5 && (
                        <span className="ml-1 text-xs font-medium text-[#657187] tabular-nums">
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
        className="pressable mt-3 flex h-13 w-full items-center justify-between rounded-2xl border border-white/[0.09] bg-[#151921] px-4 text-left hover:border-[#2DD4BF]/40 hover:bg-[#191F29]"
      >
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/[0.06] text-[#F3F5F8]">
            <Dumbbell className="h-4.5 w-4.5" />
          </div>
          <div>
            <div className="text-sm font-semibold text-[#F3F5F8]">Freies Training</div>
            <div className="text-xs text-[#657187]">Übungen flexibel im Studio wählen</div>
          </div>
        </div>
        <ChevronRight className="h-4.5 w-4.5 text-[#657187]" />
      </button>

      {/* Recent Sessions */}
      {recentSessions.length > 0 && (
        <section className="mt-6">
          <div className="mb-2 flex items-center gap-1.5 px-0.5">
            <History className="h-3.5 w-3.5 text-[#657187]" />
            <h2 className="text-xs font-semibold uppercase tracking-wider text-[#657187]">
              Letzte Einheiten
            </h2>
          </div>

          <div className="space-y-2">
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
                <div
                  key={session.id}
                  className="overflow-hidden rounded-xl border border-white/[0.06] bg-[#151921]"
                >
                  <button
                    type="button"
                    onClick={() =>
                      setExpandedSessionId(isExpanded ? null : session.id)
                    }
                    className="flex min-h-[56px] w-full items-center justify-between gap-2 px-3.5 py-2.5 text-left"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="truncate text-sm font-medium text-[#F3F5F8]">
                          {session.name}
                        </span>
                        {session.isSeed && (
                          <span className="rounded bg-white/[0.06] px-1.5 py-0.5 text-[10px] font-medium text-[#657187]">
                            Beispiel
                          </span>
                        )}
                      </div>
                      <div className="mt-0.5 text-xs text-[#657187] tabular-nums">
                        {formatDateShort(session.date)} · {totalSets} Sätze ·{' '}
                        {formatNumberDE(totalVol, 0)} kg
                      </div>
                    </div>
                    <ChevronRight
                      className={`h-4 w-4 shrink-0 text-[#657187] transition-transform ${
                        isExpanded ? 'rotate-90 text-[#2DD4BF]' : ''
                      }`}
                    />
                  </button>

                  {isExpanded && (
                    <div className="border-t border-white/[0.06] bg-[#10141B] px-3.5 py-2.5">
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
                              <span className="truncate text-[#98A3B6]">
                                {meta?.name ?? 'Übung'}
                              </span>
                              <span className="shrink-0 font-medium text-[#F3F5F8] tabular-nums">
                                {formatSetsCompact(done)}
                              </span>
                            </div>
                          )
                        })}
                      </div>
                      <div className="mt-3 flex justify-end border-t border-white/[0.05] pt-2">
                        <button
                          type="button"
                          onClick={() => onDeleteSession(session.id)}
                          className="pressable inline-flex h-9 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium text-red-400/90 hover:bg-red-500/10"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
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
