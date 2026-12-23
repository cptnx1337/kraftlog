export type ThemeMode = 'dark' | 'brutal'

export const THEME_STORAGE_KEY = 'theme_mode'

export const THEME_COLORS: Record<ThemeMode, string> = {
  dark: '#0B0D10',
  brutal: '#FFFFFF',
}

export function getInitialTheme(): ThemeMode {
  if (typeof window === 'undefined') return 'dark'
  try {
    const stored = window.localStorage.getItem(THEME_STORAGE_KEY)
    if (stored === 'brutal' || stored === 'dark') return stored
  } catch {
    // Ignore storage access failures
  }
  const attr = document.documentElement.getAttribute('data-theme')
  return attr === 'brutal' ? 'brutal' : 'dark'
}

export function applyTheme(mode: ThemeMode): void {
  if (typeof document === 'undefined') return
  const root = document.documentElement
  root.setAttribute('data-theme', mode)
  root.classList.toggle('dark', mode === 'dark')

  const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')
  if (meta) {
    meta.setAttribute('content', THEME_COLORS[mode])
  }

  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, mode)
  } catch {
    // Ignore storage access failures
  }
}
