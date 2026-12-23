import { useState } from 'react'
import { Trash2, X } from 'lucide-react'
import type { Exercise, SchematicId } from '../../types/workout'
import { ExerciseSchematic } from '../schematics/ExerciseSchematic'
import { SCHEMATIC_LIBRARY } from '../schematics/schematicCatalog'

interface ExerciseEditorModalProps {
  isOpen: boolean
  exercise: Exercise | null
  onSave: (data: { id?: string; name: string; schematic: SchematicId; note?: string }) => void
  onDelete?: (id: string) => void
  onClose: () => void
}

function ExerciseEditorForm({
  exercise,
  onSave,
  onDelete,
  onClose,
}: Omit<ExerciseEditorModalProps, 'isOpen'>) {
  const [name, setName] = useState(exercise?.name ?? '')
  const [note, setNote] = useState(exercise?.note ?? '')
  const [schematic, setSchematic] = useState<SchematicId>(
    exercise?.schematic ?? 'bench_press'
  )

  const canSave = name.trim().length > 0

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!canSave) return
    onSave({
      id: exercise?.id,
      name: name.trim(),
      schematic,
      note: note.trim() || undefined,
    })
  }

  return (
    <div
      style={{ backgroundColor: 'var(--bg-backdrop)' }}
      className="fixed inset-0 z-50 flex items-end justify-center backdrop-blur-xs sm:items-center"
      onClick={onClose}
    >
      <form
        role="dialog"
        aria-modal="true"
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
        className="animate-enter t-sheet flex max-h-[90dvh] w-full max-w-md flex-col sm:t-modal"
      >
        <div className="t-divider-b flex items-center justify-between px-4 py-3.5">
          <h2 className="t-title text-base tracking-tight">
            {exercise ? 'Übung bearbeiten' : 'Neue Übung'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Schließen"
            className="pressable t-ctrl-btn flex h-11 w-11 items-center justify-center"
          >
            <X className="h-5 w-5" strokeWidth={2.5} />
          </button>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto px-4 py-4">
          <div>
            <label htmlFor="ex-name" className="t-label block text-xs uppercase">
              Name der Übung
            </label>
            <input
              id="ex-name"
              type="text"
              required
              autoFocus
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="z. B. Bankdrücken, Latzug, Beinpresse"
              className="t-input mt-1.5 h-12 w-full px-3.5 text-sm font-medium"
            />
          </div>

          <div>
            <label htmlFor="ex-note" className="t-label block text-xs uppercase">
              Geräte- / Setup-Notiz (optional)
            </label>
            <input
              id="ex-note"
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="z. B. Sitzstufe 4, enger Griff"
              className="t-input mt-1.5 h-12 w-full px-3.5 text-sm font-medium"
            />
          </div>

          <div>
            <div className="mb-2 flex items-center justify-between gap-2">
              <span className="t-label shrink-0 text-xs uppercase">Schema</span>
              <span
                style={{ color: 'var(--accent)' }}
                className="truncate text-xs font-bold"
              >
                {SCHEMATIC_LIBRARY.find((s) => s.id === schematic)?.label}
              </span>
            </div>
            <div className="grid grid-cols-4 gap-2">
              {SCHEMATIC_LIBRARY.map((item) => {
                const selected = item.id === schematic
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSchematic(item.id)}
                    title={item.label}
                    style={{
                      borderColor: selected ? 'var(--accent)' : 'var(--border-subtle)',
                      backgroundColor: selected
                        ? 'var(--set-done-bg)'
                        : 'var(--bg-surface-inset)',
                      borderWidth: selected ? 'var(--bw-card)' : 'var(--bw-ctrl)',
                      borderStyle: 'solid',
                      borderRadius: 'var(--radius-md)',
                      boxShadow: selected ? 'var(--shadow-sm)' : 'none',
                    }}
                    className="pressable flex flex-col items-center justify-center p-2 transition-colors"
                  >
                    <ExerciseSchematic type={item.id} size={42} />
                    <span
                      style={{ color: selected ? 'var(--text-primary)' : 'var(--text-secondary)' }}
                      className="mt-1 w-full truncate text-center text-[10px] font-bold"
                    >
                      {item.shortLabel}
                    </span>
                  </button>
                )
              })}
            </div>
          </div>
        </div>

        <div className="t-divider-t flex items-center gap-2 px-4 py-3 pb-safe">
          {exercise && onDelete && (
            <button
              type="button"
              onClick={() => onDelete(exercise.id)}
              aria-label="Übung löschen"
              className="pressable t-danger-btn flex h-12 w-12 shrink-0 items-center justify-center"
            >
              <Trash2 className="h-4.5 w-4.5" strokeWidth={2.4} />
            </button>
          )}
          <button
            type="submit"
            disabled={!canSave}
            className="pressable t-primary-btn flex h-12 flex-1 items-center justify-center text-sm disabled:opacity-40"
          >
            {exercise ? 'Änderungen speichern' : 'Übung anlegen'}
          </button>
        </div>
      </form>
    </div>
  )
}

export function ExerciseEditorModal({
  isOpen,
  exercise,
  onSave,
  onDelete,
  onClose,
}: ExerciseEditorModalProps) {
  if (!isOpen) return null
  return (
    <ExerciseEditorForm
      key={exercise?.id ?? 'new-exercise'}
      exercise={exercise}
      onSave={onSave}
      onDelete={onDelete}
      onClose={onClose}
    />
  )
}
