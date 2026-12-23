import { useRef, useState } from 'react'
import { Check, Minus, Plus, Trash2 } from 'lucide-react'
import type { SetEntry, WeightStep } from '../../types/workout'

interface SetRowProps {
  index: number
  set: SetEntry
  weightStep: WeightStep
  canDelete: boolean
  onChange: (patch: Partial<SetEntry>) => void
  onDelete: () => void
}

function formatInputWeight(val: number): string {
  if (!Number.isFinite(val)) return '0'
  return String(val).replace('.', ',')
}

function parseInputWeight(raw: string): number | null {
  const cleaned = raw.trim().replace(',', '.')
  if (cleaned === '') return 0
  const parsed = Number.parseFloat(cleaned)
  if (!Number.isFinite(parsed) || parsed < 0) return null
  return Math.round(parsed * 100) / 100
}

export function SetRow({
  index,
  set,
  weightStep,
  canDelete,
  onChange,
  onDelete,
}: SetRowProps) {
  const [draftWeight, setDraftWeight] = useState<string | null>(null)
  const [draftReps, setDraftReps] = useState<string | null>(null)
  const [showDelete, setShowDelete] = useState(false)
  const touchStartX = useRef<number | null>(null)
  const touchDeltaX = useRef<number>(0)

  const displayedWeight = draftWeight ?? formatInputWeight(set.weight)
  const displayedReps = draftReps ?? String(set.reps)

  const adjustWeight = (delta: number) => {
    const next = Math.max(0, Math.round((set.weight + delta) * 100) / 100)
    setDraftWeight(null)
    onChange({ weight: next })
  }

  const adjustReps = (delta: number) => {
    const next = Math.max(0, Math.round(set.reps + delta))
    setDraftReps(null)
    onChange({ reps: next })
  }

  const handleTouchStart = (e: React.TouchEvent) => {
    if (!canDelete) return
    touchStartX.current = e.touches[0].clientX
    touchDeltaX.current = 0
  }

  const handleTouchMove = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return
    touchDeltaX.current = e.touches[0].clientX - touchStartX.current
  }

  const handleTouchEnd = () => {
    if (touchStartX.current === null) return
    if (touchDeltaX.current < -48) {
      setShowDelete(true)
    } else if (touchDeltaX.current > 36) {
      setShowDelete(false)
    }
    touchStartX.current = null
    touchDeltaX.current = 0
  }

  return (
    <div
      data-completed={set.completed ? 'true' : 'false'}
      className="t-set-row relative overflow-hidden transition-colors"
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      <div className="flex items-center gap-1.5 px-1.5 py-1.5">
        {/* Set Number / Delete Toggle */}
        <button
          type="button"
          onClick={() => canDelete && setShowDelete((prev) => !prev)}
          title={canDelete ? 'Tippen zum Löschen dieses Satzes' : `Satz ${index + 1}`}
          aria-label={canDelete ? `Satz ${index + 1} Optionen` : `Satz ${index + 1}`}
          style={{
            backgroundColor: showDelete ? 'var(--danger-bg-strong)' : 'transparent',
            color: showDelete
              ? 'var(--danger-ink)'
              : set.completed
                ? 'var(--accent)'
                : 'var(--text-muted)',
          }}
          className="t-num flex h-11 w-6 shrink-0 items-center justify-center rounded-sm text-xs transition-colors"
        >
          {index + 1}
        </button>

        {/* Weight Control */}
        <div className="t-stepper flex min-w-0 flex-[1.2] items-center overflow-hidden">
          <button
            type="button"
            onClick={() => adjustWeight(-weightStep)}
            aria-label={`Gewicht minus ${weightStep} kg`}
            style={{ color: 'var(--text-secondary)' }}
            className="pressable t-stepper-btn-l flex h-11 w-8 shrink-0 items-center justify-center hover:bg-white/[0.05]"
          >
            <Minus className="h-3.5 w-3.5" strokeWidth={2.5} />
          </button>
          <input
            type="text"
            inputMode="decimal"
            aria-label={`Satz ${index + 1} Gewicht in kg`}
            value={displayedWeight}
            onFocus={(e) => {
              setDraftWeight(formatInputWeight(set.weight))
              e.currentTarget.select()
            }}
            onBlur={() => {
              if (draftWeight !== null) {
                const parsed = parseInputWeight(draftWeight)
                if (parsed !== null) {
                  onChange({ weight: parsed })
                }
              }
              setDraftWeight(null)
            }}
            onChange={(e) => {
              const val = e.target.value
              if (/^[0-9]*[.,]?[0-9]{0,2}$/.test(val)) {
                setDraftWeight(val)
                const parsed = parseInputWeight(val)
                if (parsed !== null) {
                  onChange({ weight: parsed })
                }
              }
            }}
            style={{ color: 'var(--text-primary)' }}
            className="t-num h-11 w-full min-w-[34px] bg-transparent text-center text-[15px] outline-none"
          />
          <button
            type="button"
            onClick={() => adjustWeight(weightStep)}
            aria-label={`Gewicht plus ${weightStep} kg`}
            style={{ color: 'var(--text-secondary)' }}
            className="pressable t-stepper-btn-r flex h-11 w-8 shrink-0 items-center justify-center hover:bg-white/[0.05]"
          >
            <Plus className="h-3.5 w-3.5" strokeWidth={2.5} />
          </button>
        </div>

        {/* Reps Control */}
        <div className="t-stepper flex min-w-0 flex-1 items-center overflow-hidden">
          <button
            type="button"
            onClick={() => adjustReps(-1)}
            aria-label="Wiederholungen minus 1"
            style={{ color: 'var(--text-secondary)' }}
            className="pressable t-stepper-btn-l flex h-11 w-8 shrink-0 items-center justify-center hover:bg-white/[0.05]"
          >
            <Minus className="h-3.5 w-3.5" strokeWidth={2.5} />
          </button>
          <input
            type="text"
            inputMode="numeric"
            aria-label={`Satz ${index + 1} Wiederholungen`}
            value={displayedReps}
            onFocus={(e) => {
              setDraftReps(String(set.reps))
              e.currentTarget.select()
            }}
            onBlur={() => {
              if (draftReps !== null) {
                const parsed = Number.parseInt(draftReps, 10)
                if (Number.isFinite(parsed) && parsed >= 0) {
                  onChange({ reps: parsed })
                }
              }
              setDraftReps(null)
            }}
            onChange={(e) => {
              const val = e.target.value
              if (/^[0-9]{0,3}$/.test(val)) {
                setDraftReps(val)
                const parsed = val === '' ? 0 : Number.parseInt(val, 10)
                if (Number.isFinite(parsed)) {
                  onChange({ reps: parsed })
                }
              }
            }}
            style={{ color: 'var(--text-primary)' }}
            className="t-num h-11 w-full min-w-[26px] bg-transparent text-center text-[15px] outline-none"
          />
          <button
            type="button"
            onClick={() => adjustReps(1)}
            aria-label="Wiederholungen plus 1"
            style={{ color: 'var(--text-secondary)' }}
            className="pressable t-stepper-btn-r flex h-11 w-8 shrink-0 items-center justify-center hover:bg-white/[0.05]"
          >
            <Plus className="h-3.5 w-3.5" strokeWidth={2.5} />
          </button>
        </div>

        {/* Complete / Delete Button */}
        {showDelete && canDelete ? (
          <button
            type="button"
            onClick={onDelete}
            aria-label={`Satz ${index + 1} löschen`}
            className="pressable t-danger-btn flex h-11 w-11 shrink-0 items-center justify-center"
          >
            <Trash2 className="h-4.5 w-4.5" strokeWidth={2.4} />
          </button>
        ) : (
          <button
            type="button"
            data-completed={set.completed ? 'true' : 'false'}
            onClick={() => onChange({ completed: !set.completed })}
            aria-label={
              set.completed ? `Satz ${index + 1} erledigt` : `Satz ${index + 1} abhaken`
            }
            aria-pressed={set.completed}
            className="pressable t-check-btn flex h-11 w-11 shrink-0 items-center justify-center transition-colors"
          >
            <Check className="h-5 w-5" strokeWidth={set.completed ? 3 : 2.3} />
          </button>
        )}
      </div>
    </div>
  )
}
