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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs">
      <div className="animate-enter w-full max-w-sm rounded-2xl border border-white/[0.09] bg-[#151921] p-5 shadow-2xl">
        <div className="flex flex-col items-center text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#2DD4BF]/15 text-[#2DD4BF]">
            <CheckCircle2 className="h-6 w-6" />
          </div>
          <h2 className="mt-3 text-lg font-semibold tracking-tight text-[#F3F5F8]">
            Training gespeichert
          </h2>
          <p className="mt-0.5 text-sm text-[#98A3B6]">{summary.sessionName}</p>
        </div>

        <div className="mt-5 grid grid-cols-3 gap-2">
          <div className="rounded-xl border border-white/[0.06] bg-[#10141B] px-2.5 py-3 text-center">
            <div className="text-[11px] font-medium uppercase tracking-wider text-[#657187]">
              Sätze
            </div>
            <div className="mt-1 text-lg font-semibold text-[#F3F5F8] tabular-nums">
              {summary.totalSets}
            </div>
          </div>
          <div className="rounded-xl border border-white/[0.06] bg-[#10141B] px-2.5 py-3 text-center">
            <div className="text-[11px] font-medium uppercase tracking-wider text-[#657187]">
              Volumen
            </div>
            <div className="mt-1 text-lg font-semibold text-[#F3F5F8] tabular-nums">
              {formatNumberDE(summary.totalVolume, 0)}
              <span className="ml-0.5 text-xs font-normal text-[#98A3B6]">kg</span>
            </div>
          </div>
          <div className="rounded-xl border border-white/[0.06] bg-[#10141B] px-2.5 py-3 text-center">
            <div className="text-[11px] font-medium uppercase tracking-wider text-[#657187]">
              Übungen
            </div>
            <div className="mt-1 text-lg font-semibold text-[#F3F5F8] tabular-nums">
              {summary.exerciseCount}
            </div>
          </div>
        </div>

        {summary.newRecords.length > 0 && (
          <div className="mt-4 rounded-xl border border-[#2DD4BF]/20 bg-[#2DD4BF]/[0.06] p-3">
            <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#2DD4BF]">
              <Award className="h-3.5 w-3.5" />
              Neue Bestleistungen
            </div>
            <div className="mt-2 space-y-2">
              {summary.newRecords.map((pr) => (
                <div
                  key={`${pr.exerciseId}-${pr.label}`}
                  className="flex items-center justify-between gap-2 text-sm"
                >
                  <div className="min-w-0">
                    <div className="truncate font-medium text-[#F3F5F8]">{pr.exerciseName}</div>
                    <div className="text-xs text-[#98A3B6]">{pr.label}</div>
                  </div>
                  <div className="shrink-0 text-right tabular-nums">
                    <div className="font-semibold text-[#F3F5F8]">{pr.value}</div>
                    {pr.delta && (
                      <div className="text-xs font-medium text-[#34D399]">{pr.delta}</div>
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
          className="pressable mt-5 flex h-12 w-full items-center justify-center rounded-xl bg-[#2DD4BF] text-sm font-semibold text-[#061311] hover:bg-[#24C4AF]"
        >
          Fertig
        </button>
      </div>
    </div>
  )
}
