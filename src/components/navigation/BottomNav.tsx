import { BarChart3, Dumbbell, Layers } from 'lucide-react'
import type { TabId } from '../../types/workout'

interface BottomNavProps {
  activeTab: TabId
  hasActiveWorkout: boolean
  onSelect: (tab: TabId) => void
}

const TABS: Array<{ id: TabId; label: string; icon: typeof Dumbbell }> = [
  { id: 'training', label: 'Training', icon: Dumbbell },
  { id: 'stats', label: 'Statistik', icon: BarChart3 },
  { id: 'library', label: 'Pläne & Übungen', icon: Layers },
]

export function BottomNav({ activeTab, hasActiveWorkout, onSelect }: BottomNavProps) {
  return (
    <nav
      aria-label="Hauptnavigation"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-white/[0.08] bg-[#0B0D10]/94 backdrop-blur-lg"
    >
      <div className="mx-auto grid max-w-md grid-cols-3 px-2 pt-1.5 pb-safe">
        {TABS.map((tab) => {
          const Icon = tab.icon
          const active = activeTab === tab.id
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onSelect(tab.id)}
              aria-current={active ? 'page' : undefined}
              className={`pressable relative flex min-h-[52px] flex-col items-center justify-center gap-1 rounded-xl px-1 transition-colors ${
                active ? 'text-[#2DD4BF]' : 'text-[#657187] hover:text-[#98A3B6]'
              }`}
            >
              <div className="relative">
                <Icon className="h-5 w-5" strokeWidth={active ? 2.2 : 1.9} />
                {tab.id === 'training' && hasActiveWorkout && (
                  <span
                    aria-label="Aktives Training"
                    className="absolute -top-0.5 -right-1.5 h-2 w-2 rounded-full bg-[#2DD4BF] ring-2 ring-[#0B0D10]"
                  />
                )}
              </div>
              <span className="truncate text-[11px] font-medium leading-none">
                {tab.label}
              </span>
            </button>
          )
        })}
      </div>
    </nav>
  )
}
