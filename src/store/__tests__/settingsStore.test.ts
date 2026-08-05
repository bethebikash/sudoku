import { describe, it, expect, beforeEach } from 'vitest'
import { useSettingsStore } from '../settingsStore'

describe('settingsStore', () => {
  beforeEach(() => {
    localStorage.clear()
    useSettingsStore.setState({
      maxMistakes: 3,
      autoRemoveNotes: true,
      showTimer: true,
      highlightMode: 'full',
    })
  })

  it('has default values', () => {
    const state = useSettingsStore.getState()
    expect(state.maxMistakes).toBe(3)
    expect(state.autoRemoveNotes).toBe(true)
    expect(state.showTimer).toBe(true)
    expect(state.highlightMode).toBe('full')
  })

  it('updates settings', () => {
    useSettingsStore.getState().updateSettings({ maxMistakes: 5 })
    expect(useSettingsStore.getState().maxMistakes).toBe(5)
    useSettingsStore.getState().updateSettings({ autoRemoveNotes: false })
    expect(useSettingsStore.getState().autoRemoveNotes).toBe(false)
    useSettingsStore.getState().updateSettings({ highlightMode: 'basic' })
    expect(useSettingsStore.getState().highlightMode).toBe('basic')
  })

  it('persists to localStorage', () => {
    useSettingsStore.getState().updateSettings({ showTimer: false })
    useSettingsStore.getState().updateSettings({ highlightMode: 'number' })
    const raw = localStorage.getItem('sudoku-settings')
    expect(raw).toBeTruthy()
    const parsed = JSON.parse(raw!)
    expect(parsed.showTimer).toBe(false)
    expect(parsed.highlightMode).toBe('number')
  })

  it('resets to defaults', () => {
    useSettingsStore.getState().updateSettings({ maxMistakes: 0, autoRemoveNotes: false })
    useSettingsStore.getState().updateSettings({ highlightMode: 'number' })
    useSettingsStore.getState().resetSettings()
    const state = useSettingsStore.getState()
    expect(state.maxMistakes).toBe(3)
    expect(state.autoRemoveNotes).toBe(true)
    expect(state.showTimer).toBe(true)
    expect(state.highlightMode).toBe('full')
  })
})
