import { memo, useMemo, useCallback } from 'react'
import { NumberButton } from '../atoms/NumberButton'
import { useGameStore } from '../../store/gameStore'
import { BOARD_SIZE } from '../../constants'

export const NumberPad = memo(function NumberPad() {
  const board = useGameStore((s) => s.board)
  const enterValue = useGameStore((s) => s.enterValue)
  const isPlaying = useGameStore((s) => s.isPlaying)
  const isPaused = useGameStore((s) => s.isPaused)
  const isGameComplete = useGameStore((s) => s.isGameComplete)
  const isGameOver = useGameStore((s) => s.isGameOver)

  const counts = useMemo(() => {
    const c = Array.from({ length: BOARD_SIZE }, () => 0)
    for (const row of board) {
      for (const cell of row) {
        if (cell.value !== null) {
          c[cell.value - 1]!++
        }
      }
    }
    return c.map((count) => BOARD_SIZE - count)
  }, [board])

  const handlePress = useCallback(
    (num: number) => {
      if (!isPlaying || isPaused || isGameComplete || isGameOver) return
      enterValue(num)
    },
    [enterValue, isPlaying, isPaused, isGameComplete, isGameOver]
  )

  return (
    <div
      className="grid grid-cols-9 gap-2 max-w-[468px] mx-auto"
      role="group"
      aria-label="Number pad"
    >
      {counts.map((count, i) => (
        <NumberButton
          key={i + 1}
          number={i + 1}
          count={count}
          onPress={handlePress}
        />
      ))}
    </div>
  )
})
