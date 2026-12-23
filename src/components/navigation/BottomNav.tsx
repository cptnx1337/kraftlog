import { BarChart3, Dumbbell, Layers } from 'lucide-react'
import type { TabId } from '../../types/workout'
import type { ThemeMode } from '../../utils/theme'

interface BottomNavProps {
  activeTab: TabId
  hasActiveWorkout: boolean
  theme: ThemeMode
  onSelect: (tab: TabId) => void
}

const TABS: Array<{ id: TabId; label: string; icon: typeof Dumbbell }> = [
  { id: 'training', label: 'Training', icon: Dumbbell },
  { id: 'stats', label: 'Statistik', icon: BarChart3 },
  { id: 'library', label: 'Pläne & Übungen', icon: Layers },
]

export function BottomNav({
  activeTab,
  hasActiveWorkout,
  theme,
  onSelect,
}: BottomNavProps) {
  const isBrutal = theme === 'brutal'

  return (
    <nav
      aria-label="Hauptnavigation"
      className="t-nav fixed inset-x-0 bottom-0 z-40 backdrop-blur-lg"
    >
      <div className="mx-auto grid max-w-md grid-cols-3 gap-1 px-2 pt-1.5 pb-safe">
        {TABS.map((tab) => {
          const Icon = tab.icon
          const active = activeTab === tab.id
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onSelect(tab.id)}
              aria-current={active ? 'page' : undefined}
              style={{
                backgroundColor: active ? 'var(--nav-active-bg)' : 'transparent',
                color: active ? 'var(--nav-active-ink)' : 'var(--nav-idle-ink)',
                borderRadius: isBrutal ? '2px' : '12px',
              }}
              className={`pressable relative flex min-h-[54px] flex-col items-center justify-center gap-0.5 px-1.5 py-1 transition-colors ${
                isBrutal && active ? 'font-extrabold' : 'font-medium'
              }`}
            >
              <div className="relative">
                <Icon
                  className="h-5 w-5"
                  strokeWidth={isBrutal ? 2.5 : active ? 2.2 : 1.9}
                />
                {tab.id === 'training' && hasActiveWorkout && (
                  <span
                    aria-label="Aktives Training"
                    style={{
                      backgroundColor:
                        isBrutal && active ? '#FFFFFF' : 'var(--accent)',
                      boxShadow: `0 0 0 2px ${
                        isBrutal && active ? '#000000' : 'var(--bg-canvas)'
                      }`,
                    }}
                    className="absolute -top-0.5 -right-1.5 h-2 w-2 rounded-full"
                  />
                )}
              </div>
              <span className="max-w-full truncate pt-0.5 text-[11px] leading-tight">
                {tab.label}
              </span>
            </button>
          )
        })}
      </div>
    </nav>
  )
}
