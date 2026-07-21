import { create } from 'zustand'
import type { Board, Difficulty, GameState, Position } from '../types/sudoku'
import { generatePuzzle, getDailySeed } from '../algorithms/generator'
import { isBoardComplete } from '../algorithms/validator'
import { MAX_MISTAKES } from '../constants'

function puzzleToBoard(puzzle: (number | null)[][]): Board {
  return puzzle.map((row) =>
    row.map((val) => ({
      value: val,
      isGiven: val !== null,
      isError: false,
      notes: [],
    }))
  )
}

function removeNoteFromPeers(board: Board, row: number, col: number, value: number): Board {
  return board.map((r, ri) =>
    r.map((c, ci) => {
      if (ri === row && ci === col) return c
      const sameRow = ri === row
      const sameCol = ci === col
      const sameBox =
        Math.floor(ri / 3) === Math.floor(row / 3) &&
        Math.floor(ci / 3) === Math.floor(col / 3)
      if ((sameRow || sameCol || sameBox) && c.notes.includes(value)) {
        return { ...c, notes: c.notes.filter((n) => n !== value) }
      }
      return c
    })
  )
}

interface HistoryEntry {
  board: Board
}

interface GameStore extends GameState {
  history: HistoryEntry[]
  historyIndex: number
  startNewGame: (difficulty: Difficulty, seed?: number) => void
  startDailyChallenge: () => void
  restartGame: () => void
  resetBoard: () => void
  solvePuzzle: () => void
  selectCell: (pos: Position | null) => void
  enterValue: (value: number) => void
  deleteValue: () => void
  undo: () => void
  redo: () => void
  giveHint: () => void
  togglePause: () => void
  toggleNotesMode: () => void
  setPlaying: (playing: boolean) => void
  restoreGame: () => PersistedGame | null
  clearPersistedGame: () => void
}

let lastPuzzle: (number | null)[][] | null = null
let lastSolution: number[][] | null = null

interface PersistedGame {
  board: Board
  solution: number[][]
  difficulty: Difficulty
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

function loadPersistedGame(): PersistedGame | null {
  try {
    const raw = localStorage.getItem('sudoku-game')
    if (raw) return JSON.parse(raw)
  } catch { /* ignore */ }
  return null
}

function clearPersistedGame() {
  try { localStorage.removeItem('sudoku-game') } catch { /* ignore */ }
}

export const useGameStore = create<GameStore>((set, get) => ({
  board: [],
  solution: [],
  selectedCell: null,
  difficulty: 'easy',
  mistakes: 0,
  maxMistakes: MAX_MISTAKES,
  isGameComplete: false,
  isGameOver: false,
  isPaused: false,
  isPlaying: false,
  isSolved: false,
  isNotesMode: false,
  hintsUsed: 0,
  history: [],
  historyIndex: -1,

  startNewGame: (difficulty: Difficulty, seed?: number) => {
    const { puzzle, solution } = generatePuzzle(difficulty, seed)
    lastPuzzle = puzzle
    lastSolution = solution
    const board = puzzleToBoard(puzzle)
    let maxMistakes = MAX_MISTAKES
    try {
      const settings = JSON.parse(localStorage.getItem('sudoku-settings') ?? '{}')
      if (settings.maxMistakes !== undefined) maxMistakes = settings.maxMistakes
    } catch { /* ignore */ }
    set({
      board,
      solution,
      selectedCell: null,
      difficulty,
      mistakes: 0,
      maxMistakes,
      isGameComplete: false,
      isGameOver: false,
      isPaused: false,
      isPlaying: true,
      isSolved: false,
      isNotesMode: false,
      hintsUsed: 0,
      history: [{ board }],
      historyIndex: 0,
    })
  },

  startDailyChallenge: () => {
    const seed = getDailySeed()
    const { puzzle, solution } = generatePuzzle('medium', seed)
    lastPuzzle = puzzle
    lastSolution = solution
    const board = puzzleToBoard(puzzle)
    let maxMistakes = MAX_MISTAKES
    try {
      const settings = JSON.parse(localStorage.getItem('sudoku-settings') ?? '{}')
      if (settings.maxMistakes !== undefined) maxMistakes = settings.maxMistakes
    } catch { /* ignore */ }
    set({
      board,
      solution,
      selectedCell: null,
      difficulty: 'medium',
      mistakes: 0,
      maxMistakes,
      isGameComplete: false,
      isGameOver: false,
      isPaused: false,
      isPlaying: true,
      isSolved: false,
      isNotesMode: false,
      hintsUsed: 0,
      history: [{ board }],
      historyIndex: 0,
    })
  },

  restartGame: () => {
    if (lastPuzzle) {
      const board = puzzleToBoard(lastPuzzle)
      set({
        board,
        solution: lastSolution!,
        selectedCell: null,
        mistakes: 0,
        isGameComplete: false,
        isGameOver: false,
        isPaused: false,
        isPlaying: true,
        isSolved: false,
        isNotesMode: false,
        hintsUsed: 0,
        history: [{ board }],
        historyIndex: 0,
      })
    }
  },

  resetBoard: () => {
    if (lastPuzzle) {
      const board = puzzleToBoard(lastPuzzle)
      set({
        board,
        selectedCell: null,
        mistakes: 0,
        isGameComplete: false,
        isGameOver: false,
        isSolved: false,
        isNotesMode: false,
        hintsUsed: 0,
        history: [{ board }],
        historyIndex: 0,
      })
    }
  },

  solvePuzzle: () => {
    const { solution } = get()
    if (solution.length === 0) return
    set({
      board: solution.map((row) =>
        row.map((val) => ({
          value: val,
          isGiven: true,
          isError: false,
          notes: [],
        }))
      ),
      selectedCell: null,
      isGameComplete: false,
      isGameOver: false,
      isPlaying: false,
      isSolved: true,
    })
  },

  selectCell: (pos: Position | null) => {
    const { isGameComplete, isGameOver, isPaused } = get()
    if (isGameComplete || isGameOver || isPaused) return
    set({ selectedCell: pos })
  },

  enterValue: (value: number) => {
    const { board, selectedCell, solution, mistakes, isGameComplete, isGameOver, isPaused, isNotesMode, history, historyIndex } = get()
    if (!selectedCell || isGameComplete || isGameOver || isPaused) return

    const { row, col } = selectedCell
    const cell = board[row]?.[col]
    if (!cell || cell.isGiven) return

    if (isNotesMode) {
      if (cell.value !== null) return
      const hasNote = cell.notes.includes(value)
      const newBoard = board.map((r, ri) =>
        r.map((c, ci) => {
          if (ri === row && ci === col) {
            return {
              ...c,
              notes: hasNote
                ? c.notes.filter((n) => n !== value)
                : [...c.notes, value],
            }
          }
          return c
        })
      )
      const truncated = history.slice(0, historyIndex + 1)
      const newHistory = [...truncated, { board: newBoard, mistakes }]
      set({ board: newBoard, history: newHistory, historyIndex: newHistory.length - 1 })
      return
    }

    const correctValue = solution[row]?.[col]
    if (cell.value === correctValue) return
    const isError = correctValue !== value

    let newBoard = board.map((r, ri) =>
      r.map((c, ci) => {
        if (ri === row && ci === col) {
          return { ...c, value, isError, notes: [] }
        }
        return c
      })
    )

    if (!isError) {
      try {
        const settings = JSON.parse(localStorage.getItem('sudoku-settings') ?? '{}')
        if (settings.autoRemoveNotes !== false) {
          newBoard = removeNoteFromPeers(newBoard, row, col, value)
        }
      } catch {
        newBoard = removeNoteFromPeers(newBoard, row, col, value)
      }
    }

    const newMistakes = isError ? mistakes + 1 : mistakes
    const gameOver = newMistakes >= MAX_MISTAKES
    const isComplete = !gameOver && isBoardComplete(
      newBoard.map((r) => r.map((c) => c.value))
    )

    const truncated = history.slice(0, historyIndex + 1)
    const newHistory = [...truncated, { board: newBoard }]
    set({
      board: newBoard,
      mistakes: newMistakes,
      isGameOver: gameOver,
      isGameComplete: isComplete,
      isPlaying: !gameOver && !isComplete,
      history: newHistory,
      historyIndex: newHistory.length - 1,
    })
  },

  deleteValue: () => {
    const { board, selectedCell, isGameComplete, isGameOver, isPaused, history, historyIndex } = get()
    if (!selectedCell || isGameComplete || isGameOver || isPaused) return

    const { row, col } = selectedCell
    const cell = board[row]?.[col]
    if (!cell || cell.isGiven) return

    const newBoard = board.map((r, ri) =>
      r.map((c, ci) => {
        if (ri === row && ci === col) {
          return { ...c, value: null, isError: false, notes: [] }
        }
        return c
      })
    )

    const truncated = history.slice(0, historyIndex + 1)
    const newHistory = [...truncated, { board: newBoard }]
    set({ board: newBoard, history: newHistory, historyIndex: newHistory.length - 1 })
  },

  undo: () => {
    const { history, historyIndex, isGameComplete, isGameOver } = get()
    if (historyIndex <= 0 || isGameComplete || isGameOver) return
    const newIndex = historyIndex - 1
    const entry = history[newIndex]
    if (!entry) return
    set({
      board: entry.board,
      historyIndex: newIndex,
      selectedCell: null,
    })
  },

  redo: () => {
    const { history, historyIndex, isGameComplete, isGameOver } = get()
    if (historyIndex >= history.length - 1 || isGameComplete || isGameOver) return
    const newIndex = historyIndex + 1
    const entry = history[newIndex]
    if (!entry) return
    set({
      board: entry.board,
      historyIndex: newIndex,
      selectedCell: null,
    })
  },

  giveHint: () => {
    const { board, solution, isGameComplete, isGameOver, isPaused, history, historyIndex, hintsUsed } = get()
    if (isGameComplete || isGameOver || isPaused) return

    const emptyCells: { row: number; col: number }[] = []
    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 9; c++) {
        const cell = board[r]![c]!
        if (!cell.isGiven && cell.value !== solution[r]![c]) {
          emptyCells.push({ row: r, col: c })
        }
      }
    }
    if (emptyCells.length === 0) return

    const target = emptyCells[Math.floor(Math.random() * emptyCells.length)]!
    const correctValue = solution[target.row]![target.col]!

    const newBoard = board.map((r, ri) =>
      r.map((c, ci) => {
        if (ri === target.row && ci === target.col) {
          return { ...c, value: correctValue, isError: false, notes: [] }
        }
        return c
      })
    )

    const newBoardValues = newBoard.map((r) => r.map((c) => c.value))
    const isComplete = isBoardComplete(newBoardValues)

    const truncated = history.slice(0, historyIndex + 1)
    const newHistory = [...truncated, { board: newBoard }]
    set({
      board: newBoard,
      hintsUsed: hintsUsed + 1,
      isGameComplete: isComplete,
      isPlaying: !isComplete,
      selectedCell: { row: target.row, col: target.col },
      history: newHistory,
      historyIndex: newHistory.length - 1,
    })
  },

  togglePause: () => {
    const { isPlaying, isGameComplete, isGameOver } = get()
    if (!isPlaying || isGameComplete || isGameOver) return
    set((state) => ({ isPaused: !state.isPaused }))
  },

  toggleNotesMode: () => {
    set((state) => ({ isNotesMode: !state.isNotesMode }))
  },

  setPlaying: (playing: boolean) => {
    set({ isPlaying: playing })
  },

  restoreGame: () => {
    const data = loadPersistedGame()
    if (!data) return null
    lastPuzzle = data.board.map((r) => r.map((c) => (c.isGiven ? c.value : null)))
    lastSolution = data.solution
    set({
      board: data.board,
      solution: data.solution,
      selectedCell: null,
      difficulty: data.difficulty,
      mistakes: data.mistakes,
      maxMistakes: data.maxMistakes,
      isGameComplete: data.isGameComplete,
      isGameOver: data.isGameOver,
      isPaused: data.isPaused,
      isPlaying: data.isPlaying,
      isSolved: data.isSolved,
      isNotesMode: data.isNotesMode,
      hintsUsed: data.hintsUsed,
      history: data.history,
      historyIndex: data.historyIndex,
    })
    return data
  },

  clearPersistedGame: () => {
    clearPersistedGame()
  },
}))
