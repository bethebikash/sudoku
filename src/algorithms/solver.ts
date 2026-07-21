import type { CellValue } from '../types/sudoku'
import { BOARD_SIZE } from '../constants'
import { isValidPlacement, isBoardValid } from './validator'

type Board = CellValue[][]

export function solveSudoku(board: Board): Board | null {
  if (!isBoardValid(board)) {
    return null
  }

  const solution = cloneBoardValues(board)
  if (solveBoard(solution)) {
    return solution
  }
  return null
}

function cloneBoardValues(board: Board): Board {
  return board.map((row) => [...row])
}

function solveBoard(board: Board): boolean {
  for (let row = 0; row < BOARD_SIZE; row++) {
    for (let col = 0; col < BOARD_SIZE; col++) {
      if (board[row]?.[col] === null) {
        const numbers = shuffleArray([1, 2, 3, 4, 5, 6, 7, 8, 9])
        for (const num of numbers) {
          if (isValidPlacement(board, row, col, num)) {
            board[row]![col] = num
            if (solveBoard(board)) return true
            board[row]![col] = null
          }
        }
        return false
      }
    }
  }
  return true
}

function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array]
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    const temp = shuffled[i]!
    shuffled[i] = shuffled[j]!
    shuffled[j] = temp
  }
  return shuffled
}

export function countSolutions(
  board: Board,
  limit: number = 2
): number {
  let count = 0

  function solve(b: Board): boolean {
    for (let row = 0; row < BOARD_SIZE; row++) {
      for (let col = 0; col < BOARD_SIZE; col++) {
        if (b[row]?.[col] === null) {
          for (let num = 1; num <= 9; num++) {
            if (isValidPlacement(b, row, col, num)) {
              b[row]![col] = num
              if (solve(b)) return true
              b[row]![col] = null
            }
          }
          return false
        }
      }
    }
    count++
    return count >= limit
  }

  solve(cloneBoardValues(board))
  return count
}
