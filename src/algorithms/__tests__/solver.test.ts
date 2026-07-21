import { describe, it, expect } from 'vitest'
import { solveSudoku } from '../solver'
import { createEmptyBoard, isBoardComplete } from '../validator'

describe('solver', () => {
  describe('solveSudoku', () => {
    it('solves a valid partial board', () => {
      const board = createEmptyBoard()
      const given = [
        [5, 3, 0, 0, 7, 0, 0, 0, 0],
        [6, 0, 0, 1, 9, 5, 0, 0, 0],
        [0, 9, 8, 0, 0, 0, 0, 6, 0],
        [8, 0, 0, 0, 6, 0, 0, 0, 3],
        [4, 0, 0, 8, 0, 3, 0, 0, 1],
        [7, 0, 0, 0, 2, 0, 0, 0, 6],
        [0, 6, 0, 0, 0, 0, 2, 8, 0],
        [0, 0, 0, 4, 1, 9, 0, 0, 5],
        [0, 0, 0, 0, 8, 0, 0, 7, 9],
      ]
      for (let r = 0; r < 9; r++) {
        for (let c = 0; c < 9; c++) {
          board[r]![c] = given[r]![c]! || null
        }
      }
      const solution = solveSudoku(board)
      expect(solution).not.toBeNull()
      expect(isBoardComplete(solution!)).toBe(true)
    })

    it('returns null for unsolvable board', () => {
      const board = createEmptyBoard()
      const unsolvable = [
        [0, 0, 0, 0, 0, 0, 0, 0, 0],
        [0, 0, 0, 0, 0, 0, 0, 0, 0],
        [0, 0, 0, 0, 0, 0, 0, 0, 0],
        [0, 0, 0, 0, 0, 0, 0, 0, 0],
        [0, 0, 0, 0, 0, 0, 0, 0, 0],
        [0, 0, 0, 0, 0, 0, 0, 0, 0],
        [0, 0, 0, 0, 0, 0, 0, 0, 0],
        [0, 0, 0, 0, 0, 0, 0, 0, 0],
        [1, 1, 0, 0, 0, 0, 0, 0, 0],
      ]
      for (let r = 0; r < 9; r++) {
        for (let c = 0; c < 9; c++) {
          board[r]![c] = unsolvable[r]![c]! || null
        }
      }
      const solution = solveSudoku(board)
      expect(solution).toBeNull()
    }, 15000)

    it('preserves given values in solution', () => {
      const board = createEmptyBoard()
      board[0]![0] = 5
      board[8]![8] = 9
      const solution = solveSudoku(board)
      expect(solution).not.toBeNull()
      expect(solution![0]![0]).toBe(5)
      expect(solution![8]![8]).toBe(9)
    }, 15000)
  })
})
