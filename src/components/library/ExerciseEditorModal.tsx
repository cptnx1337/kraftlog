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
            {exercise ? 'Übung bearbeiten' : 'Neue Übung'}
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
            <label htmlFor="ex-name" className="block text-xs font-medium text-[#98A3B6]">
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
              className="mt-1.5 h-12 w-full rounded-xl border border-white/[0.09] bg-[#10141B] px-3.5 text-sm text-[#F3F5F8] placeholder-[#657187] outline-none focus:border-[#2DD4BF]/60"
            />
          </div>

          <div>
            <label htmlFor="ex-note" className="block text-xs font-medium text-[#98A3B6]">
              Geräte- / Setup-Notiz (optional)
            </label>
            <input
              id="ex-note"
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="z. B. Sitzstufe 4, enger Griff"
              className="mt-1.5 h-12 w-full rounded-xl border border-white/[0.09] bg-[#10141B] px-3.5 text-sm text-[#F3F5F8] placeholder-[#657187] outline-none focus:border-[#2DD4BF]/60"
            />
          </div>

          <div>
            <div className="mb-2 flex items-center justify-between">
              <span className="text-xs font-medium text-[#98A3B6]">
                Schematische Darstellung
              </span>
              <span className="text-xs text-[#2DD4BF]">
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
                    className={`pressable flex flex-col items-center justify-center rounded-xl border p-2 transition-colors ${
                      selected
                        ? 'border-[#2DD4BF] bg-[#2DD4BF]/12'
                        : 'border-white/[0.06] bg-[#10141B] hover:border-white/[0.15]'
                    }`}
                  >
                    <ExerciseSchematic type={item.id} size={42} />
                    <span className="mt-1 w-full truncate text-center text-[10px] font-medium text-[#98A3B6]">
                      {item.shortLabel}
                    </span>
                  </button>
                )
              })}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 border-t border-white/[0.07] px-4 py-3 pb-safe">
          {exercise && onDelete && (
            <button
              type="button"
              onClick={() => onDelete(exercise.id)}
              aria-label="Übung löschen"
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
