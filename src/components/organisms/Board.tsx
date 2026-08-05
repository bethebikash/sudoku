import { memo, useMemo } from 'react'
import { SudokuCell } from '../atoms/Cell'
import { useGameStore } from '../../store/gameStore'
import { useSettingsStore } from '../../store/settingsStore'
import { BOARD_SIZE } from '../../constants'

export const Board = memo(function Board() {
  const board = useGameStore((s) => s.board)
  const selectedCell = useGameStore((s) => s.selectedCell)
  const highlightMode = useSettingsStore((s) => s.highlightMode)

  const matchingCells = useMemo(() => {
    if (!selectedCell) return []
    const selectedCellData = board[selectedCell.row]?.[selectedCell.col]
    if (!selectedCellData?.value) return []

    const value = selectedCellData.value
    const cells: { row: number; col: number }[] = []
    for (let r = 0; r < BOARD_SIZE; r++) {
      for (let c = 0; c < BOARD_SIZE; c++) {
        if (board[r]?.[c]?.value === value) {
          cells.push({ row: r, col: c })
        }
      }
    }
    return cells
  }, [selectedCell, board])

  const matchingValues = useMemo(
    () => new Set(matchingCells.map(({ row, col }) => `${row}-${col}`)),
    [matchingCells],
  )

  const highlightedCells = useMemo(() => {
    const set = new Set<string>()
    if (highlightMode === 'number') return set

    if (highlightMode === 'basic') {
      if (!selectedCell) return set
      for (let c = 0; c < BOARD_SIZE; c++) {
        set.add(`${selectedCell.row}-${c}`)
      }
      for (let r = 0; r < BOARD_SIZE; r++) {
        set.add(`${r}-${selectedCell.col}`)
      }
      return set
    }

    for (const { row, col } of matchingCells) {
      for (let c = 0; c < BOARD_SIZE; c++) {
        set.add(`${row}-${c}`)
      }
      for (let r = 0; r < BOARD_SIZE; r++) {
        set.add(`${r}-${col}`)
      }

      const boxStartRow = Math.floor(row / 3) * 3
      const boxStartCol = Math.floor(col / 3) * 3
      for (let r = boxStartRow; r < boxStartRow + 3; r++) {
        for (let c = boxStartCol; c < boxStartCol + 3; c++) {
          set.add(`${r}-${c}`)
        }
      }
    }
    return set
  }, [matchingCells, highlightMode, selectedCell])

  if (board.length === 0) {
    return (
      <div className="relative aspect-square max-w-[468px] mx-auto">
        <div className="absolute inset-0 bg-surface/80 backdrop-blur-sm flex items-center justify-center z-20">
          <p className="text-text-muted text-sm">Start a new game to play</p>
        </div>
      </div>
    )
  }

  const boxes: React.ReactNode[][] = []
  for (let boxRow = 0; boxRow < 3; boxRow++) {
    for (let boxCol = 0; boxCol < 3; boxCol++) {
      const cells: React.ReactNode[] = []
      for (let cellRow = 0; cellRow < 3; cellRow++) {
        for (let cellCol = 0; cellCol < 3; cellCol++) {
          const row = boxRow * 3 + cellRow
          const col = boxCol * 3 + cellCol
          const key = `${row}-${col}`
          cells.push(
            <SudokuCell
              key={key}
              position={{ row, col }}
              value={board[row]![col]!.value}
              isGiven={board[row]![col]!.isGiven}
              isError={board[row]![col]!.isError}
              isSelected={selectedCell?.row === row && selectedCell?.col === col}
              isHighlighted={highlightedCells.has(key)}
              isMatching={matchingValues.has(key)}
              notes={board[row]![col]!.notes}
            />,
          )
        }
      }
      boxes.push(cells)
    }
  }

  return (
    <div className="max-w-[468px] mx-auto animate-fade-in">
      <div className="bg-box-border p-[2px] shadow-lg" role="grid" aria-label="Sudoku board">
        <div className="grid grid-cols-3 gap-[2px]">
          {boxes.map((boxCells, i) => (
            <div key={i} className="grid grid-cols-3 gap-[1px] bg-cell-border">
              {boxCells}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
})
