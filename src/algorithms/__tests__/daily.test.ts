import { describe, it, expect } from 'vitest'
import { generatePuzzle, getDailySeed } from '../generator'

describe('daily seed', () => {
  it('getDailySeed returns consistent value for same date', () => {
    const d1 = new Date(2025, 5, 15)
    const d2 = new Date(2025, 5, 15)
    expect(getDailySeed(d1)).toBe(getDailySeed(d2))
  })

  it('getDailySeed returns different values for different dates', () => {
    const d1 = new Date(2025, 5, 15)
    const d2 = new Date(2025, 5, 16)
    expect(getDailySeed(d1)).not.toBe(getDailySeed(d2))
  })

  it('same seed produces same puzzle', () => {
    const seed = 20250615
    const p1 = generatePuzzle('easy', seed)
    const p2 = generatePuzzle('easy', seed)
    expect(p1.puzzle).toEqual(p2.puzzle)
    expect(p1.solution).toEqual(p2.solution)
  })

  it('different seeds produce different puzzles', () => {
    const p1 = generatePuzzle('easy', 20250615)
    const p2 = generatePuzzle('easy', 20250616)
    expect(p1.puzzle).not.toEqual(p2.puzzle)
  })

  it('seeded puzzle is valid', () => {
    const result = generatePuzzle('medium', 20250615)
    expect(result.puzzle).toHaveLength(9)
    expect(result.solution).toHaveLength(9)
    for (const row of result.puzzle) {
      expect(row).toHaveLength(9)
    }
  })
})
