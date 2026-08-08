import { useEffect, useRef, useCallback } from 'react'
import { useGameStore } from '../store/gameStore'
import { useUIStore } from '../store/uiStore'
import { useStatsStore } from '../store/statsStore'
import { useGameTimer } from '../hooks/useGameTimer'
import { useKeyboardNavigation } from '../hooks/useKeyboardNavigation'
import { Board } from '../components/organisms/Board'
import { GameControls } from '../components/organisms/GameControls'
import { Header } from '../components/organisms/Header'
import { NumberPad } from '../components/molecules/NumberPad'
import { GameInfo } from '../components/molecules/GameInfo'
import { DifficultySelector } from '../components/molecules/DifficultySelector'
import { StatsModal } from '../components/molecules/StatsModal'
import { SettingsModal } from '../components/molecules/SettingsModal'
import { HomeScreen } from '../components/HomeScreen'
import { Modal } from '../components/atoms/Modal'
import { Button } from '../components/atoms/Button'
import { OcrSolverModal } from '../components/organisms/OcrSolverModal'
import { DIFFICULTY_CONFIG } from '../constants'
import { persistGameState, clearPersistedGame } from '../store/gameHelpers'
import { Confetti } from '../components/Confetti'

function persistCurrentGame(elapsedMs: number) {
  const state = useGameStore.getState()
  if (!state.isActive) return
  persistGameState({
    board: state.board,
    solution: state.solution,
    difficulty: state.difficulty,
    mistakes: state.mistakes,
    maxMistakes: state.maxMistakes,
    isGameComplete: state.isGameComplete,
    isGameOver: state.isGameOver,
    isPaused: state.isPaused,
    isPlaying: state.isPlaying,
    isSolved: state.isSolved,
    isNotesMode: state.isNotesMode,
    hintsUsed: state.hintsUsed,
    history: state.history,
    historyIndex: state.historyIndex,
    elapsedMs,
  })
}

export function GamePage() {
  const isPlaying = useGameStore((s) => s.isPlaying)
  const isPaused = useGameStore((s) => s.isPaused)
  const isGameComplete = useGameStore((s) => s.isGameComplete)
  const isGameOver = useGameStore((s) => s.isGameOver)
  const isSolved = useGameStore((s) => s.isSolved)
  const isActive = useGameStore((s) => s.isActive)
  const mistakes = useGameStore((s) => s.mistakes)
  const maxMistakes = useGameStore((s) => s.maxMistakes)
  const difficulty = useGameStore((s) => s.difficulty)
  const startNewGame = useGameStore((s) => s.startNewGame)

  const showNewGameModal = useUIStore((s) => s.showNewGameModal)
  const setShowNewGameModal = useUIStore((s) => s.setShowNewGameModal)
  const showGameOverModal = useUIStore((s) => s.showGameOverModal)
  const setShowGameOverModal = useUIStore((s) => s.setShowGameOverModal)
  const showSuccessModal = useUIStore((s) => s.showSuccessModal)
  const setShowSuccessModal = useUIStore((s) => s.setShowSuccessModal)
  const showStatsModal = useUIStore((s) => s.showStatsModal)
  const setShowStatsModal = useUIStore((s) => s.setShowStatsModal)
  const showSettingsModal = useUIStore((s) => s.showSettingsModal)
  const setShowSettingsModal = useUIStore((s) => s.setShowSettingsModal)
  const showExitConfirmModal = useUIStore((s) => s.showExitConfirmModal)
  const setShowExitConfirmModal = useUIStore((s) => s.setShowExitConfirmModal)
  const showOcrSolver = useUIStore((s) => s.showOcrSolver)
  const setShowOcrSolver = useUIStore((s) => s.setShowOcrSolver)

  const timer = useGameTimer()
  useKeyboardNavigation()

  const recordedRef = useRef(false)
  const restoredRef = useRef(false)

  useEffect(() => {
    if (restoredRef.current) return
    restoredRef.current = true
    const data = useGameStore.getState().restoreGame()
    if (data && data.elapsedMs > 0) {
      timer.reset()
    }
  }, [timer])

  useEffect(() => {
    if (isGameOver && !recordedRef.current) {
      recordedRef.current = true
      useStatsStore.getState().recordLoss(difficulty)
      setShowGameOverModal(true)
    }
  }, [isGameOver, difficulty, setShowGameOverModal])

  useEffect(() => {
    if (isGameComplete && !recordedRef.current) {
      recordedRef.current = true
      const totalSeconds = timer.minutes * 60 + timer.seconds
      useStatsStore.getState().recordWin(difficulty, totalSeconds)
      setShowSuccessModal(true)
    }
  }, [isGameComplete, difficulty, timer.minutes, timer.seconds, setShowSuccessModal])

  useEffect(() => {
    if (isPlaying && !isGameComplete && !isGameOver) {
      recordedRef.current = false
    }
  }, [isPlaying, isGameComplete, isGameOver])

  const elapsedMs = (timer.minutes * 60 + timer.seconds) * 1000

  const doPersist = useCallback(() => {
    persistCurrentGame(elapsedMs)
  }, [elapsedMs])

  useEffect(() => {
    doPersist()
  }, [isActive, isPlaying, isPaused, isGameComplete, isGameOver, isSolved, mistakes, doPersist])

  const handleNewGame = (diff: 'easy' | 'medium' | 'hard' | 'expert') => {
    setShowNewGameModal(false)
    setShowGameOverModal(false)
    setShowSuccessModal(false)
    timer.reset()
    clearPersistedGame()
    requestAnimationFrame(() => startNewGame(diff))
  }

  const handleRestart = () => {
    setShowGameOverModal(false)
    setShowSuccessModal(false)
    timer.reset()
    clearPersistedGame()
    useGameStore.getState().restartGame()
  }

  const handleDailyChallenge = () => {
    clearPersistedGame()
    timer.reset()
    requestAnimationFrame(() => useGameStore.getState().startDailyChallenge())
  }

  const handleExitToHome = () => {
    timer.pause()
    setShowExitConfirmModal(true)
  }

  const confirmExit = () => {
    const currentElapsedMs = (timer.minutes * 60 + timer.seconds) * 1000
    persistCurrentGame(currentElapsedMs)
    useGameStore.getState().goIdle()
    timer.reset()
    setShowExitConfirmModal(false)
  }

  const handleContinueGame = () => {
    const data = useGameStore.getState().restoreGame()
    if (data && data.elapsedMs > 0) {
      timer.reset()
    }
  }

  return (
    <div className="min-h-dvh bg-surface-dim">
      <Confetti active={isGameComplete} />
      <div className="w-full max-w-lg mx-auto px-4 sm:px-6 pb-8">
        <Header
          isPlaying={isActive}
          onHomeClick={handleExitToHome}
          onStatsClick={() => setShowStatsModal(true)}
          onSettingsClick={() => setShowSettingsModal(true)}
        />

        {!isActive && (
          <HomeScreen
            onNewGame={() => setShowNewGameModal(true)}
            onDailyChallenge={handleDailyChallenge}
            onContinue={handleContinueGame}
            onScanSolve={() => setShowOcrSolver(true)}
          />
        )}

        {isActive && (
          <div className="flex flex-col gap-5">
            <GameInfo
              mistakes={mistakes}
              maxMistakes={maxMistakes}
              timerFormatted={timer.formatted}
            />

            <div className="relative">
              <Board />
              {isPaused && (
                <div className="absolute inset-0 bg-surface/90 backdrop-blur-sm flex items-center justify-center z-20 animate-fade-in">
                  <div className="text-center">
                    <p className="text-lg font-semibold text-text-primary mb-1">Game Paused</p>
                    <p className="text-sm text-text-muted">Press Resume to continue</p>
                  </div>
                </div>
              )}
            </div>

            <div className="animate-slide-up">
              <NumberPad />
            </div>

            <GameControls onRestart={handleRestart} onDailyChallenge={handleDailyChallenge} />
          </div>
        )}

        <footer className="pt-8 pb-4 text-center">
          <p className="text-xs text-text-muted">Sudoku</p>
        </footer>
      </div>

      <Modal isOpen={showNewGameModal} onClose={() => setShowNewGameModal(false)}>
        <DifficultySelector onSelect={handleNewGame} />
      </Modal>

      <Modal isOpen={showExitConfirmModal} onClose={() => setShowExitConfirmModal(false)}>
        <div className="flex flex-col items-center gap-4">
          <h2 className="text-xl font-bold text-text-primary">Quit Game?</h2>
          <p className="text-sm text-text-secondary text-center">
            Your progress will be saved. You can continue later from the home screen.
          </p>
          <div className="flex gap-3 mt-2">
            <Button variant="primary" onClick={confirmExit}>
              Quit to Home
            </Button>
            <Button variant="secondary" onClick={() => setShowExitConfirmModal(false)}>
              Keep Playing
            </Button>
          </div>
        </div>
      </Modal>

      <Modal isOpen={showGameOverModal} onClose={() => setShowGameOverModal(false)}>
        <div className="flex flex-col items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-error-light flex items-center justify-center">
            <span className="text-3xl">&#x1F480;</span>
          </div>
          <h2 className="text-xl font-bold text-text-primary">Game Over</h2>
          <p className="text-sm text-text-secondary text-center">
            You made {maxMistakes} mistakes. Better luck next time!
          </p>
          <div className="flex gap-3 mt-2">
            <Button variant="primary" onClick={handleRestart}>
              Try Again
            </Button>
            <Button variant="secondary" onClick={() => handleNewGame(difficulty)}>
              New Game
            </Button>
          </div>
        </div>
      </Modal>

      <Modal isOpen={showSuccessModal} onClose={() => setShowSuccessModal(false)}>
        <div className="flex flex-col items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-success-light flex items-center justify-center">
            <span className="text-3xl">&#x1F389;</span>
          </div>
          <h2 className="text-xl font-bold text-text-primary">Congratulations!</h2>
          <div className="text-sm text-text-secondary text-center space-y-1">
            <p>
              You solved the{' '}
              <span className="capitalize font-medium">{DIFFICULTY_CONFIG[difficulty].label}</span>{' '}
              puzzle!
            </p>
            <p>
              Time: <span className="font-mono font-medium">{timer.formatted}</span>
            </p>
            <p>
              Mistakes: <span className="font-medium">{mistakes}</span>
            </p>
          </div>
          <div className="flex gap-3 mt-2">
            <Button variant="primary" onClick={() => handleNewGame(difficulty)}>
              Play Again
            </Button>
            <Button
              variant="secondary"
              onClick={() => {
                setShowSuccessModal(false)
                setShowNewGameModal(true)
              }}
            >
              Change Difficulty
            </Button>
          </div>
        </div>
      </Modal>

      <StatsModal isOpen={showStatsModal} onClose={() => setShowStatsModal(false)} />
      <SettingsModal
        isOpen={showSettingsModal}
        onClose={() => setShowSettingsModal(false)}
        isActive={isActive}
      />
      {showOcrSolver && <OcrSolverModal onClose={() => setShowOcrSolver(false)} />}
    </div>
  )
}
