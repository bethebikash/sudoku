import { create } from 'zustand'

type Theme = 'light' | 'dark' | 'system'

interface ThemeState {
  theme: Theme
  setTheme: (theme: Theme) => void
}

function getSystemTheme(): 'light' | 'dark' {
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

function applyTheme(theme: Theme) {
  const resolved = theme === 'system' ? getSystemTheme() : theme
  document.documentElement.classList.toggle('dark', resolved === 'dark')
}

function loadTheme(): Theme {
  try {
    const saved = localStorage.getItem('sudoku-theme') as Theme | null
    if (saved && ['light', 'dark', 'system'].includes(saved)) return saved
  } catch {
    /* ignore */
  }
  return 'system'
}

export const useThemeStore = create<ThemeState>((set) => ({
  theme: loadTheme(),

  setTheme: (theme: Theme) => {
    applyTheme(theme)
    try {
      localStorage.setItem('sudoku-theme', theme)
    } catch {
      /* ignore */
    }
    set({ theme })
  },
}))

applyTheme(loadTheme())
