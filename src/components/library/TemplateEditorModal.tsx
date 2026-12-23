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
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 backdrop-blur-xs sm:items-center"
      onClick={onClose}
    >
      <form
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
        className="animate-enter flex max-h-[90dvh] w-full max-w-md flex-col rounded-t-2xl border-t border-x border-white/[0.09] bg-[#151921] sm:rounded-2xl sm:border"
      >
        <div className="flex items-center justify-between border-b border-white/[0.07] px-4 py-3.5">
          <h2 className="text-base font-semibold tracking-tight text-[#F3F5F8]">
            {template ? 'Vorlage bearbeiten' : 'Neue Trainingsvorlage'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Schließen"
            className="pressable flex h-11 w-11 items-center justify-center rounded-xl text-[#98A3B6] hover:bg-white/[0.06] hover:text-[#F3F5F8]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto px-4 py-4">
          <div>
            <label htmlFor="tpl-name" className="block text-xs font-medium text-[#98A3B6]">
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
              className="mt-1.5 h-12 w-full rounded-xl border border-white/[0.09] bg-[#10141B] px-3.5 text-sm text-[#F3F5F8] placeholder-[#657187] outline-none focus:border-[#2DD4BF]/60"
            />
          </div>

          <div>
            <div className="mb-2 flex items-center justify-between">
              <span className="text-xs font-medium text-[#98A3B6]">
                Übungen &amp; Standard-Sätze ({items.length})
              </span>
            </div>

            {items.length === 0 ? (
              <div className="rounded-xl border border-dashed border-white/[0.1] bg-[#10141B] py-6 text-center text-xs text-[#657187]">
                Füge mindestens eine Übung zur Vorlage hinzu.
              </div>
            ) : (
              <div className="space-y-2">
                {items.map((item, idx) => {
                  const ex = exerciseMap.get(item.exerciseId)
                  if (!ex) return null
                  return (
                    <div
                      key={`${item.exerciseId}-${idx}`}
                      className="rounded-xl border border-white/[0.06] bg-[#10141B] p-2.5"
                    >
                      <div className="flex items-center gap-2.5">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-white/[0.06] bg-[#151921]">
                          <ExerciseSchematic type={ex.schematic} size={34} />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="truncate text-sm font-medium text-[#F3F5F8]">
                            {ex.name}
                          </div>
                          {ex.note && (
                            <div className="truncate text-[11px] text-[#657187]">{ex.note}</div>
                          )}
                        </div>
                        <div className="flex shrink-0 items-center gap-0.5">
                          <button
                            type="button"
                            disabled={idx === 0}
                            onClick={() => handleMove(idx, -1)}
                            aria-label="Nach oben"
                            className="pressable flex h-9 w-8 items-center justify-center rounded-lg text-[#657187] hover:text-[#F3F5F8] disabled:opacity-25"
                          >
                            <ArrowUp className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            disabled={idx === items.length - 1}
                            onClick={() => handleMove(idx, 1)}
                            aria-label="Nach unten"
                            className="pressable flex h-9 w-8 items-center justify-center rounded-lg text-[#657187] hover:text-[#F3F5F8] disabled:opacity-25"
                          >
                            <ArrowDown className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleRemove(idx)}
                            aria-label="Entfernen"
                            className="pressable flex h-9 w-8 items-center justify-center rounded-lg text-[#657187] hover:text-red-400"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>

                      <div className="mt-2 flex items-center justify-between border-t border-white/[0.05] pt-2">
                        <span className="text-xs text-[#98A3B6]">Standard-Sätze</span>
                        <div className="flex items-center gap-1 rounded-lg border border-white/[0.07] bg-[#151921]">
                          <button
                            type="button"
                            onClick={() => handleAdjustSets(idx, -1)}
                            aria-label="Weniger Sätze"
                            className="pressable flex h-9 w-9 items-center justify-center text-[#98A3B6] hover:text-[#F3F5F8]"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="w-7 text-center text-sm font-semibold text-[#F3F5F8] tabular-nums">
                            {item.defaultSets}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleAdjustSets(idx, 1)}
                            aria-label="Mehr Sätze"
                            className="pressable flex h-9 w-9 items-center justify-center text-[#98A3B6] hover:text-[#F3F5F8]"
                          >
                            <Plus className="h-3.5 w-3.5" />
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
              className="pressable mt-2.5 flex h-11 w-full items-center justify-center gap-1.5 rounded-xl border border-dashed border-white/[0.15] text-xs font-semibold text-[#2DD4BF] hover:bg-[#2DD4BF]/[0.06]"
            >
              <Plus className="h-4 w-4" />
              Übung hinzufügen
            </button>
          </div>
        </div>

        <div className="flex items-center gap-2 border-t border-white/[0.07] px-4 py-3 pb-safe">
          {template && onDelete && (
            <button
              type="button"
              onClick={() => onDelete(template.id)}
              aria-label="Vorlage löschen"
              className="pressable flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-red-500/25 bg-red-500/10 text-red-400 hover:bg-red-500/20"
            >
              <Trash2 className="h-4.5 w-4.5" />
            </button>
          )}
          <button
            type="submit"
            disabled={!canSave}
            className="pressable flex h-12 flex-1 items-center justify-center rounded-xl bg-[#2DD4BF] text-sm font-semibold text-[#061311] hover:bg-[#24C4AF] disabled:opacity-40"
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
