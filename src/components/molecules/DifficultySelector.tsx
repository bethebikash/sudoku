import { memo, useCallback } from 'react'
import { Button } from '../atoms/Button'
import type { Difficulty } from '../../types/sudoku'
import { DIFFICULTY_CONFIG } from '../../constants'

interface DifficultySelectorProps {
  onSelect: (difficulty: Difficulty) => void
}

const difficulties: Difficulty[] = ['easy', 'medium', 'hard', 'expert']

export const DifficultySelector = memo(function DifficultySelector({
  onSelect,
}: DifficultySelectorProps) {
  const handleSelect = useCallback(
    (difficulty: Difficulty) => {
      onSelect(difficulty)
    },
    [onSelect],
  )

  return (
    <div className="flex flex-col gap-3">
      <h2 className="text-lg font-semibold text-text-primary text-center">Select Difficulty</h2>
      <div className="grid grid-cols-2 gap-3">
        {difficulties.map((difficulty) => (
          <Button
            key={difficulty}
            variant="secondary"
            size="lg"
            onClick={() => handleSelect(difficulty)}
            className="flex flex-col items-center py-4"
          >
            <span className="text-base font-semibold capitalize">
              {DIFFICULTY_CONFIG[difficulty].label}
            </span>
            <span className="text-xs text-text-muted mt-1">
              {difficulty === 'easy' && '35 cells removed'}
              {difficulty === 'medium' && '45 cells removed'}
              {difficulty === 'hard' && '52 cells removed'}
              {difficulty === 'expert' && '58 cells removed'}
            </span>
          </Button>
        ))}
      </div>
    </div>
  )
})
