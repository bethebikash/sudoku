import { createWorker, OEM, PSM } from 'tesseract.js'
import type { Worker } from 'tesseract.js'
import { solveSudoku } from '../algorithms/solver'
import { isBoardValid } from '../algorithms/validator'
import { extractGridCells } from './sudokuImage'
import type { GridCell, OcrSource } from './sudokuImage'

export interface OcrProgress {
  done: number
  total: number
  stage: string
}

export interface OcrResult {
  givens: (number | null)[][]
  solution: number[][]
}

const WORKER_COUNT = 2
const MIN_GIVENS = 17

async function createOcrWorker(): Promise<Worker> {
  const worker = await createWorker('eng', OEM.LSTM_ONLY)
  await worker.setParameters({
    tessedit_pageseg_mode: PSM.SINGLE_CHAR,
    tessedit_char_whitelist: '123456789',
  })
  return worker
}

export function parseDigit(text: string): number | null {
  const match = text.replace(/[^0-9]/g, '')
  if (match.length !== 1) return null
  const digit = Number(match)
  return digit >= 1 && digit <= 9 ? digit : null
}

async function recognizeCells(
  cells: GridCell[],
  indices: number[],
  onProgress: (done: number) => void,
): Promise<(number | null)[]> {
  const results: (number | null)[] = new Array(cells.length).fill(null)
  if (indices.length === 0) return results

  const workers = await Promise.all(Array.from({ length: WORKER_COUNT }, () => createOcrWorker()))
  let done = 0
  try {
    const buckets: number[][] = Array.from({ length: WORKER_COUNT }, () => [])
    indices.forEach((idx, i) => buckets[i % WORKER_COUNT]!.push(idx))
    await Promise.all(
      buckets.map(async (bucket, workerIndex) => {
        for (const idx of bucket) {
          const cell = cells[idx]!
          if (!cell.canvas) continue
          try {
            const { data } = await workers[workerIndex]!.recognize(cell.canvas)
            results[idx] = parseDigit(data.text)
          } catch {
            results[idx] = null
          }
          done++
          onProgress(done)
        }
      }),
    )
  } finally {
    await Promise.all(workers.map((w) => w.terminate()))
  }
  return results
}

export async function solveSudokuFromImage(
  image: OcrSource,
  onProgress?: (progress: OcrProgress) => void,
): Promise<OcrResult> {
  onProgress?.({ done: 0, total: 1, stage: 'Detecting the grid…' })
  const cells = extractGridCells(image)
  if (!cells) {
    throw new Error(
      'Could not detect the Sudoku grid. Use a clear, front-facing screenshot of the full board.',
    )
  }

  const indices = cells.map((cell, i) => (cell.isEmpty ? -1 : i)).filter((i) => i >= 0)

  onProgress?.({ done: 0, total: indices.length, stage: 'Reading digits…' })
  const digits = await recognizeCells(cells, indices, (done) =>
    onProgress?.({ done, total: indices.length, stage: 'Reading digits…' }),
  )

  const givens: (number | null)[][] = Array.from({ length: 9 }, () =>
    Array.from({ length: 9 }, () => null),
  )
  for (let i = 0; i < 81; i++) {
    const row = Math.floor(i / 9)
    const col = i % 9
    givens[row]![col] = digits[i] ?? null
  }

  const givenCount = givens.reduce((acc, row) => acc + row.filter((v) => v !== null).length, 0)
  if (givenCount < MIN_GIVENS) {
    throw new Error(
      `Only ${givenCount} digits were detected. Try a clearer screenshot with the full board visible.`,
    )
  }
  if (!isBoardValid(givens)) {
    throw new Error('The detected puzzle has conflicts. Try a clearer screenshot of the board.')
  }

  onProgress?.({ done: indices.length, total: indices.length, stage: 'Solving…' })
  const solved = solveSudoku(givens)
  if (!solved) {
    throw new Error('This puzzle could not be solved. It may have been read incorrectly.')
  }
  const solution = solved.map((row) => row.map((v) => v!))

  return { givens, solution }
}
