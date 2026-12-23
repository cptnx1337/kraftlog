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
      style={{ backgroundColor: 'var(--bg-backdrop)' }}
      className="fixed inset-0 z-50 flex items-end justify-center backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="animate-enter t-sheet flex max-h-[84dvh] w-full max-w-md flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="t-divider-b flex items-center justify-between px-4 py-3.5">
          <h2 className="t-title text-base tracking-tight">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Schließen"
            className="pressable t-ctrl-btn flex h-11 w-11 items-center justify-center"
          >
            <X className="h-5 w-5" strokeWidth={2.4} />
          </button>
        </div>

        <div className="t-divider-b p-3">
          <div className="relative flex items-center">
            <Search
              style={{ color: 'var(--text-muted)' }}
              className="pointer-events-none absolute left-3.5 h-4 w-4"
            />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Übung suchen..."
              autoFocus
              className="t-input h-11 w-full pl-10 pr-3 text-sm"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-3 py-2 pb-safe">
          {filtered.length === 0 ? (
            <div
              style={{ color: 'var(--text-muted)' }}
              className="py-10 text-center text-sm"
            >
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
                    className="pressable t-inset flex min-h-[56px] w-full items-center gap-3 px-3 py-2 text-left"
                  >
                    <div className="t-icon-box-sm flex h-11 w-11 shrink-0 items-center justify-center">
                      <ExerciseSchematic type={exercise.schematic} size={38} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="t-title truncate text-sm">{exercise.name}</div>
                      {exercise.note && (
                        <div
                          style={{ color: 'var(--text-muted)' }}
                          className="truncate text-xs"
                        >
                          {exercise.note}
                        </div>
                      )}
                    </div>
                    {alreadyIn ? (
                      <span
                        style={{
                          backgroundColor: 'var(--accent-soft)',
                          color: 'var(--accent-soft-ink)',
                          borderRadius: 'var(--radius-sm)',
                        }}
                        className="shrink-0 px-2 py-1 text-[11px] font-semibold"
                      >
                        Im Training
                      </span>
                    ) : (
                      <Plus
                        style={{ color: 'var(--accent)' }}
                        className="h-4.5 w-4.5 shrink-0"
                        strokeWidth={2.5}
                      />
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
              style={{ color: 'var(--accent)' }}
              className="pressable t-card-dashed mt-3 mb-2 flex h-12 w-full items-center justify-center gap-2 text-sm font-semibold"
            >
              <Plus className="h-4 w-4" strokeWidth={2.5} />
              Neue Übung anlegen
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
