import { useMemo, useRef, useState } from 'react'
import {
  CheckCircle2,
  Contrast,
  Database,
  Download,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react'
import type {
  AppStateData,
  Exercise,
  SchematicId,
  TemplateExercise,
  WeightStep,
  WorkoutTemplate,
} from '../../types/workout'
import { exportBackupJson, hasSeedData, parseBackupJson } from '../../storage/db'
import { formatNumberDE } from '../../utils/stats'
import type { ThemeMode } from '../../utils/theme'
import { ExerciseSchematic } from '../schematics/ExerciseSchematic'
import { TemplateEditorModal } from './TemplateEditorModal'

type LibrarySection = 'templates' | 'exercises' | 'data'

interface LibraryTabProps {
  state: AppStateData
  theme: ThemeMode
  onThemeChange: (mode: ThemeMode) => void
  onEditExercise: (exercise: Exercise | null) => void
  onSaveTemplate: (data: { id?: string; name: string; exercises: TemplateExercise[] }) => void
  onDeleteTemplate: (id: string) => void
  onWeightStepChange: (step: WeightStep) => void
  onImportBackup: (data: AppStateData) => void
  onClearSeedSessions: () => void
  onClearAllSeedData: () => void
  onRestoreSeedData: () => void
}

const WEIGHT_STEPS: WeightStep[] = [1.25, 2.5, 5]

export function LibraryTab({
  state,
  theme,
  onThemeChange,
  onEditExercise,
  onSaveTemplate,
  onDeleteTemplate,
  onWeightStepChange,
  onImportBackup,
  onClearSeedSessions,
  onClearAllSeedData,
  onRestoreSeedData,
}: LibraryTabProps) {
  const [section, setSection] = useState<LibrarySection>('templates')
  const [search, setSearch] = useState('')
  const [editingTemplate, setEditingTemplate] = useState<WorkoutTemplate | null>(null)
  const [templateModalOpen, setTemplateModalOpen] = useState(false)
  const [statusMessage, setStatusMessage] = useState<{
    type: 'success' | 'error'
    text: string
  } | null>(null)
  const fileInputRef = useRef<HTMLInputElement | null>(null)

  const exerciseMap = useMemo(
    () => new Map(state.exercises.map((e) => [e.id, e])),
    [state.exercises]
  )

  const filteredExercises = useMemo(() => {
    const q = search.trim().toLowerCase()
    return state.exercises.filter((ex) => {
      if (!q) return true
      return (
        ex.name.toLowerCase().includes(q) ||
        (ex.note && ex.note.toLowerCase().includes(q))
      )
    })
  }, [state.exercises, search])

  const seedPresent = useMemo(() => hasSeedData(state), [state])
  const seedSessionCount = useMemo(
    () => state.sessions.filter((s) => s.isSeed).length,
    [state.sessions]
  )

  const handleExport = () => {
    const json = exportBackupJson(state)
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const dateStamp = new Date().toISOString().slice(0, 10)
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = `kraftlog-backup-${dateStamp}.json`
    document.body.appendChild(anchor)
    anchor.click()
    anchor.remove()
    URL.revokeObjectURL(url)
    setStatusMessage({
      type: 'success',
      text: `Backup exportiert (${state.sessions.length} Einheiten, ${state.exercises.length} Übungen).`,
    })
  }

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return

    try {
      const text = await file.text()
      const parsed = parseBackupJson(text)
      if (!parsed.ok) {
        setStatusMessage({ type: 'error', text: parsed.error })
        return
      }
      onImportBackup(parsed.data)
      setStatusMessage({
        type: 'success',
        text: `Backup importiert: ${parsed.counts.exercises} Übungen, ${parsed.counts.templates} Vorlagen, ${parsed.counts.sessions} Einheiten.`,
      })
    } catch {
      setStatusMessage({
        type: 'error',
        text: 'Datei konnte nicht gelesen werden.',
      })
    }
  }

  return (
    <div className="px-3 pt-safe pb-28">
      <header className="py-3">
        <h1 className="t-h1 text-2xl tracking-tight">Pläne &amp; Übungen</h1>
        <p style={{ color: 'var(--text-secondary)' }} className="mt-0.5 text-xs">
          Vorlagen, Bibliothek, Design &amp; lokales Backup
        </p>
      </header>

      {/* Sub-navigation Segmented Control */}
      <div
        role="tablist"
        aria-label="Bereich wählen"
        className="t-segment grid grid-cols-3 gap-1 p-1"
      >
        {(
          [
            { id: 'templates', label: 'Vorlagen' },
            { id: 'exercises', label: 'Übungen' },
            { id: 'data', label: 'Daten & Design' },
          ] as Array<{ id: LibrarySection; label: string }>
        ).map((tab) => {
          const active = section === tab.id
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              data-active={active ? 'true' : 'false'}
              onClick={() => setSection(tab.id)}
              className="pressable t-segment-btn flex h-10 items-center justify-center text-xs transition-colors"
            >
              {tab.label}
            </button>
          )
        })}
      </div>

      {/* SECTION 1: TEMPLATES */}
      {section === 'templates' && (
        <div className="mt-3 space-y-3">
          <button
            type="button"
            onClick={() => {
              setEditingTemplate(null)
              setTemplateModalOpen(true)
            }}
            className="pressable t-primary-btn flex h-12 w-full items-center justify-center gap-2 text-sm"
          >
            <Plus className="h-4.5 w-4.5" strokeWidth={2.6} />
            Neue Vorlage erstellen
          </button>

          {state.templates.length === 0 ? (
            <div
              style={{ color: 'var(--text-secondary)' }}
              className="t-card-dashed p-6 text-center text-sm"
            >
              Noch keine Trainingsvorlagen angelegt.
            </div>
          ) : (
            state.templates.map((tpl) => {
              const items = tpl.exercises
                .map((item) => ({
                  ...item,
                  exercise: exerciseMap.get(item.exerciseId),
                }))
                .filter(
                  (
                    item
                  ): item is { exerciseId: string; defaultSets: number; exercise: Exercise } =>
                    Boolean(item.exercise)
                )

              return (
                <div key={tpl.id} className="t-card p-3.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h2 className="t-title truncate text-base">{tpl.name}</h2>
                      <p
                        style={{ color: 'var(--text-muted)' }}
                        className="t-num mt-0.5 text-xs"
                      >
                        {items.length} {items.length === 1 ? 'Übung' : 'Übungen'} ·{' '}
                        {items.reduce((acc, i) => acc + i.defaultSets, 0)} Sätze gesamt
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingTemplate(tpl)
                        setTemplateModalOpen(true)
                      }}
                      aria-label={`${tpl.name} bearbeiten`}
                      className="pressable t-ctrl-btn flex h-11 w-11 shrink-0 items-center justify-center"
                    >
                      <Pencil className="h-4 w-4" strokeWidth={2.4} />
                    </button>
                  </div>

                  {items.length > 0 && (
                    <div className="t-divider-t mt-3 space-y-1.5 pt-2.5">
                      {items.map((item, idx) => (
                        <div
                          key={`${item.exerciseId}-${idx}`}
                          className="flex items-center justify-between gap-2 text-xs"
                        >
                          <div className="flex min-w-0 items-center gap-2">
                            <ExerciseSchematic
                              type={item.exercise.schematic as SchematicId}
                              size={24}
                            />
                            <span
                              style={{ color: 'var(--text-soft)' }}
                              className="truncate font-medium"
                            >
                              {item.exercise.name}
                            </span>
                          </div>
                          <span
                            style={{ color: 'var(--text-muted)' }}
                            className="t-num shrink-0"
                          >
                            {item.defaultSets} {item.defaultSets === 1 ? 'Satz' : 'Sätze'}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )
            })
          )}
        </div>
      )}

      {/* SECTION 2: EXERCISES */}
      {section === 'exercises' && (
        <div className="mt-3 space-y-2.5">
          <button
            type="button"
            onClick={() => onEditExercise(null)}
            className="pressable t-primary-btn flex h-12 w-full items-center justify-center gap-2 text-sm"
          >
            <Plus className="h-4.5 w-4.5" strokeWidth={2.6} />
            Neue Übung anlegen
          </button>

          <div className="relative flex items-center">
            <Search
              style={{ color: 'var(--text-muted)' }}
              className="pointer-events-none absolute left-3.5 h-4 w-4"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Übungen filtern..."
              className="t-input h-11 w-full pl-10 pr-3 text-sm"
            />
          </div>

          {filteredExercises.length === 0 ? (
            <div
              style={{ color: 'var(--text-secondary)' }}
              className="t-card-dashed p-6 text-center text-sm"
            >
              Keine Übungen gefunden.
            </div>
          ) : (
            <div className="space-y-2.5">
              {filteredExercises.map((ex) => (
                <button
                  key={ex.id}
                  type="button"
                  onClick={() => onEditExercise(ex)}
                  className="pressable t-card flex min-h-[60px] w-full items-center gap-3 p-2.5 text-left"
                >
                  <div className="t-icon-box flex h-11 w-11 shrink-0 items-center justify-center">
                    <ExerciseSchematic type={ex.schematic} size={38} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="t-title line-clamp-2 break-words text-sm leading-snug">
                      {ex.name}
                    </div>
                    <div
                      style={{ color: 'var(--text-muted)' }}
                      className="mt-0.5 truncate text-xs"
                    >
                      {ex.note || 'Keine Geräte-Notiz'}
                    </div>
                  </div>
                  <div
                    style={{ color: 'var(--text-muted)' }}
                    className="flex h-9 w-9 shrink-0 items-center justify-center"
                  >
                    <Pencil className="h-4 w-4" strokeWidth={2.3} />
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* SECTION 3: DESIGN, SETTINGS & DATA */}
      {section === 'data' && (
        <div className="mt-3 space-y-3.5">
          {statusMessage && (
            <div
              style={{
                borderColor:
                  statusMessage.type === 'success'
                    ? 'var(--accent-border)'
                    : 'var(--danger-border)',
                backgroundColor:
                  statusMessage.type === 'success'
                    ? 'var(--set-done-bg)'
                    : 'var(--danger-bg)',
                color:
                  statusMessage.type === 'success'
                    ? 'var(--text-primary)'
                    : 'var(--danger-text)',
                borderWidth: 'var(--bw-ctrl)',
                borderStyle: 'solid',
                borderRadius: 'var(--radius-md)',
              }}
              className="flex items-start gap-2.5 p-3 text-xs font-semibold"
            >
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={2.4} />
              <span>{statusMessage.text}</span>
            </div>
          )}

          {/* Theme Switcher: Design / Erscheinungsbild */}
          <section className="t-card p-4">
            <div className="flex items-center gap-2">
              <Contrast
                style={{ color: 'var(--accent)' }}
                className="h-4 w-4"
                strokeWidth={2.5}
              />
              <h2 className="t-title text-sm">Design / Erscheinungsbild</h2>
            </div>
            <p style={{ color: 'var(--text-muted)' }} className="mt-0.5 text-xs">
              Wechsle jederzeit zwischen dunklem Studio-Design und kontraststarkem Schwarz-Weiß
            </p>
            <div
              role="radiogroup"
              aria-label="Design-Theme wählen"
              className="t-segment mt-3 grid grid-cols-2 gap-1 p-1"
            >
              {(
                [
                  { id: 'dark', label: 'Dark' },
                  { id: 'brutal', label: 'Bold Mono' },
                ] as Array<{ id: ThemeMode; label: string }>
              ).map((option) => {
                const active = theme === option.id
                return (
                  <button
                    key={option.id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    data-active={active ? 'true' : 'false'}
                    onClick={() => onThemeChange(option.id)}
                    className="pressable t-segment-btn flex h-11 items-center justify-center text-sm transition-colors"
                  >
                    {option.label}
                  </button>
                )
              })}
            </div>
          </section>

          {/* Weight Step Preference */}
          <section className="t-card p-4">
            <h2 className="t-title text-sm">Standard-Gewichtsschritt</h2>
            <p style={{ color: 'var(--text-muted)' }} className="mt-0.5 text-xs">
              Schrittweite für die − / + Buttons im Training
            </p>
            <div className="mt-3 grid grid-cols-3 gap-2">
              {WEIGHT_STEPS.map((step) => {
                const active = state.settings.weightStep === step
                return (
                  <button
                    key={step}
                    type="button"
                    onClick={() => onWeightStepChange(step)}
                    style={{
                      borderColor: active ? 'var(--accent)' : 'var(--border-subtle)',
                      backgroundColor: active
                        ? 'var(--accent-soft)'
                        : 'var(--bg-surface-inset)',
                      color: active ? 'var(--accent-soft-ink)' : 'var(--text-secondary)',
                      borderWidth: 'var(--bw-ctrl)',
                      borderStyle: 'solid',
                      borderRadius: 'var(--radius-md)',
                    }}
                    className="pressable t-num flex h-11 items-center justify-center text-sm transition-colors"
                  >
                    ±{formatNumberDE(step, 2)} kg
                  </button>
                )
              })}
            </div>
          </section>

          {/* Local Storage Overview & JSON Backup */}
          <section className="t-card p-4">
            <div className="flex items-center gap-2">
              <Database
                style={{ color: 'var(--accent)' }}
                className="h-4 w-4"
                strokeWidth={2.5}
              />
              <h2 className="t-title text-sm">Lokales Backup (JSON)</h2>
            </div>
            <p style={{ color: 'var(--text-muted)' }} className="mt-1 text-xs">
              Alle Daten liegen 100 % offline auf diesem Gerät. Exportiere jederzeit eine
              JSON-Sicherung oder stelle ein Backup wieder her.
            </p>

            <div className="mt-3 grid grid-cols-3 gap-2 text-center">
              <div className="t-inset py-2.5">
                <div
                  style={{ color: 'var(--text-primary)' }}
                  className="t-num text-base"
                >
                  {state.sessions.length}
                </div>
                <div className="t-label text-[11px] uppercase">Einheiten</div>
              </div>
              <div className="t-inset py-2.5">
                <div
                  style={{ color: 'var(--text-primary)' }}
                  className="t-num text-base"
                >
                  {state.templates.length}
                </div>
                <div className="t-label text-[11px] uppercase">Vorlagen</div>
              </div>
              <div className="t-inset py-2.5">
                <div
                  style={{ color: 'var(--text-primary)' }}
                  className="t-num text-base"
                >
                  {state.exercises.length}
                </div>
                <div className="t-label text-[11px] uppercase">Übungen</div>
              </div>
            </div>

            <div className="mt-3 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={handleExport}
                className="pressable t-secondary-btn flex h-12 items-center justify-center gap-2 text-sm"
              >
                <Download
                  style={{ color: 'var(--accent)' }}
                  className="h-4 w-4"
                  strokeWidth={2.5}
                />
                JSON Export
              </button>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="pressable t-secondary-btn flex h-12 items-center justify-center gap-2 text-sm"
              >
                <Upload
                  style={{ color: 'var(--accent)' }}
                  className="h-4 w-4"
                  strokeWidth={2.5}
                />
                JSON Import
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/json,.json"
                onChange={handleImportFile}
                className="hidden"
              />
            </div>
          </section>

          {/* Seed Data Management */}
          <section className="t-card p-4">
            <div className="flex items-center gap-2">
              <Sparkles
                style={{ color: 'var(--text-secondary)' }}
                className="h-4 w-4"
                strokeWidth={2.4}
              />
              <h2 className="t-title text-sm">Beispieldaten</h2>
            </div>

            {seedPresent ? (
              <>
                <p style={{ color: 'var(--text-muted)' }} className="mt-1 text-xs">
                  Du kannst die mitgelieferten Beispieldaten mit einem Klick entfernen, sobald
                  du mit deinen eigenen Trainings startest.
                </p>
                <div className="mt-3 space-y-2">
                  {seedSessionCount > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        onClearSeedSessions()
                        setStatusMessage({
                          type: 'success',
                          text: 'Beispiel-Einheiten entfernt. Übungen und Vorlagen bleiben erhalten.',
                        })
                      }}
                      className="pressable t-secondary-btn flex h-11 w-full items-center justify-center gap-2 text-xs"
                    >
                      <Trash2 className="h-3.5 w-3.5" strokeWidth={2.4} />
                      Nur Beispiel-Einheiten löschen ({seedSessionCount})
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      onClearAllSeedData()
                      setStatusMessage({
                        type: 'success',
                        text: 'Alle Beispieldaten wurden gelöscht.',
                      })
                    }}
                    className="pressable t-danger-btn flex h-11 w-full items-center justify-center gap-2 text-xs font-bold"
                  >
                    <Trash2 className="h-3.5 w-3.5" strokeWidth={2.4} />
                    Alle Beispieldaten löschen
                  </button>
                </div>
              </>
            ) : (
              <>
                <p style={{ color: 'var(--text-muted)' }} className="mt-1 text-xs">
                  Keine Beispieldaten aktiv. Du arbeitest mit deinen eigenen Trainingsdaten.
                </p>
                {state.sessions.length === 0 && state.exercises.length === 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      onRestoreSeedData()
                      setStatusMessage({
                        type: 'success',
                        text: 'Standard-Übungen, Vorlagen und Beispiel-Einheiten geladen.',
                      })
                    }}
                    className="pressable t-secondary-btn mt-3 flex h-11 w-full items-center justify-center gap-2 text-xs"
                  >
                    <RotateCcw className="h-3.5 w-3.5" strokeWidth={2.4} />
                    Beispieldaten wiederherstellen
                  </button>
                )}
              </>
            )}
          </section>
        </div>
      )}

      <TemplateEditorModal
        isOpen={templateModalOpen}
        template={editingTemplate}
        exercises={state.exercises}
        onSave={(payload) => {
          onSaveTemplate(payload)
          setTemplateModalOpen(false)
          setEditingTemplate(null)
        }}
        onDelete={(id) => {
          onDeleteTemplate(id)
          setTemplateModalOpen(false)
          setEditingTemplate(null)
        }}
        onClose={() => {
          setTemplateModalOpen(false)
          setEditingTemplate(null)
        }}
      />
    </div>
  )
}
