import { create } from 'zustand'

interface Settings {
  maxMistakes: number
  autoRemoveNotes: boolean
  showTimer: boolean
}

interface SettingsState extends Settings {
  updateSettings: (partial: Partial<Settings>) => void
  resetSettings: () => void
}

const DEFAULTS: Settings = {
  maxMistakes: 3,
  autoRemoveNotes: true,
  showTimer: true,
}

function loadSettings(): Partial<Settings> {
  try {
    const raw = localStorage.getItem('sudoku-settings')
    if (raw) return JSON.parse(raw)
  } catch {
    /* ignore */
  }
  return {}
}

function persistSettings(state: Settings) {
  try {
    localStorage.setItem('sudoku-settings', JSON.stringify(state))
  } catch {
    /* ignore */
  }
}

const saved = loadSettings()

export const useSettingsStore = create<SettingsState>((set, get) => ({
  ...DEFAULTS,
  ...saved,

  updateSettings: (partial) => {
    const next = { ...get(), ...partial }
    persistSettings(next)
    set(partial)
  },

  resetSettings: () => {
    persistSettings(DEFAULTS)
    set(DEFAULTS)
  },
}))
