import type { Board } from '../types/sudoku'

export interface HistoryEntry {
  board: Board
}

export interface PersistedGame {
  board: Board
  solution: number[][]
  difficulty: import('../types/sudoku').Difficulty
  mistakes: number
  maxMistakes: number
  isGameComplete: boolean
  isGameOver: boolean
  isPaused: boolean
  isPlaying: boolean
  isSolved: boolean
  isNotesMode: boolean
  hintsUsed: number
  history: HistoryEntry[]
  historyIndex: number
  elapsedMs: number
}

export function puzzleToBoard(puzzle: (number | null)[][]): Board {
  return puzzle.map((row) =>
    row.map((val) => ({
      value: val,
      isGiven: val !== null,
      isError: false,
      notes: [] as number[],
    })),
  )
}

export function removeNoteFromPeers(board: Board, row: number, col: number, value: number): Board {
  return board.map((r, ri) =>
    r.map((c, ci) => {
      if (ri === row && ci === col) return c
      const sameRow = ri === row
      const sameCol = ci === col
      const sameBox =
        Math.floor(ri / 3) === Math.floor(row / 3) && Math.floor(ci / 3) === Math.floor(col / 3)
      if ((sameRow || sameCol || sameBox) && c.notes.includes(value)) {
        return { ...c, notes: c.notes.filter((n) => n !== value) }
      }
      return c
    }),
  )
}

export function loadPersistedGame(): PersistedGame | null {
  try {
    const raw = localStorage.getItem('sudoku-game')
    if (raw) return JSON.parse(raw)
  } catch {
    /* ignore */
  }
  return null
}

export function persistGameState(state: PersistedGame) {
  try {
    localStorage.setItem('sudoku-game', JSON.stringify(state))
  } catch {
    /* ignore */
  }
}

export function clearPersistedGame() {
  try {
    localStorage.removeItem('sudoku-game')
  } catch {
    /* ignore */
  }
}
