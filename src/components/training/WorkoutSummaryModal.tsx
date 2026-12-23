import { Award, CheckCircle2 } from 'lucide-react'
import type { WorkoutSummary } from '../../types/workout'
import { formatNumberDE } from '../../utils/stats'

interface WorkoutSummaryModalProps {
  summary: WorkoutSummary | null
  onClose: () => void
}

export function WorkoutSummaryModal({ summary, onClose }: WorkoutSummaryModalProps) {
  if (!summary) return null

  return (
    <div
      style={{ backgroundColor: 'var(--bg-backdrop)' }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-xs"
    >
      <div className="animate-enter t-modal w-full max-w-sm p-5">
        <div className="flex flex-col items-center text-center">
          <div
            style={{
              backgroundColor: 'var(--accent-soft)',
              color: 'var(--accent-soft-ink)',
              borderRadius: 'var(--radius-pill)',
            }}
            className="flex h-12 w-12 items-center justify-center"
          >
            <CheckCircle2 className="h-6 w-6" strokeWidth={2.4} />
          </div>
          <h2 className="t-h1 mt-3 text-lg tracking-tight">Training gespeichert</h2>
          <p style={{ color: 'var(--text-secondary)' }} className="mt-0.5 text-sm">
            {summary.sessionName}
          </p>
        </div>

        <div className="mt-5 grid grid-cols-3 gap-2">
          <div className="t-inset px-2.5 py-3 text-center">
            <div className="t-label text-[11px] uppercase">Sätze</div>
            <div
              style={{ color: 'var(--text-primary)' }}
              className="t-num mt-1 text-lg"
            >
              {summary.totalSets}
            </div>
          </div>
          <div className="t-inset px-2.5 py-3 text-center">
            <div className="t-label text-[11px] uppercase">Volumen</div>
            <div
              style={{ color: 'var(--text-primary)' }}
              className="t-num mt-1 text-lg"
            >
              {formatNumberDE(summary.totalVolume, 0)}
              <span
                style={{ color: 'var(--text-secondary)' }}
                className="ml-0.5 text-xs font-normal"
              >
                kg
              </span>
            </div>
          </div>
          <div className="t-inset px-2.5 py-3 text-center">
            <div className="t-label text-[11px] uppercase">Übungen</div>
            <div
              style={{ color: 'var(--text-primary)' }}
              className="t-num mt-1 text-lg"
            >
              {summary.exerciseCount}
            </div>
          </div>
        </div>

        {summary.newRecords.length > 0 && (
          <div
            style={{
              borderColor: 'var(--accent-border)',
              backgroundColor: 'var(--set-done-bg)',
              borderWidth: 'var(--bw-ctrl)',
              borderStyle: 'solid',
              borderRadius: 'var(--radius-md)',
            }}
            className="mt-4 p-3"
          >
            <div
              style={{ color: 'var(--accent)' }}
              className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider"
            >
              <Award className="h-3.5 w-3.5" strokeWidth={2.5} />
              Neue Bestleistungen
            </div>
            <div className="mt-2 space-y-2">
              {summary.newRecords.map((pr) => (
                <div
                  key={`${pr.exerciseId}-${pr.label}`}
                  className="flex items-center justify-between gap-2 text-sm"
                >
                  <div className="min-w-0">
                    <div className="t-title truncate">{pr.exerciseName}</div>
                    <div style={{ color: 'var(--text-secondary)' }} className="text-xs">
                      {pr.label}
                    </div>
                  </div>
                  <div className="t-num shrink-0 text-right">
                    <div style={{ color: 'var(--text-primary)' }}>{pr.value}</div>
                    {pr.delta && (
                      <div
                        style={{ color: 'var(--positive-text)' }}
                        className="text-xs font-bold"
                      >
                        {pr.delta}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <button
          type="button"
          onClick={onClose}
          className="pressable t-primary-btn mt-5 flex h-12 w-full items-center justify-center text-sm"
        >
          Fertig
        </button>
      </div>
    </div>
  )
}
