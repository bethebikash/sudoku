import { describe, it, expect } from 'vitest'
import {
  otsuThreshold,
  thresholdGray,
  clusterLines,
  findGridLines,
  computeCellBounds,
} from '../sudokuImage'
import { parseDigit } from '../sudokuOcr'

function makeBinary(width: number, height: number, rows: number[], cols: number[]): Uint8Array {
  const binary = new Uint8Array(width * height)
  for (const y of rows) for (let x = 0; x < width; x++) binary[y * width + x] = 1
  for (const x of cols) for (let y = 0; y < height; y++) binary[y * width + x] = 1
  return binary
}

describe('otsuThreshold', () => {
  it('separates a bimodal distribution', () => {
    const gray = new Uint8Array(200)
    for (let i = 0; i < 100; i++) gray[i] = 10 + (i % 30)
    for (let i = 100; i < 200; i++) gray[i] = 150 + (i % 40)
    const t = otsuThreshold(gray)
    expect(t).toBeGreaterThan(50)
    expect(t).toBeLessThan(140)
  })

  it('handles uniform input without crashing', () => {
    const gray = new Uint8Array(100).fill(128)
    expect(() => otsuThreshold(gray)).not.toThrow()
  })
})

describe('thresholdGray', () => {
  it('marks pixels darker than threshold as 1', () => {
    const gray = new Uint8Array([10, 100, 200])
    const out = thresholdGray(gray, 150)
    expect(Array.from(out)).toEqual([1, 1, 0])
  })
})

describe('clusterLines', () => {
  it('merges nearby indices and splits distant ones', () => {
    const lines = clusterLines([2, 3, 4, 50, 51, 90], [5, 5, 5, 8, 8, 10], 5)
    expect(lines.map((l) => l.center)).toEqual([3, 51, 90])
    expect(lines.map((l) => l.strength)).toEqual([15, 16, 10])
  })
})

describe('findGridLines', () => {
  const rows = [0, 10, 20, 30, 40, 50, 60, 70, 80, 90]
  const cols = [0, 11, 22, 33, 44, 55, 66, 77, 88, 99]

  it('finds all 10 horizontal and vertical lines', () => {
    const binary = makeBinary(120, 120, rows, cols)
    const { rows: foundRows, cols: foundCols } = findGridLines(binary, 120, 120)
    expect(foundRows).toHaveLength(10)
    expect(foundCols).toHaveLength(10)
    for (const y of rows) expect(foundRows).toContain(y)
    for (const x of cols) expect(foundCols).toContain(x)
  })

  it('returns empty when there is no dark content', () => {
    const binary = new Uint8Array(100 * 100)
    expect(findGridLines(binary, 100, 100)).toEqual({ rows: [], cols: [] })
  })
})

describe('computeCellBounds', () => {
  it('uses 10 lines directly as the cell boundaries', () => {
    const lines = Array.from({ length: 10 }, (_, i) => i * 10)
    const bounds = computeCellBounds(lines, lines)!
    expect(bounds.rows).toHaveLength(10)
    expect(bounds.rows).toEqual([0, 10, 20, 30, 40, 50, 60, 70, 80, 90])
    expect(bounds.cols).toEqual([0, 10, 20, 30, 40, 50, 60, 70, 80, 90])
  })

  it('falls back to equal split when fewer lines are found', () => {
    const bounds = computeCellBounds([0, 90], [0, 90])!
    expect(bounds.rows).toEqual([0, 10, 20, 30, 40, 50, 60, 70, 80, 90])
    expect(bounds.cols).toEqual([0, 10, 20, 30, 40, 50, 60, 70, 80, 90])
  })

  it('returns null when too few lines exist', () => {
    expect(computeCellBounds([], [])).toBeNull()
    expect(computeCellBounds([0], [0])).toBeNull()
  })
})

describe('parseDigit', () => {
  it('parses a single digit', () => {
    expect(parseDigit('5')).toBe(5)
    expect(parseDigit(' 3\n')).toBe(3)
  })

  it('returns null for empty or multi-character output', () => {
    expect(parseDigit('')).toBeNull()
    expect(parseDigit('12')).toBeNull()
    expect(parseDigit('abc')).toBeNull()
    expect(parseDigit('0')).toBeNull()
  })
})
