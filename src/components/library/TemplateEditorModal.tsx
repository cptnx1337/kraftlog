import { useMemo, useState } from 'react'
import { ArrowDown, ArrowUp, Minus, Plus, Trash2, X } from 'lucide-react'
import type { Exercise, TemplateExercise, WorkoutTemplate } from '../../types/workout'
import { ExerciseSchematic } from '../schematics/ExerciseSchematic'
import { ExercisePickerSheet } from '../training/ExercisePickerSheet'

interface TemplateEditorModalProps {
  isOpen: boolean
  template: WorkoutTemplate | null
  exercises: Exercise[]
  onSave: (data: { id?: string; name: string; exercises: TemplateExercise[] }) => void
  onDelete?: (id: string) => void
  onClose: () => void
}

function TemplateEditorForm({
  template,
  exercises,
  onSave,
  onDelete,
  onClose,
}: Omit<TemplateEditorModalProps, 'isOpen'>) {
  const [name, setName] = useState(template?.name ?? '')
  const [items, setItems] = useState<TemplateExercise[]>(
    () => template?.exercises.map((item) => ({ ...item })) ?? []
  )
  const [pickerOpen, setPickerOpen] = useState(false)

  const exerciseMap = useMemo(
    () => new Map(exercises.map((e) => [e.id, e])),
    [exercises]
  )

  const canSave = name.trim().length > 0 && items.length > 0

  const handleAddExercise = (exerciseId: string) => {
    setItems((prev) => [...prev, { exerciseId, defaultSets: 3 }])
    setPickerOpen(false)
  }

  const handleMove = (index: number, delta: -1 | 1) => {
    setItems((prev) => {
      const target = index + delta
      if (target < 0 || target >= prev.length) return prev
      const next = [...prev]
      const [moved] = next.splice(index, 1)
      next.splice(target, 0, moved)
      return next
    })
  }

  const handleAdjustSets = (index: number, delta: number) => {
    setItems((prev) =>
      prev.map((item, i) =>
        i === index
          ? { ...item, defaultSets: Math.min(12, Math.max(1, item.defaultSets + delta)) }
          : item
      )
    )
  }

  const handleRemove = (index: number) => {
    setItems((prev) => prev.filter((_, i) => i !== index))
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!canSave) return
    onSave({
      id: template?.id,
      name: name.trim(),
      exercises: items,
    })
  }

  return (
    <div
      style={{ backgroundColor: 'var(--bg-backdrop)' }}
      className="fixed inset-0 z-50 flex items-end justify-center backdrop-blur-xs sm:items-center"
      onClick={onClose}
    >
      <form
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
        className="animate-enter t-sheet flex max-h-[90dvh] w-full max-w-md flex-col sm:t-modal"
      >
        <div className="t-divider-b flex items-center justify-between px-4 py-3.5">
          <h2 className="t-title text-base tracking-tight">
            {template ? 'Vorlage bearbeiten' : 'Neue Trainingsvorlage'}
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
            <label htmlFor="tpl-name" className="t-label block text-xs uppercase">
              Name der Vorlage
            </label>
            <input
              id="tpl-name"
              type="text"
              required
              autoFocus
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="z. B. Oberkörper, Push, Ganzkörper"
              className="t-input mt-1.5 h-12 w-full px-3.5 text-sm font-medium"
            />
          </div>

          <div>
            <div className="mb-2 flex items-center justify-between">
              <span className="t-label text-xs uppercase">
                Übungen &amp; Standard-Sätze ({items.length})
              </span>
            </div>

            {items.length === 0 ? (
              <div
                style={{ color: 'var(--text-muted)' }}
                className="t-card-dashed py-6 text-center text-xs"
              >
                Füge mindestens eine Übung zur Vorlage hinzu.
              </div>
            ) : (
              <div className="space-y-2">
                {items.map((item, idx) => {
                  const ex = exerciseMap.get(item.exerciseId)
                  if (!ex) return null
                  return (
                    <div key={`${item.exerciseId}-${idx}`} className="t-inset p-2.5">
                      <div className="flex items-center gap-2.5">
                        <div className="t-icon-box-sm flex h-10 w-10 shrink-0 items-center justify-center">
                          <ExerciseSchematic type={ex.schematic} size={34} />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="t-title line-clamp-2 break-words text-sm leading-snug">
                            {ex.name}
                          </div>
                          {ex.note && (
                            <div
                              style={{ color: 'var(--text-muted)' }}
                              className="truncate text-[11px]"
                            >
                              {ex.note}
                            </div>
                          )}
                        </div>
                        <div className="flex shrink-0 items-center gap-0.5">
                          <button
                            type="button"
                            disabled={idx === 0}
                            onClick={() => handleMove(idx, -1)}
                            aria-label="Nach oben"
                            style={{ color: 'var(--text-muted)' }}
                            className="pressable flex h-9 w-8 items-center justify-center disabled:opacity-25"
                          >
                            <ArrowUp className="h-4 w-4" strokeWidth={2.4} />
                          </button>
                          <button
                            type="button"
                            disabled={idx === items.length - 1}
                            onClick={() => handleMove(idx, 1)}
                            aria-label="Nach unten"
                            style={{ color: 'var(--text-muted)' }}
                            className="pressable flex h-9 w-8 items-center justify-center disabled:opacity-25"
                          >
                            <ArrowDown className="h-4 w-4" strokeWidth={2.4} />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleRemove(idx)}
                            aria-label="Entfernen"
                            style={{ color: 'var(--text-muted)' }}
                            className="pressable flex h-9 w-8 items-center justify-center hover:text-red-400"
                          >
                            <Trash2 className="h-4 w-4" strokeWidth={2.3} />
                          </button>
                        </div>
                      </div>

                      <div className="t-divider-t mt-2 flex items-center justify-between pt-2">
                        <span
                          style={{ color: 'var(--text-secondary)' }}
                          className="text-xs font-semibold"
                        >
                          Standard-Sätze
                        </span>
                        <div className="t-stepper flex items-center overflow-hidden">
                          <button
                            type="button"
                            onClick={() => handleAdjustSets(idx, -1)}
                            aria-label="Weniger Sätze"
                            style={{ color: 'var(--text-secondary)' }}
                            className="pressable t-stepper-btn-l flex h-9 w-9 items-center justify-center"
                          >
                            <Minus className="h-3.5 w-3.5" strokeWidth={2.5} />
                          </button>
                          <span
                            style={{ color: 'var(--text-primary)' }}
                            className="t-num w-8 text-center text-sm"
                          >
                            {item.defaultSets}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleAdjustSets(idx, 1)}
                            aria-label="Mehr Sätze"
                            style={{ color: 'var(--text-secondary)' }}
                            className="pressable t-stepper-btn-r flex h-9 w-9 items-center justify-center"
                          >
                            <Plus className="h-3.5 w-3.5" strokeWidth={2.5} />
                          </button>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}

            <button
              type="button"
              onClick={() => setPickerOpen(true)}
              style={{ color: 'var(--accent)' }}
              className="pressable t-card-dashed mt-2.5 flex h-11 w-full items-center justify-center gap-1.5 text-xs font-bold"
            >
              <Plus className="h-4 w-4" strokeWidth={2.5} />
              Übung hinzufügen
            </button>
          </div>
        </div>

        <div className="t-divider-t flex items-center gap-2 px-4 py-3 pb-safe">
          {template && onDelete && (
            <button
              type="button"
              onClick={() => onDelete(template.id)}
              aria-label="Vorlage löschen"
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
            {template ? 'Vorlage speichern' : 'Vorlage erstellen'}
          </button>
        </div>
      </form>

      <ExercisePickerSheet
        isOpen={pickerOpen}
        exercises={exercises}
        excludeIds={new Set(items.map((i) => i.exerciseId))}
        title="Übung zur Vorlage hinzufügen"
        onSelect={handleAddExercise}
        onClose={() => setPickerOpen(false)}
      />
    </div>
  )
}

export function TemplateEditorModal({
  isOpen,
  template,
  exercises,
  onSave,
  onDelete,
  onClose,
}: TemplateEditorModalProps) {
  if (!isOpen) return null
  return (
    <TemplateEditorForm
      key={template?.id ?? 'new-template'}
      template={template}
      exercises={exercises}
      onSave={onSave}
      onDelete={onDelete}
      onClose={onClose}
    />
  )
}
