import { describe, it, expect } from 'vitest'
import {
  createEmptyBoard,
  cloneBoard,
  getRow,
  getCol,
  getBox,
  isValidPlacement,
  isBoardComplete,
  isBoardValid,
} from '../validator'

describe('validator', () => {
  describe('createEmptyBoard', () => {
    it('creates a 9x9 board of nulls', () => {
      const board = createEmptyBoard()
      expect(board).toHaveLength(9)
      for (const row of board) {
        expect(row).toHaveLength(9)
        for (const cell of row) {
          expect(cell).toBeNull()
        }
      }
    })
  })

  describe('cloneBoard', () => {
    it('creates an independent copy', () => {
      const board = createEmptyBoard()
      board[0]![0] = 5
      const cloned = cloneBoard(board)
      cloned[0]![0] = 3
      expect(board[0]![0]).toBe(5)
      expect(cloned[0]![0]).toBe(3)
    })
  })

  describe('getRow / getCol / getBox', () => {
    it('returns correct row values', () => {
      const board = createEmptyBoard()
      board[0]![0] = 1
      board[0]![1] = 2
      board[0]![2] = 3
      const row = getRow(board, 0)
      expect(row.slice(0, 3)).toEqual([1, 2, 3])
    })

    it('returns correct column values', () => {
      const board = createEmptyBoard()
      board[0]![0] = 1
      board[1]![0] = 2
      board[2]![0] = 3
      const col = getCol(board, 0)
      expect(col.slice(0, 3)).toEqual([1, 2, 3])
    })

    it('returns correct box values', () => {
      const board = createEmptyBoard()
      board[0]![0] = 1
      board[1]![1] = 2
      board[2]![2] = 3
      const box = getBox(board, 0, 0)
      expect(box).toContain(1)
      expect(box).toContain(2)
      expect(box).toContain(3)
    })
  })

  describe('isValidPlacement', () => {
    it('allows valid placement', () => {
      const board = createEmptyBoard()
      expect(isValidPlacement(board, 0, 0, 1)).toBe(true)
    })

    it('rejects duplicate in row', () => {
      const board = createEmptyBoard()
      board[0]![0] = 1
      expect(isValidPlacement(board, 0, 1, 1)).toBe(false)
    })

    it('rejects duplicate in column', () => {
      const board = createEmptyBoard()
      board[0]![0] = 1
      expect(isValidPlacement(board, 1, 0, 1)).toBe(false)
    })

    it('rejects duplicate in box', () => {
      const board = createEmptyBoard()
      board[0]![0] = 1
      expect(isValidPlacement(board, 1, 1, 1)).toBe(false)
    })
  })

  describe('isBoardComplete', () => {
    it('returns false for empty board', () => {
      expect(isBoardComplete(createEmptyBoard())).toBe(false)
    })

    it('returns true for full board', () => {
      const board = createEmptyBoard()
      for (let r = 0; r < 9; r++) {
        for (let c = 0; c < 9; c++) {
          board[r]![c] = ((r * 9 + c) % 9) + 1
        }
      }
      expect(isBoardComplete(board)).toBe(true)
    })
  })

  describe('isBoardValid', () => {
    it('validates empty board as valid', () => {
      expect(isBoardValid(createEmptyBoard())).toBe(true)
    })

    it('detects duplicate in row', () => {
      const board = createEmptyBoard()
      board[0]![0] = 1
      board[0]![1] = 1
      expect(isBoardValid(board)).toBe(false)
    })

    it('detects duplicate in column', () => {
      const board = createEmptyBoard()
      board[0]![0] = 1
      board[1]![0] = 1
      expect(isBoardValid(board)).toBe(false)
    })

    it('detects duplicate in box', () => {
      const board = createEmptyBoard()
      board[0]![0] = 1
      board[1]![1] = 1
      expect(isBoardValid(board)).toBe(false)
    })
  })
})
