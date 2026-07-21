import { describe, it, expect } from 'vitest'
import { generatePuzzle } from '../generator'
import { isBoardValid, isBoardComplete } from '../validator'
import { BOARD_SIZE } from '../../constants'

describe('generator', () => {
  describe('generatePuzzle', () => {
    it('generates a valid easy puzzle', () => {
      const { puzzle, solution } = generatePuzzle('easy')
      expect(puzzle).toHaveLength(BOARD_SIZE)
      for (const row of puzzle) {
        expect(row).toHaveLength(BOARD_SIZE)
      }
      expect(isBoardValid(puzzle)).toBe(true)
      expect(solution).toHaveLength(BOARD_SIZE)
      expect(isBoardComplete(solution)).toBe(true)
      expect(isBoardValid(solution)).toBe(true)
    }, 10000)

    it('generates a valid medium puzzle', () => {
      const { puzzle, solution } = generatePuzzle('medium')
      expect(isBoardValid(puzzle)).toBe(true)
      expect(isBoardComplete(solution)).toBe(true)
    }, 10000)

    it('generates a valid hard puzzle', () => {
      const { puzzle, solution } = generatePuzzle('hard')
      expect(isBoardValid(puzzle)).toBe(true)
      expect(isBoardComplete(solution)).toBe(true)
    }, 15000)

    it('generates a valid expert puzzle', () => {
      const { puzzle, solution } = generatePuzzle('expert')
      expect(isBoardValid(puzzle)).toBe(true)
      expect(isBoardComplete(solution)).toBe(true)
    }, 30000)

    it('generates different puzzles each time', () => {
      const p1 = generatePuzzle('easy')
      const p2 = generatePuzzle('easy')
      expect(JSON.stringify(p1.puzzle)).not.toBe(JSON.stringify(p2.puzzle))
    })

    it('solution matches puzzle constraints', () => {
      const { puzzle, solution } = generatePuzzle('medium')
      for (let r = 0; r < BOARD_SIZE; r++) {
        for (let c = 0; c < BOARD_SIZE; c++) {
          if (puzzle[r]![c] !== null) {
            expect(solution[r]![c]).toBe(puzzle[r]![c])
          }
        }
      }
    })
  })
})
