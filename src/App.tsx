import { useCallback, useEffect, useState } from 'react'
import { createInitialSeedState } from './data/seedData'
import {
  createId,
  loadAppState,
  loadCachedAppStateSync,
  saveAppState,
  stripAllSeedData,
  stripSeedSessionsOnly,
} from './storage/db'
import type {
  ActiveWorkout,
  AppStateData,
  Exercise,
  SchematicId,
  SessionExercise,
  SetEntry,
  TabId,
  TemplateExercise,
  WeightStep,
  WorkoutSession,
  WorkoutSummary,
  WorkoutTemplate,
} from './types/workout'
import { computeWorkoutSummary, getCompletedSets, getLastExerciseRecord } from './utils/stats'
import { applyTheme, getInitialTheme, type ThemeMode } from './utils/theme'
import { ExerciseEditorModal } from './components/library/ExerciseEditorModal'
import { LibraryTab } from './components/library/LibraryTab'
import { BottomNav } from './components/navigation/BottomNav'
import { StatsTab } from './components/stats/StatsTab'
import { TrainingTab } from './components/training/TrainingTab'
import { WorkoutSummaryModal } from './components/training/WorkoutSummaryModal'

function buildPrefilledSets(
  sessions: WorkoutSession[],
  exerciseId: string,
  defaultCount: number
): SetEntry[] {
  const last = getLastExerciseRecord(sessions, exerciseId)
  if (last && last.sets.length > 0) {
    const sets: SetEntry[] = last.sets.map((s) => ({
      id: createId('set'),
      weight: s.weight,
      reps: s.reps,
      completed: false,
    }))
    while (sets.length < defaultCount) {
      const ref = sets[sets.length - 1]
      sets.push({
        id: createId('set'),
        weight: ref.weight,
        reps: ref.reps,
        completed: false,
      })
    }
    return sets
  }

  return Array.from({ length: Math.max(1, defaultCount) }, () => ({
    id: createId('set'),
    weight: 20,
    reps: 10,
    completed: false,
  }))
}

export function App() {
  const [state, setState] = useState<AppStateData>(() => {
    return loadCachedAppStateSync() ?? createInitialSeedState()
  })
  const [theme, setTheme] = useState<ThemeMode>(() => getInitialTheme())
  const [hydrated, setHydrated] = useState(false)
  const [activeTab, setActiveTab] = useState<TabId>('training')
  const [summary, setSummary] = useState<WorkoutSummary | null>(null)
  const [exerciseModalOpen, setExerciseModalOpen] = useState(false)
  const [editingExercise, setEditingExercise] = useState<Exercise | null>(null)
  const [addNewExerciseToActive, setAddNewExerciseToActive] = useState(false)

  useEffect(() => {
    applyTheme(theme)
  }, [theme])

  useEffect(() => {
    let active = true
    loadAppState().then((loaded) => {
      if (!active) return
      setState(loaded)
      setHydrated(true)
    })
    return () => {
      active = false
    }
  }, [])

  const handleThemeChange = useCallback((next: ThemeMode) => {
    setTheme(next)
    applyTheme(next)
  }, [])

  const handleToggleTheme = useCallback(() => {
    setTheme((prev) => {
      const next: ThemeMode = prev === 'dark' ? 'brutal' : 'dark'
      applyTheme(next)
      return next
    })
  }, [])

  const updateState = useCallback((updater: (prev: AppStateData) => AppStateData) => {
    setState((prev) => {
      const next = updater(prev)
      void saveAppState(next)
      return next
    })
  }, [])

  const handleStartTemplate = (template: WorkoutTemplate) => {
    const validIds = new Set(state.exercises.map((e) => e.id))
    const sessionExercises: SessionExercise[] = template.exercises
      .filter((item) => validIds.has(item.exerciseId))
      .map((item) => ({
        id: createId('sex'),
        exerciseId: item.exerciseId,
        sets: buildPrefilledSets(state.sessions, item.exerciseId, item.defaultSets),
      }))

    const workout: ActiveWorkout = {
      id: createId('act'),
      templateId: template.id,
      name: template.name,
      startedAt: new Date().toISOString(),
      exercises: sessionExercises,
    }

    updateState((prev) => ({ ...prev, activeWorkout: workout }))
    setActiveTab('training')
    window.scrollTo({ top: 0, behavior: 'instant' })
  }

  const handleStartFreeWorkout = () => {
    const workout: ActiveWorkout = {
      id: createId('act'),
      name: 'Freies Training',
      startedAt: new Date().toISOString(),
      exercises: [],
    }
    updateState((prev) => ({ ...prev, activeWorkout: workout }))
    setActiveTab('training')
    window.scrollTo({ top: 0, behavior: 'instant' })
  }

  const handleUpdateActiveWorkout = (updater: (current: ActiveWorkout) => ActiveWorkout) => {
    updateState((prev) => {
      if (!prev.activeWorkout) return prev
      return {
        ...prev,
        activeWorkout: updater(prev.activeWorkout),
      }
    })
  }

  const handleFinishWorkout = () => {
    if (!state.activeWorkout) return

    const completedExercises = state.activeWorkout.exercises
      .map((ex) => ({
        ...ex,
        sets: getCompletedSets(ex.sets),
      }))
      .filter((ex) => ex.sets.length > 0)

    if (completedExercises.length === 0) return

    const now = new Date().toISOString()
    const completedSession: WorkoutSession = {
      id: createId('sess'),
      templateId: state.activeWorkout.templateId,
      name: state.activeWorkout.name.trim() || 'Training',
      date: now,
      completedAt: now,
      exercises: completedExercises,
      isSeed: false,
    }

    const workoutSummary = computeWorkoutSummary(
      completedSession,
      state.sessions,
      state.exercises
    )

    updateState((prev) => ({
      ...prev,
      sessions: [...prev.sessions, completedSession],
      activeWorkout: null,
    }))

    setSummary(workoutSummary)
  }

  const handleDiscardWorkout = () => {
    updateState((prev) => ({ ...prev, activeWorkout: null }))
  }

  const handleDeleteSession = (sessionId: string) => {
    updateState((prev) => ({
      ...prev,
      sessions: prev.sessions.filter((s) => s.id !== sessionId),
    }))
  }

  const handleWeightStepChange = (weightStep: WeightStep) => {
    updateState((prev) => ({
      ...prev,
      settings: { ...prev.settings, weightStep },
    }))
  }

  const handleSaveExercise = (data: {
    id?: string
    name: string
    schematic: SchematicId
    note?: string
  }) => {
    if (data.id) {
      updateState((prev) => ({
        ...prev,
        exercises: prev.exercises.map((ex) =>
          ex.id === data.id
            ? {
                ...ex,
                name: data.name,
                schematic: data.schematic,
                note: data.note,
                isSeed: false,
              }
            : ex
        ),
      }))
    } else {
      const created: Exercise = {
        id: createId('ex'),
        name: data.name,
        schematic: data.schematic,
        note: data.note,
        isSeed: false,
      }
      updateState((prev) => {
        const nextActive =
          addNewExerciseToActive && prev.activeWorkout
            ? {
                ...prev.activeWorkout,
                exercises: [
                  ...prev.activeWorkout.exercises,
                  {
                    id: createId('sex'),
                    exerciseId: created.id,
                    sets: buildPrefilledSets(prev.sessions, created.id, 3),
                  },
                ],
              }
            : prev.activeWorkout

        return {
          ...prev,
          exercises: [created, ...prev.exercises],
          activeWorkout: nextActive,
        }
      })
    }

    setExerciseModalOpen(false)
    setEditingExercise(null)
    setAddNewExerciseToActive(false)
  }

  const handleDeleteExercise = (exerciseId: string) => {
    updateState((prev) => ({
      ...prev,
      exercises: prev.exercises.filter((e) => e.id !== exerciseId),
      templates: prev.templates.map((t) => ({
        ...t,
        exercises: t.exercises.filter((item) => item.exerciseId !== exerciseId),
      })),
      activeWorkout: prev.activeWorkout
        ? {
            ...prev.activeWorkout,
            exercises: prev.activeWorkout.exercises.filter((ex) => ex.exerciseId !== exerciseId),
          }
        : null,
    }))
    setExerciseModalOpen(false)
    setEditingExercise(null)
  }

  const handleSaveTemplate = (data: {
    id?: string
    name: string
    exercises: TemplateExercise[]
  }) => {
    if (data.id) {
      updateState((prev) => ({
        ...prev,
        templates: prev.templates.map((t) =>
          t.id === data.id
            ? { ...t, name: data.name, exercises: data.exercises, isSeed: false }
            : t
        ),
      }))
    } else {
      const created: WorkoutTemplate = {
        id: createId('tpl'),
        name: data.name,
        exercises: data.exercises,
        isSeed: false,
      }
      updateState((prev) => ({
        ...prev,
        templates: [...prev.templates, created],
      }))
    }
  }

  const handleDeleteTemplate = (templateId: string) => {
    updateState((prev) => ({
      ...prev,
      templates: prev.templates.filter((t) => t.id !== templateId),
    }))
  }

  const handleImportBackup = (imported: AppStateData) => {
    updateState(() => imported)
  }

  const handleClearSeedSessions = () => {
    updateState((prev) => stripSeedSessionsOnly(prev))
  }

  const handleClearAllSeedData = () => {
    updateState((prev) => stripAllSeedData(prev))
  }

  const handleRestoreSeedData = () => {
    updateState(() => createInitialSeedState())
  }

  return (
    <div
      style={{
        backgroundColor: 'var(--bg-canvas)',
        color: 'var(--text-primary)',
      }}
      className="min-h-dvh"
    >
      <main
        className={`mx-auto min-h-dvh w-full max-w-md transition-opacity duration-150 ${
          hydrated ? 'opacity-100' : 'opacity-95'
        }`}
      >
        {activeTab === 'training' && (
          <TrainingTab
            exercises={state.exercises}
            templates={state.templates}
            sessions={state.sessions}
            activeWorkout={state.activeWorkout}
            weightStep={state.settings.weightStep}
            theme={theme}
            onToggleTheme={handleToggleTheme}
            onWeightStepChange={handleWeightStepChange}
            onStartTemplate={handleStartTemplate}
            onStartFreeWorkout={handleStartFreeWorkout}
            onUpdateActiveWorkout={handleUpdateActiveWorkout}
            onFinishWorkout={handleFinishWorkout}
            onDiscardWorkout={handleDiscardWorkout}
            onDeleteSession={handleDeleteSession}
            onOpenCreateExercise={() => {
              setEditingExercise(null)
              setAddNewExerciseToActive(true)
              setExerciseModalOpen(true)
            }}
          />
        )}

        {activeTab === 'stats' && (
          <StatsTab
            exercises={state.exercises}
            sessions={state.sessions}
            theme={theme}
          />
        )}

        {activeTab === 'library' && (
          <LibraryTab
            state={state}
            theme={theme}
            onThemeChange={handleThemeChange}
            onEditExercise={(exercise) => {
              setEditingExercise(exercise)
              setAddNewExerciseToActive(false)
              setExerciseModalOpen(true)
            }}
            onSaveTemplate={handleSaveTemplate}
            onDeleteTemplate={handleDeleteTemplate}
            onWeightStepChange={handleWeightStepChange}
            onImportBackup={handleImportBackup}
            onClearSeedSessions={handleClearSeedSessions}
            onClearAllSeedData={handleClearAllSeedData}
            onRestoreSeedData={handleRestoreSeedData}
          />
        )}
      </main>

      <BottomNav
        activeTab={activeTab}
        hasActiveWorkout={state.activeWorkout !== null}
        theme={theme}
        onSelect={(tab) => {
          setActiveTab(tab)
          window.scrollTo({ top: 0, behavior: 'instant' })
        }}
      />

      <ExerciseEditorModal
        isOpen={exerciseModalOpen}
        exercise={editingExercise}
        onSave={handleSaveExercise}
        onDelete={handleDeleteExercise}
        onClose={() => {
          setExerciseModalOpen(false)
          setEditingExercise(null)
          setAddNewExerciseToActive(false)
        }}
      />

      <WorkoutSummaryModal summary={summary} onClose={() => setSummary(null)} />
    </div>
  )
}

export default App
