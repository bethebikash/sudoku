import {
  CalendarDays,
  Eraser,
  Lightbulb,
  Pause,
  PenLine,
  Play,
  Redo2,
  RotateCcw,
  Sparkles,
  Undo2,
} from 'lucide-react'
import { memo } from 'react'
import { useGameStore } from '../../store/gameStore'
import { useUIStore } from '../../store/uiStore'
import { Button } from '../atoms/Button'

interface GameControlsProps {
  onRestart: () => void
  onDailyChallenge: () => void
}

export const GameControls = memo(function GameControls({
  onRestart,
  onDailyChallenge,
}: GameControlsProps) {
  const isPlaying = useGameStore((s) => s.isPlaying)
  const isPaused = useGameStore((s) => s.isPaused)
  const isGameComplete = useGameStore((s) => s.isGameComplete)
  const isGameOver = useGameStore((s) => s.isGameOver)
  const isSolved = useGameStore((s) => s.isSolved)
  const isNotesMode = useGameStore((s) => s.isNotesMode)
  const togglePause = useGameStore((s) => s.togglePause)
  const toggleNotesMode = useGameStore((s) => s.toggleNotesMode)
  const solvePuzzle = useGameStore((s) => s.solvePuzzle)
  const deleteValue = useGameStore((s) => s.deleteValue)
  const undo = useGameStore((s) => s.undo)
  const redo = useGameStore((s) => s.redo)
  const giveHint = useGameStore((s) => s.giveHint)
  const hintsUsed = useGameStore((s) => s.hintsUsed)
  const maxHints = useGameStore((s) => s.maxHints)
  const historyIndex = useGameStore((s) => s.historyIndex)
  const history = useGameStore((s) => s.history)
  const setShowNewGameModal = useUIStore((s) => s.setShowNewGameModal)

  const isActive = isPlaying || isPaused
  const canUndo = historyIndex >= 0 && !isGameComplete && !isGameOver
  const canRedo = historyIndex < history.length - 1 && !isGameComplete && !isGameOver
  const hintsRemaining = maxHints - hintsUsed
  const canUseHint = hintsRemaining > 0 && !isGameComplete && !isGameOver && !isPaused

  return (
    <div
      className="flex flex-wrap items-center justify-center gap-3 max-w-[468px] mx-auto"
      role="toolbar"
      aria-label="Game controls"
    >
      {!isActive && !isGameComplete && !isGameOver && !isSolved && (
        <>
          <Button variant="primary" size="lg" onClick={() => setShowNewGameModal(true)}>
            <Play className="w-5 h-5" />
            New Game
          </Button>
          <Button variant="secondary" size="lg" onClick={onDailyChallenge}>
            <CalendarDays className="w-5 h-5" />
            Daily
          </Button>
        </>
      )}

      {isActive && (
        <>
          <Button
            variant="secondary"
            onClick={togglePause}
            aria-label={isPaused ? 'Resume game' : 'Pause game'}
          >
            {isPaused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
            {isPaused ? 'Resume' : 'Pause'}
          </Button>
          <Button variant="secondary" onClick={onRestart} aria-label="Restart current puzzle">
            <RotateCcw className="w-4 h-4" />
            Restart
          </Button>
        </>
      )}

      {isActive && (
        <>
          <Button
            variant={isNotesMode ? 'primary' : 'ghost'}
            onClick={toggleNotesMode}
            aria-label={isNotesMode ? 'Switch to number mode' : 'Switch to notes mode'}
            aria-pressed={isNotesMode}
          >
            <PenLine className="w-4 h-4" />
            Notes
          </Button>
          <Button
            variant="ghost"
            onClick={giveHint}
            disabled={!canUseHint}
            aria-label={`Use hint (${hintsRemaining} of ${maxHints} remaining)`}
          >
            <Sparkles className="w-4 h-4" />
            Hint
            <span className="ml-1 text-xs opacity-75">
              ({maxHints === 0 ? '∞' : hintsRemaining})
            </span>
          </Button>
          <Button variant="ghost" onClick={undo} disabled={!canUndo} aria-label="Undo last move">
            <Undo2 className="w-4 h-4" />
            Undo
          </Button>
          <Button variant="ghost" onClick={redo} disabled={!canRedo} aria-label="Redo last move">
            <Redo2 className="w-4 h-4" />
            Redo
          </Button>
          <Button variant="ghost" onClick={deleteValue} aria-label="Erase selected cell">
            <Eraser className="w-4 h-4" />
            Erase
          </Button>
          <Button variant="ghost" onClick={solvePuzzle} aria-label="Show solution">
            <Lightbulb className="w-4 h-4" />
            Solve
          </Button>
        </>
      )}

      {(isGameComplete || isGameOver || isSolved) && (
        <>
          <Button variant="primary" size="lg" onClick={onRestart}>
            <RotateCcw className="w-5 h-5" />
            Play Again
          </Button>
          <Button variant="secondary" size="lg" onClick={() => setShowNewGameModal(true)}>
            <Play className="w-5 h-5" />
            New Game
          </Button>
        </>
      )}
    </div>
  )
})
