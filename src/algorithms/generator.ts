import type { CellValue } from '../types/sudoku'
import { BOARD_SIZE, DIFFICULTY_CONFIG } from '../constants'
import type { Difficulty } from '../types/sudoku'
import { createEmptyBoard, isValidPlacement } from './validator'

type Board = CellValue[][]

export interface GeneratedPuzzle {
  puzzle: Board
  solution: number[][]
}

function mulberry32(seed: number): () => number {
  let s = seed | 0
  return () => {
    s = (s + 0x6d2b79f5) | 0
    let t = Math.imul(s ^ (s >>> 15), 1 | s)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

let currentRandom: () => number = Math.random

function seededRandom(): number {
  return currentRandom()
}

export function generatePuzzle(difficulty: Difficulty, seed?: number): GeneratedPuzzle {
  const prevRandom = currentRandom
  if (seed !== undefined) {
    currentRandom = mulberry32(seed)
  }
  const solution = generateFullBoard()
  const solutionValues = solution.map((row) => row.map((v) => v as number))
  const puzzle = removeCells(solution, DIFFICULTY_CONFIG[difficulty].removeCount)
  currentRandom = prevRandom
  return { puzzle, solution: solutionValues }
}

export function getDailySeed(date?: Date): number {
  const d = date ?? new Date()
  return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate()
}

function generateFullBoard(): Board {
  const board = createEmptyBoard()
  fillBoard(board)
  return board
}

function fillBoard(board: Board): boolean {
  for (let row = 0; row < BOARD_SIZE; row++) {
    for (let col = 0; col < BOARD_SIZE; col++) {
      if (board[row]?.[col] === null) {
        const numbers = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9])
        for (const num of numbers) {
          if (isValidPlacement(board, row, col, num)) {
            board[row]![col] = num
            if (fillBoard(board)) return true
            board[row]![col] = null
          }
        }
        return false
      }
    }
  }
  return true
}

function hasUniqueSolution(board: Board): boolean {
  let count = 0

  function solve(b: Board): boolean {
    if (count > 1) return true
    for (let row = 0; row < BOARD_SIZE; row++) {
      for (let col = 0; col < BOARD_SIZE; col++) {
        if (b[row]![col] === null) {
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
    return false
  }

  solve(board.map((r) => [...r]))
  return count === 1
}

function removeCells(board: Board, count: number): Board {
  const puzzle = board.map((row) => [...row])
  const positions: [number, number][] = []

  for (let row = 0; row < BOARD_SIZE; row++) {
    for (let col = 0; col < BOARD_SIZE; col++) {
      positions.push([row, col])
    }
  }

  const shuffledPositions = shuffle(positions)
  let removed = 0

  for (const [row, col] of shuffledPositions) {
    if (removed >= count) break

    const backup: CellValue = puzzle[row]![col]!
    puzzle[row]![col] = null

    if (hasUniqueSolution(puzzle)) {
      removed++
    } else {
      puzzle[row]![col] = backup
    }
  }

  return puzzle
}

function shuffle<T>(array: T[]): T[] {
  const shuffled = [...array]
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(seededRandom() * (i + 1))
    const temp = shuffled[i]!
    shuffled[i] = shuffled[j]!
    shuffled[j] = temp
  }
  return shuffled
}
