import { memo } from 'react'
import { Trophy, RotateCcw } from 'lucide-react'
import { useStatsStore } from '../../store/statsStore'
import { DIFFICULTY_CONFIG } from '../../constants'
import type { Difficulty } from '../../types/sudoku'

interface StatsModalProps {
  isOpen: boolean
  onClose: () => void
}

function formatTime(seconds: number | null): string {
  if (seconds === null) return '--:--'
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  return `${m}:${s.toString().padStart(2, '0')}`
}

const difficulties: Difficulty[] = ['easy', 'medium', 'hard', 'expert']

export const StatsModal = memo(function StatsModal({ isOpen, onClose }: StatsModalProps) {
  const totalPlayed = useStatsStore((s) => s.totalPlayed)
  const totalWon = useStatsStore((s) => s.totalWon)
  const byDifficulty = useStatsStore((s) => s.byDifficulty)
  const currentStreak = useStatsStore((s) => s.currentStreak)
  const bestStreak = useStatsStore((s) => s.bestStreak)
  const resetStats = useStatsStore((s) => s.resetStats)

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
          <Trophy className="w-5 h-5 text-warning" />
          <h2 className="text-lg font-semibold text-text-primary">Statistics</h2>
        </div>

        <div className="grid grid-cols-3 gap-3 mb-4">
          <div className="text-center">
            <p className="text-2xl font-bold text-text-primary">{totalPlayed}</p>
            <p className="text-xs text-text-muted">Played</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-success">{totalWon}</p>
            <p className="text-xs text-text-muted">Won</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-primary">
              {totalPlayed > 0 ? Math.round((totalWon / totalPlayed) * 100) : 0}%
            </p>
            <p className="text-xs text-text-muted">Win Rate</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 mb-4">
          <div className="text-center">
            <p className="text-lg font-bold text-text-primary">{currentStreak}</p>
            <p className="text-xs text-text-muted">Current Streak</p>
          </div>
          <div className="text-center">
            <p className="text-lg font-bold text-text-primary">{bestStreak}</p>
            <p className="text-xs text-text-muted">Best Streak</p>
          </div>
        </div>

        <div className="space-y-2 mb-4">
          {difficulties.map((diff) => {
            const stats = byDifficulty[diff]
            return (
              <div
                key={diff}
                className="flex items-center justify-between text-sm py-1.5 border-b border-border last:border-0"
              >
                <span className="font-medium text-text-primary">
                  {DIFFICULTY_CONFIG[diff].label}
                </span>
                <div className="flex items-center gap-4 text-text-secondary">
                  <span>
                    {stats.won}/{stats.played}
                  </span>
                  <span className="font-mono text-xs">{formatTime(stats.bestTime)}</span>
                </div>
              </div>
            )
          })}
        </div>

        <div className="flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 px-4 py-2.5 bg-primary text-white rounded-lg font-medium hover:bg-primary-dark transition-colors"
          >
            Close
          </button>
          <button
            onClick={resetStats}
            className="px-4 py-2.5 bg-surface-dark text-text-primary rounded-lg font-medium border border-border hover:bg-border transition-colors"
            aria-label="Reset statistics"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  )
})
