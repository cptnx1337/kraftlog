import { useMemo, useState } from 'react'
import { Plus, Search, X } from 'lucide-react'
import type { Exercise } from '../../types/workout'
import { ExerciseSchematic } from '../schematics/ExerciseSchematic'

interface ExercisePickerSheetProps {
  isOpen: boolean
  exercises: Exercise[]
  excludeIds?: Set<string>
  title?: string
  onSelect: (exerciseId: string) => void
  onClose: () => void
  onCreateNew?: () => void
}

export function ExercisePickerSheet({
  isOpen,
  exercises,
  excludeIds,
  title = 'Übung hinzufügen',
  onSelect,
  onClose,
  onCreateNew,
}: ExercisePickerSheetProps) {
  const [query, setQuery] = useState('')

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return exercises.filter((ex) => {
      if (!q) return true
      return (
        ex.name.toLowerCase().includes(q) ||
        (ex.note && ex.note.toLowerCase().includes(q))
      )
    })
  }, [exercises, query])

  if (!isOpen) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="animate-enter flex max-h-[84dvh] w-full max-w-md flex-col rounded-t-2xl border-t border-x border-white/[0.09] bg-[#151921]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-white/[0.07] px-4 py-3.5">
          <h2 className="text-base font-semibold tracking-tight text-[#F3F5F8]">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Schließen"
            className="pressable flex h-11 w-11 items-center justify-center rounded-xl text-[#98A3B6] hover:bg-white/[0.06] hover:text-[#F3F5F8]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-3 border-b border-white/[0.06]">
          <div className="relative flex items-center">
            <Search className="pointer-events-none absolute left-3.5 h-4 w-4 text-[#657187]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Übung suchen..."
              autoFocus
              className="h-11 w-full rounded-xl border border-white/[0.08] bg-[#10141B] pl-10 pr-3 text-sm text-[#F3F5F8] placeholder-[#657187] outline-none focus:border-[#2DD4BF]/50"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-3 py-2 pb-safe">
          {filtered.length === 0 ? (
            <div className="py-10 text-center text-sm text-[#657187]">
              Keine passende Übung gefunden.
            </div>
          ) : (
            <div className="space-y-1.5">
              {filtered.map((exercise) => {
                const alreadyIn = excludeIds?.has(exercise.id) ?? false
                return (
                  <button
                    key={exercise.id}
                    type="button"
                    onClick={() => {
                      onSelect(exercise.id)
                      setQuery('')
                    }}
                    className="pressable flex min-h-[56px] w-full items-center gap-3 rounded-xl border border-white/[0.05] bg-[#10141B] px-3 py-2 text-left hover:border-white/[0.14] hover:bg-[#1B212C]"
                  >
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-[#151921] border border-white/[0.06]">
                      <ExerciseSchematic type={exercise.schematic} size={38} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-sm font-medium text-[#F3F5F8]">
                        {exercise.name}
                      </div>
                      {exercise.note && (
                        <div className="truncate text-xs text-[#657187]">{exercise.note}</div>
                      )}
                    </div>
                    {alreadyIn ? (
                      <span className="shrink-0 rounded-md bg-white/[0.06] px-2 py-1 text-[11px] font-medium text-[#98A3B6]">
                        Im Training
                      </span>
                    ) : (
                      <Plus className="h-4.5 w-4.5 shrink-0 text-[#2DD4BF]" />
                    )}
                  </button>
                )
              })}
            </div>
          )}

          {onCreateNew && (
            <button
              type="button"
              onClick={() => {
                setQuery('')
                onCreateNew()
              }}
              className="pressable mt-3 mb-2 flex h-12 w-full items-center justify-center gap-2 rounded-xl border border-dashed border-white/[0.15] text-sm font-medium text-[#2DD4BF] hover:bg-[#2DD4BF]/[0.06]"
            >
              <Plus className="h-4 w-4" />
              Neue Übung anlegen
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
