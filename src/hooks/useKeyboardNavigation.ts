import { useCallback, useEffect } from 'react'
import { useGameStore } from '../store/gameStore'
import { useUIStore } from '../store/uiStore'

export function useKeyboardNavigation() {
  const selectCell = useGameStore((s) => s.selectCell)
  const enterValue = useGameStore((s) => s.enterValue)
  const deleteValue = useGameStore((s) => s.deleteValue)
  const togglePause = useGameStore((s) => s.togglePause)
  const toggleNotesMode = useGameStore((s) => s.toggleNotesMode)
  const undo = useGameStore((s) => s.undo)
  const redo = useGameStore((s) => s.redo)
  const giveHint = useGameStore((s) => s.giveHint)
  const selectedCell = useGameStore((s) => s.selectedCell)
  const isPlaying = useGameStore((s) => s.isPlaying)
  const isPaused = useGameStore((s) => s.isPaused)

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        useUIStore.getState().closeAllModals()
        return
      }

      if (e.key === 'p' || e.key === 'P') {
        togglePause()
        return
      }

      if (e.key === 'n' || e.key === 'N') {
        toggleNotesMode()
        return
      }

      if ((e.ctrlKey || e.metaKey) && e.key === 'z') {
        e.preventDefault()
        undo()
        return
      }

      if ((e.ctrlKey || e.metaKey) && (e.key === 'y' || (e.shiftKey && e.key === 'z'))) {
        e.preventDefault()
        redo()
        return
      }

      if (e.key === 'h' || e.key === 'H') {
        giveHint()
        return
      }

      if (!isPlaying || isPaused) return

      if (e.key >= '1' && e.key <= '9') {
        enterValue(parseInt(e.key, 10))
        return
      }

      if (e.key === 'Backspace' || e.key === 'Delete') {
        deleteValue()
        return
      }

      if (!selectedCell) return

      const { row, col } = selectedCell

      switch (e.key) {
        case 'ArrowUp':
          e.preventDefault()
          selectCell({ row: Math.max(0, row - 1), col })
          break
        case 'ArrowDown':
          e.preventDefault()
          selectCell({ row: Math.min(8, row + 1), col })
          break
        case 'ArrowLeft':
          e.preventDefault()
          selectCell({ row, col: Math.max(0, col - 1) })
          break
        case 'ArrowRight':
          e.preventDefault()
          selectCell({ row, col: Math.min(8, col + 1) })
          break
      }
    },
    [
      selectCell,
      enterValue,
      deleteValue,
      togglePause,
      toggleNotesMode,
      undo,
      redo,
      giveHint,
      selectedCell,
      isPlaying,
      isPaused,
    ],
  )

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [handleKeyDown])
}
