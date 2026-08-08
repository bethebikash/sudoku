import { memo, useState, useEffect } from 'react'
import { Play, CalendarDays, RotateCcw, Grid3X3, ScanLine } from 'lucide-react'
import { useStatsStore } from '../store/statsStore'
import { Button } from './atoms/Button'

interface HomeScreenProps {
  onNewGame: () => void
  onDailyChallenge: () => void
  onContinue: () => void
  onScanSolve: () => void
}

export const HomeScreen = memo(function HomeScreen({
  onNewGame,
  onDailyChallenge,
  onContinue,
  onScanSolve,
}: HomeScreenProps) {
  const totalPlayed = useStatsStore((s) => s.totalPlayed)
  const totalWon = useStatsStore((s) => s.totalWon)
  const currentStreak = useStatsStore((s) => s.currentStreak)

  const [hasSavedGame, setHasSavedGame] = useState(false)

  useEffect(() => {
    try {
      const raw = localStorage.getItem('sudoku-game')
      setHasSavedGame(!!raw)
    } catch {
      setHasSavedGame(false)
    }
  }, [])

  const winRate = totalPlayed > 0 ? Math.round((totalWon / totalPlayed) * 100) : 0

  return (
    <div className="flex flex-col items-center gap-8 py-8 animate-fade-in">
      <div className="flex flex-col items-center gap-3">
        <div className="w-16 h-16 bg-primary rounded-2xl flex items-center justify-center shadow-lg">
          <Grid3X3 className="w-9 h-9 text-white" />
        </div>
        <h1 className="text-3xl font-bold text-text-primary tracking-tight">Sudoku</h1>
        <p className="text-sm text-text-muted">Challenge your mind</p>
      </div>

      <div className="flex flex-col gap-3 w-full max-w-xs">
        <Button variant="primary" size="lg" onClick={onNewGame} className="w-full justify-center">
          <Play className="w-5 h-5" />
          New Game
        </Button>
        <Button
          variant="secondary"
          size="lg"
          onClick={onDailyChallenge}
          className="w-full justify-center"
        >
          <CalendarDays className="w-5 h-5" />
          Daily Challenge
        </Button>
        <Button
          variant="secondary"
          size="lg"
          onClick={onScanSolve}
          className="w-full justify-center"
        >
          <ScanLine className="w-5 h-5" />
          Scan &amp; Solve
        </Button>
        {hasSavedGame && (
          <Button variant="ghost" size="lg" onClick={onContinue} className="w-full justify-center">
            <RotateCcw className="w-5 h-5" />
            Continue
          </Button>
        )}
      </div>

      {totalPlayed > 0 && (
        <div className="flex gap-6 text-center">
          <div>
            <p className="text-2xl font-bold text-text-primary">{totalPlayed}</p>
            <p className="text-xs text-text-muted">Played</p>
          </div>
          <div>
            <p className="text-2xl font-bold text-text-primary">{winRate}%</p>
            <p className="text-xs text-text-muted">Win Rate</p>
          </div>
          <div>
            <p className="text-2xl font-bold text-text-primary">{currentStreak}</p>
            <p className="text-xs text-text-muted">Streak</p>
          </div>
        </div>
      )}
    </div>
  )
})
