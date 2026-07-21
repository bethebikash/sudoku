import type { CellValue } from '../types/sudoku'
import { BOARD_SIZE } from '../constants'

type Board = CellValue[][]

export function createEmptyBoard(): Board {
  return Array.from({ length: BOARD_SIZE }, () =>
    Array.from({ length: BOARD_SIZE }, () => null)
  )
}

export function cloneBoard(board: Board): Board {
  return board.map((row) => [...row])
}

export function getRow(board: Board, row: number): CellValue[] {
  return [...(board[row] ?? [])]
}

export function getCol(board: Board, col: number): CellValue[] {
  return board.map((row) => row[col] ?? null)
}

export function getBox(
  board: Board,
  row: number,
  col: number
): CellValue[] {
  const startRow = Math.floor(row / 3) * 3
  const startCol = Math.floor(col / 3) * 3
  const values: CellValue[] = []
  for (let r = startRow; r < startRow + 3; r++) {
    for (let c = startCol; c < startCol + 3; c++) {
      values.push(board[r]?.[c] ?? null)
    }
  }
  return values
}

export function isValidPlacement(
  board: Board,
  row: number,
  col: number,
  value: number
): boolean {
  const rowValues = getRow(board, row)
  const colValues = getCol(board, col)
  const boxValues = getBox(board, row, col)

  if (rowValues.includes(value)) return false
  if (colValues.includes(value)) return false
  if (boxValues.includes(value)) return false

  return true
}

export function isBoardComplete(board: Board): boolean {
  for (let row = 0; row < BOARD_SIZE; row++) {
    for (let col = 0; col < BOARD_SIZE; col++) {
      if (board[row]?.[col] === null) return false
    }
  }
  return true
}

export function isBoardValid(board: Board): boolean {
  for (let row = 0; row < BOARD_SIZE; row++) {
    const rowValues = getRow(board, row)
    const filledRow = rowValues.filter((v): v is number => v !== null)
    if (new Set(filledRow).size !== filledRow.length) return false
  }

  for (let col = 0; col < BOARD_SIZE; col++) {
    const colValues = getCol(board, col)
    const filledCol = colValues.filter((v): v is number => v !== null)
    if (new Set(filledCol).size !== filledCol.length) return false
  }

  for (let boxRow = 0; boxRow < 3; boxRow++) {
    for (let boxCol = 0; boxCol < 3; boxCol++) {
      const boxValues = getBox(board, boxRow * 3, boxCol * 3)
      const filledBox = boxValues.filter((v): v is number => v !== null)
      if (new Set(filledBox).size !== filledBox.length) return false
    }
  }

  return true
}
