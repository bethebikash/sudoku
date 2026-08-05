import { memo } from 'react'
import { Settings, RotateCcw, Lock } from 'lucide-react'
import { useSettingsStore } from '../../store/settingsStore'
import type { HighlightMode } from '../../store/settingsStore'

interface SettingsModalProps {
  isOpen: boolean
  onClose: () => void
  isActive?: boolean
}

export const SettingsModal = memo(function SettingsModal({
  isOpen,
  onClose,
  isActive = false,
}: SettingsModalProps) {
  const maxMistakes = useSettingsStore((s) => s.maxMistakes)
  const maxHints = useSettingsStore((s) => s.maxHints)
  const autoRemoveNotes = useSettingsStore((s) => s.autoRemoveNotes)
  const showTimer = useSettingsStore((s) => s.showTimer)
  const highlightMode = useSettingsStore((s) => s.highlightMode)
  const updateSettings = useSettingsStore((s) => s.updateSettings)
  const resetSettings = useSettingsStore((s) => s.resetSettings)

  const highlightOptions: { value: HighlightMode; label: string }[] = [
    { value: 'number', label: 'Numbers' },
    { value: 'basic', label: 'Row & Column' },
    { value: 'full', label: 'Full' },
  ]

  if (!isOpen) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
    >
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm animate-fade-in"
        onClick={onClose}
      />
      <div className="relative bg-surface rounded-2xl shadow-xl p-6 sm:p-8 max-w-sm w-full animate-slide-up">
        <div className="flex items-center justify-center gap-2 mb-4">
          <Settings className="w-5 h-5 text-text-muted" />
          <h2 className="text-lg font-semibold text-text-primary">Settings</h2>
        </div>

        {isActive && (
          <div className="flex items-center gap-2 p-3 bg-warning/10 border border-warning/30 rounded-lg mb-4">
            <Lock className="w-4 h-4 text-warning" />
            <p className="text-xs text-text-secondary">
              Settings are locked during an active game. Finish or restart to change.
            </p>
          </div>
        )}

        <div className="space-y-4 mb-4">
          <div>
            <label className="block text-sm font-medium text-text-primary mb-1.5">
              Max Mistakes
            </label>
            <div className="flex gap-2">
              {[3, 5, 0].map((val) => (
                <button
                  key={val}
                  onClick={() => !isActive && updateSettings({ maxMistakes: val })}
                  disabled={isActive}
                  className={`flex-1 py-2 rounded-lg text-sm font-medium border transition-colors ${
                    maxMistakes === val
                      ? 'bg-primary text-white border-primary'
                      : 'bg-surface-dark text-text-primary border-border hover:bg-border'
                  } ${isActive ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
                >
                  {val === 0 ? 'Unlimited' : val}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-text-primary mb-1.5">
              Max Hints per Game
            </label>
            <div className="flex gap-2">
              {[3, 5, 0].map((val) => (
                <button
                  key={val}
                  onClick={() => !isActive && updateSettings({ maxHints: val })}
                  disabled={isActive}
                  className={`flex-1 py-2 rounded-lg text-sm font-medium border transition-colors ${
                    maxHints === val
                      ? 'bg-primary text-white border-primary'
                      : 'bg-surface-dark text-text-primary border-border hover:bg-border'
                  } ${isActive ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
                >
                  {val === 0 ? 'Unlimited' : val}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between">
            <label className="text-sm font-medium text-text-primary">Auto-remove Notes</label>
            <button
              onClick={() => !isActive && updateSettings({ autoRemoveNotes: !autoRemoveNotes })}
              disabled={isActive}
              className={`relative w-11 h-6 rounded-full transition-colors ${
                autoRemoveNotes ? 'bg-primary' : 'bg-border-strong'
              } ${isActive ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
              role="switch"
              aria-checked={autoRemoveNotes}
              aria-label="Auto-remove notes"
            >
              <span
                className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${
                  autoRemoveNotes ? 'translate-x-5' : ''
                }`}
              />
            </button>
          </div>

          <div className="flex items-center justify-between">
            <label className="text-sm font-medium text-text-primary">Show Timer</label>
            <button
              onClick={() => !isActive && updateSettings({ showTimer: !showTimer })}
              disabled={isActive}
              className={`relative w-11 h-6 rounded-full transition-colors ${
                showTimer ? 'bg-primary' : 'bg-border-strong'
              } ${isActive ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
              role="switch"
              aria-checked={showTimer}
              aria-label="Show timer"
            >
              <span
                className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${
                  showTimer ? 'translate-x-5' : ''
                }`}
              />
            </button>
          </div>

          <div>
            <label className="block text-sm font-medium text-text-primary mb-1.5">
              Highlight Mode
            </label>
            <div className="grid grid-cols-3 gap-2">
              {highlightOptions.map((option) => (
                <button
                  key={option.value}
                  onClick={() => !isActive && updateSettings({ highlightMode: option.value })}
                  disabled={isActive}
                  className={`py-2 rounded-lg text-xs font-medium border transition-colors ${
                    highlightMode === option.value
                      ? 'bg-primary text-white border-primary'
                      : 'bg-surface-dark text-text-primary border-border hover:bg-border'
                  } ${isActive ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 px-4 py-2.5 bg-primary text-white rounded-lg font-medium hover:bg-primary-dark transition-colors"
          >
            Done
          </button>
          <button
            onClick={resetSettings}
            disabled={isActive}
            className={`px-4 py-2.5 bg-surface-dark text-text-primary rounded-lg font-medium border border-border hover:bg-border transition-colors ${
              isActive ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'
            }`}
            aria-label="Reset settings"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  )
})
