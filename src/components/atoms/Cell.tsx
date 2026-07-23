import { memo, useCallback } from 'react'
import type { Position } from '../../types/sudoku'
import { useGameStore } from '../../store/gameStore'

interface CellProps {
  position: Position
  value: number | null
  isGiven: boolean
  isError: boolean
  isSelected: boolean
  isHighlighted: boolean
  isMatching: boolean
  notes: number[]
}

export const SudokuCell = memo(function SudokuCell({
  position,
  value,
  isGiven,
  isError,
  isSelected,
  isHighlighted,
  isMatching,
  notes,
}: CellProps) {
  const selectCell = useGameStore((s) => s.selectCell)

  const handleClick = useCallback(() => {
    selectCell(position)
  }, [selectCell, position])

  const { row, col } = position

  let cellBg = 'bg-cell-default'
  if (isError && value !== null) cellBg = 'bg-cell-error'
  else if (isSelected) cellBg = 'bg-cell-selected'
  else if (isMatching) cellBg = 'bg-cell-matching'
  else if (isHighlighted) cellBg = 'bg-cell-highlight'

  const notesLabel = notes.length > 0 ? `, notes ${notes.join(' ')}` : ''

  return (
    <button
      onClick={handleClick}
      aria-label={`Row ${row + 1}, Column ${col + 1}${value !== null ? `, value ${value}` : ', empty'}${notesLabel}`}
      aria-pressed={isSelected}
      className={`
        relative flex items-center justify-center
        w-full aspect-square
        ${cellBg}
        transition-colors duration-100
        hover:brightness-95
        focus:outline-none focus:z-10 focus:ring-2 focus:ring-primary focus:ring-inset
        ${isSelected ? 'ring-2 ring-primary ring-inset z-10' : ''}
        ${isError ? 'animate-shake' : ''}
        cursor-pointer
        rounded-[1px]
      `}
    >
      {value !== null && (
        <span
          className={`
            select-none text-base sm:text-lg md:text-xl leading-none
            ${isError ? 'text-error font-semibold' : ''}
            ${!isGiven && !isError ? 'text-primary font-semibold' : ''}
            ${isGiven ? 'text-text-primary font-bold' : ''}
          `}
        >
          {value}
        </span>
      )}
      {value === null && (
        <div className="grid grid-cols-3 w-full h-full p-[1px]">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
            <span
              key={n}
              className={`flex items-center justify-center text-[8px] sm:text-[9px] md:text-[10px] leading-none select-none ${
                notes.includes(n) ? 'text-notes-text opacity-100' : 'opacity-0'
              }`}
            >
              {n}
            </span>
          ))}
        </div>
      )}
    </button>
  )
})
