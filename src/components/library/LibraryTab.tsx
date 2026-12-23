import { useMemo, useRef, useState } from 'react'
import {
  CheckCircle2,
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
import { ExerciseSchematic } from '../schematics/ExerciseSchematic'
import { TemplateEditorModal } from './TemplateEditorModal'

type LibrarySection = 'templates' | 'exercises' | 'data'

interface LibraryTabProps {
  state: AppStateData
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
        <h1 className="text-2xl font-bold tracking-tight text-[#F3F5F8]">
          Pläne &amp; Übungen
        </h1>
        <p className="mt-0.5 text-xs text-[#98A3B6]">
          Vorlagen, Bibliothek &amp; lokales Backup
        </p>
      </header>

      {/* Sub-navigation Segmented Control */}
      <div
        role="tablist"
        aria-label="Bereich wählen"
        className="grid grid-cols-3 gap-1 rounded-xl border border-white/[0.07] bg-[#10141B] p-1"
      >
        {(
          [
            { id: 'templates', label: 'Vorlagen' },
            { id: 'exercises', label: 'Übungen' },
            { id: 'data', label: 'Daten' },
          ] as Array<{ id: LibrarySection; label: string }>
        ).map((tab) => {
          const active = section === tab.id
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setSection(tab.id)}
              className={`pressable flex h-10 items-center justify-center rounded-lg text-xs font-semibold transition-colors ${
                active
                  ? 'bg-[#1B222E] text-[#2DD4BF]'
                  : 'text-[#657187] hover:text-[#98A3B6]'
              }`}
            >
              {tab.label}
            </button>
          )
        })}
      </div>

      {/* SECTION 1: TEMPLATES */}
      {section === 'templates' && (
        <div className="mt-3 space-y-2.5">
          <button
            type="button"
            onClick={() => {
              setEditingTemplate(null)
              setTemplateModalOpen(true)
            }}
            className="pressable flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#2DD4BF] text-sm font-semibold text-[#061311] hover:bg-[#24C4AF]"
          >
            <Plus className="h-4.5 w-4.5" strokeWidth={2.5} />
            Neue Vorlage erstellen
          </button>

          {state.templates.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-white/[0.1] bg-[#151921] p-6 text-center text-sm text-[#98A3B6]">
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
                <div
                  key={tpl.id}
                  className="rounded-2xl border border-white/[0.07] bg-[#151921] p-3.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h2 className="truncate text-base font-semibold text-[#F3F5F8]">
                        {tpl.name}
                      </h2>
                      <p className="mt-0.5 text-xs text-[#657187] tabular-nums">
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
                      className="pressable flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/[0.07] bg-[#10141B] text-[#98A3B6] hover:border-white/[0.16] hover:text-[#F3F5F8]"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                  </div>

                  {items.length > 0 && (
                    <div className="mt-3 space-y-1.5 border-t border-white/[0.06] pt-2.5">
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
                            <span className="truncate text-[#D5DCE8]">
                              {item.exercise.name}
                            </span>
                          </div>
                          <span className="shrink-0 font-medium text-[#657187] tabular-nums">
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
            className="pressable flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#2DD4BF] text-sm font-semibold text-[#061311] hover:bg-[#24C4AF]"
          >
            <Plus className="h-4.5 w-4.5" strokeWidth={2.5} />
            Neue Übung anlegen
          </button>

          <div className="relative flex items-center">
            <Search className="pointer-events-none absolute left-3.5 h-4 w-4 text-[#657187]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Übungen filtern..."
              className="h-11 w-full rounded-xl border border-white/[0.08] bg-[#151921] pl-10 pr-3 text-sm text-[#F3F5F8] placeholder-[#657187] outline-none focus:border-[#2DD4BF]/50"
            />
          </div>

          {filteredExercises.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-white/[0.1] bg-[#151921] p-6 text-center text-sm text-[#98A3B6]">
              Keine Übungen gefunden.
            </div>
          ) : (
            <div className="space-y-2">
              {filteredExercises.map((ex) => (
                <button
                  key={ex.id}
                  type="button"
                  onClick={() => onEditExercise(ex)}
                  className="pressable flex min-h-[60px] w-full items-center gap-3 rounded-xl border border-white/[0.07] bg-[#151921] p-2.5 text-left hover:border-white/[0.16]"
                >
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/[0.06] bg-[#10141B]">
                    <ExerciseSchematic type={ex.schematic} size={38} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-semibold text-[#F3F5F8]">
                      {ex.name}
                    </div>
                    <div className="mt-0.5 truncate text-xs text-[#657187]">
                      {ex.note || 'Keine Geräte-Notiz'}
                    </div>
                  </div>
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-[#657187]">
                    <Pencil className="h-4 w-4" />
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* SECTION 3: DATA, BACKUP & SETTINGS */}
      {section === 'data' && (
        <div className="mt-3 space-y-3">
          {statusMessage && (
            <div
              className={`flex items-start gap-2.5 rounded-xl border p-3 text-xs ${
                statusMessage.type === 'success'
                  ? 'border-[#2DD4BF]/30 bg-[#2DD4BF]/10 text-[#D9FBF5]'
                  : 'border-red-500/30 bg-red-500/10 text-red-300'
              }`}
            >
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{statusMessage.text}</span>
            </div>
          )}

          {/* Weight Step Preference */}
          <section className="rounded-2xl border border-white/[0.07] bg-[#151921] p-4">
            <h2 className="text-sm font-semibold text-[#F3F5F8]">Standard-Gewichtsschritt</h2>
            <p className="mt-0.5 text-xs text-[#657187]">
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
                    className={`pressable flex h-11 items-center justify-center rounded-xl border text-sm font-semibold tabular-nums transition-colors ${
                      active
                        ? 'border-[#2DD4BF] bg-[#2DD4BF]/14 text-[#2DD4BF]'
                        : 'border-white/[0.07] bg-[#10141B] text-[#98A3B6] hover:text-[#F3F5F8]'
                    }`}
                  >
                    ±{formatNumberDE(step, 2)} kg
                  </button>
                )
              })}
            </div>
          </section>

          {/* Local Storage Overview & JSON Backup */}
          <section className="rounded-2xl border border-white/[0.07] bg-[#151921] p-4">
            <div className="flex items-center gap-2">
              <Database className="h-4 w-4 text-[#2DD4BF]" />
              <h2 className="text-sm font-semibold text-[#F3F5F8]">
                Lokales Backup (JSON)
              </h2>
            </div>
            <p className="mt-1 text-xs text-[#657187]">
              Alle Daten liegen 100 % offline auf diesem Gerät. Exportiere jederzeit eine
              JSON-Sicherung oder stelle ein Backup wieder her.
            </p>

            <div className="mt-3 grid grid-cols-3 gap-2 text-center">
              <div className="rounded-xl border border-white/[0.06] bg-[#10141B] py-2.5">
                <div className="text-base font-semibold text-[#F3F5F8] tabular-nums">
                  {state.sessions.length}
                </div>
                <div className="text-[11px] text-[#657187]">Einheiten</div>
              </div>
              <div className="rounded-xl border border-white/[0.06] bg-[#10141B] py-2.5">
                <div className="text-base font-semibold text-[#F3F5F8] tabular-nums">
                  {state.templates.length}
                </div>
                <div className="text-[11px] text-[#657187]">Vorlagen</div>
              </div>
              <div className="rounded-xl border border-white/[0.06] bg-[#10141B] py-2.5">
                <div className="text-base font-semibold text-[#F3F5F8] tabular-nums">
                  {state.exercises.length}
                </div>
                <div className="text-[11px] text-[#657187]">Übungen</div>
              </div>
            </div>

            <div className="mt-3 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={handleExport}
                className="pressable flex h-12 items-center justify-center gap-2 rounded-xl border border-white/[0.1] bg-[#1B212C] text-sm font-medium text-[#F3F5F8] hover:border-[#2DD4BF]/40"
              >
                <Download className="h-4 w-4 text-[#2DD4BF]" />
                JSON Export
              </button>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="pressable flex h-12 items-center justify-center gap-2 rounded-xl border border-white/[0.1] bg-[#1B212C] text-sm font-medium text-[#F3F5F8] hover:border-[#2DD4BF]/40"
              >
                <Upload className="h-4 w-4 text-[#2DD4BF]" />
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
          <section className="rounded-2xl border border-white/[0.07] bg-[#151921] p-4">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-[#98A3B6]" />
              <h2 className="text-sm font-semibold text-[#F3F5F8]">Beispieldaten</h2>
            </div>

            {seedPresent ? (
              <>
                <p className="mt-1 text-xs text-[#657187]">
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
                      className="pressable flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-white/[0.09] bg-[#10141B] text-xs font-semibold text-[#F3F5F8] hover:border-white/[0.18]"
                    >
                      <Trash2 className="h-3.5 w-3.5 text-[#98A3B6]" />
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
                    className="pressable flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-red-500/25 bg-red-500/10 text-xs font-semibold text-red-300 hover:bg-red-500/20"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Alle Beispieldaten löschen
                  </button>
                </div>
              </>
            ) : (
              <>
                <p className="mt-1 text-xs text-[#657187]">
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
                    className="pressable mt-3 flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-white/[0.09] bg-[#10141B] text-xs font-semibold text-[#98A3B6] hover:text-[#F3F5F8]"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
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
