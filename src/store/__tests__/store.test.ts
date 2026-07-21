import { describe, it, expect, beforeEach } from 'vitest'
import { useGameStore } from '../gameStore'
import { useUIStore } from '../uiStore'

describe('gameStore', () => {
  beforeEach(() => {
    useGameStore.setState({
      board: [],
      solution: [],
      selectedCell: null,
      difficulty: 'easy',
      mistakes: 0,
      maxMistakes: 3,
      isGameComplete: false,
      isGameOver: false,
      isPaused: false,
      isPlaying: false,
      isSolved: false,
      isNotesMode: false,
      hintsUsed: 0,
      history: [],
      historyIndex: -1,
    })
  })

  it('starts a new game', () => {
    useGameStore.getState().startNewGame('easy')
    const state = useGameStore.getState()
    expect(state.isPlaying).toBe(true)
    expect(state.board).toHaveLength(9)
    expect(state.difficulty).toBe('easy')
    expect(state.mistakes).toBe(0)
  })

  it('selects a cell', () => {
    useGameStore.getState().startNewGame('easy')
    useGameStore.getState().selectCell({ row: 0, col: 0 })
    expect(useGameStore.getState().selectedCell).toEqual({ row: 0, col: 0 })
  })

  it('does not select cell when paused', () => {
    useGameStore.getState().startNewGame('easy')
    useGameStore.getState().togglePause()
    useGameStore.getState().selectCell({ row: 0, col: 0 })
    expect(useGameStore.getState().selectedCell).toBeNull()
  })

  it('enters correct value without incrementing mistakes', () => {
    useGameStore.getState().startNewGame('easy')
    const solution = useGameStore.getState().solution

    useGameStore.getState().selectCell({ row: 0, col: 0 })

    const firstNonGiven = findEmptyCell(useGameStore.getState().board)
    if (firstNonGiven) {
      useGameStore.getState().selectCell(firstNonGiven)
      const correctValue = solution[firstNonGiven.row]![firstNonGiven.col]!
      useGameStore.getState().enterValue(correctValue)
      expect(useGameStore.getState().mistakes).toBe(0)
    }
  })

  it('increments mistakes on wrong value', () => {
    useGameStore.getState().startNewGame('easy')
    const solution = useGameStore.getState().solution
    const firstNonGiven = findEmptyCell(useGameStore.getState().board)
    if (firstNonGiven) {
      useGameStore.getState().selectCell(firstNonGiven)
      const wrongValue = (solution[firstNonGiven.row]![firstNonGiven.col]! % 9) + 1
      useGameStore.getState().enterValue(wrongValue)
      expect(useGameStore.getState().mistakes).toBe(1)
    }
  })

  it('game over after 3 mistakes', () => {
    useGameStore.getState().startNewGame('easy')
    const emptyCells = findAllEmptyCells(useGameStore.getState().board, 3)

    for (let i = 0; i < 3; i++) {
      const cell = emptyCells[i]!
      const solution = useGameStore.getState().solution
      useGameStore.getState().selectCell(cell)
      const wrongValue = (solution[cell.row]![cell.col]! % 9) + 1
      useGameStore.getState().enterValue(wrongValue)
    }

    expect(useGameStore.getState().isGameOver).toBe(true)
    expect(useGameStore.getState().isPlaying).toBe(false)
  })

  it('toggles pause', () => {
    useGameStore.getState().startNewGame('easy')
    useGameStore.getState().togglePause()
    expect(useGameStore.getState().isPaused).toBe(true)
    useGameStore.getState().togglePause()
    expect(useGameStore.getState().isPaused).toBe(false)
  })

  it('deletes value from non-given cell', () => {
    useGameStore.getState().startNewGame('easy')
    const cell = findEmptyCell(useGameStore.getState().board)
    if (cell) {
      useGameStore.getState().selectCell(cell)
      useGameStore.getState().enterValue(5)
      expect(useGameStore.getState().board[cell.row]![cell.col]!.value).toBe(5)
      useGameStore.getState().deleteValue()
      expect(useGameStore.getState().board[cell.row]![cell.col]!.value).toBeNull()
    }
  })

  it('solves the puzzle', () => {
    useGameStore.getState().startNewGame('easy')
    useGameStore.getState().solvePuzzle()
    const state = useGameStore.getState()
    expect(state.isSolved).toBe(true)
    expect(state.isGameComplete).toBe(false)
    expect(state.isPlaying).toBe(false)
  })

  it('toggles notes mode', () => {
    useGameStore.getState().startNewGame('easy')
    expect(useGameStore.getState().isNotesMode).toBe(false)
    useGameStore.getState().toggleNotesMode()
    expect(useGameStore.getState().isNotesMode).toBe(true)
    useGameStore.getState().toggleNotesMode()
    expect(useGameStore.getState().isNotesMode).toBe(false)
  })

  it('enters notes when notes mode is active', () => {
    useGameStore.getState().startNewGame('easy')
    useGameStore.getState().toggleNotesMode()
    const cell = findEmptyCell(useGameStore.getState().board)
    if (cell) {
      useGameStore.getState().selectCell(cell)
      useGameStore.getState().enterValue(3)
      expect(useGameStore.getState().board[cell.row]![cell.col]!.notes).toContain(3)
      expect(useGameStore.getState().board[cell.row]![cell.col]!.value).toBeNull()
    }
  })

  it('toggles note off when entered again', () => {
    useGameStore.getState().startNewGame('easy')
    useGameStore.getState().toggleNotesMode()
    const cell = findEmptyCell(useGameStore.getState().board)
    if (cell) {
      useGameStore.getState().selectCell(cell)
      useGameStore.getState().enterValue(3)
      expect(useGameStore.getState().board[cell.row]![cell.col]!.notes).toContain(3)
      useGameStore.getState().enterValue(3)
      expect(useGameStore.getState().board[cell.row]![cell.col]!.notes).not.toContain(3)
    }
  })

  it('does not enter notes on given cell', () => {
    useGameStore.getState().startNewGame('easy')
    useGameStore.getState().toggleNotesMode()
    const givenCell = findGivenCell(useGameStore.getState().board)
    if (givenCell) {
      useGameStore.getState().selectCell(givenCell)
      useGameStore.getState().enterValue(5)
      expect(useGameStore.getState().board[givenCell.row]![givenCell.col]!.notes).toHaveLength(0)
    }
  })

  it('undo restores previous board state', () => {
    useGameStore.getState().startNewGame('easy')
    const cell = findEmptyCell(useGameStore.getState().board)
    if (cell) {
      useGameStore.getState().selectCell(cell)
      useGameStore.getState().enterValue(5)
      expect(useGameStore.getState().board[cell.row]![cell.col]!.value).toBe(5)
      useGameStore.getState().undo()
      expect(useGameStore.getState().board[cell.row]![cell.col]!.value).toBeNull()
    }
  })

  it('redo restores undone state', () => {
    useGameStore.getState().startNewGame('easy')
    const cell = findEmptyCell(useGameStore.getState().board)
    if (cell) {
      useGameStore.getState().selectCell(cell)
      useGameStore.getState().enterValue(5)
      useGameStore.getState().undo()
      expect(useGameStore.getState().board[cell.row]![cell.col]!.value).toBeNull()
      useGameStore.getState().redo()
      expect(useGameStore.getState().board[cell.row]![cell.col]!.value).toBe(5)
    }
  })

  it('new move after undo truncates future history', () => {
    useGameStore.getState().startNewGame('easy')
    const cells = findAllEmptyCells(useGameStore.getState().board, 2)
    if (cells.length >= 2) {
      const cell0 = cells[0]!
      const cell1 = cells[1]!
      useGameStore.getState().selectCell(cell0)
      useGameStore.getState().enterValue(5)
      useGameStore.getState().selectCell(cell1)
      useGameStore.getState().enterValue(6)
      useGameStore.getState().undo()
      useGameStore.getState().undo()
      useGameStore.getState().selectCell(cell0)
      useGameStore.getState().enterValue(7)
      expect(useGameStore.getState().history.length).toBe(2)
      expect(useGameStore.getState().board[cell0.row]![cell0.col]!.value).toBe(7)
    }
  })

  it('giveHint reveals a correct cell', () => {
    useGameStore.getState().startNewGame('easy')
    const solution = useGameStore.getState().solution
    const emptyCellsBefore = countEmptyCells(useGameStore.getState().board)
    useGameStore.getState().giveHint()
    const emptyCellsAfter = countEmptyCells(useGameStore.getState().board)
    expect(emptyCellsAfter).toBe(emptyCellsBefore - 1)
    expect(useGameStore.getState().hintsUsed).toBe(1)
    const hintCell = useGameStore.getState().selectedCell
    if (hintCell) {
      expect(useGameStore.getState().board[hintCell.row]![hintCell.col]!.value).toBe(
        solution[hintCell.row]![hintCell.col],
      )
    }
  })
})

function findEmptyCell(board: ReturnType<typeof useGameStore.getState>['board']) {
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      if (board[r]![c]!.value === null) {
        return { row: r, col: c }
      }
    }
  }
  return null
}

function findGivenCell(board: ReturnType<typeof useGameStore.getState>['board']) {
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      if (board[r]![c]!.isGiven) {
        return { row: r, col: c }
      }
    }
  }
  return null
}

function findAllEmptyCells(
  board: ReturnType<typeof useGameStore.getState>['board'],
  count: number,
) {
  const cells: { row: number; col: number }[] = []
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      if (board[r]![c]!.value === null) {
        cells.push({ row: r, col: c })
        if (cells.length >= count) return cells
      }
    }
  }
  return cells
}

function countEmptyCells(board: ReturnType<typeof useGameStore.getState>['board']) {
  let count = 0
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      if (board[r]![c]!.value === null) count++
    }
  }
  return count
}

describe('uiStore', () => {
  it('toggles new game modal', () => {
    useUIStore.getState().setShowNewGameModal(true)
    expect(useUIStore.getState().showNewGameModal).toBe(true)
    useUIStore.getState().setShowNewGameModal(false)
    expect(useUIStore.getState().showNewGameModal).toBe(false)
  })

  it('closes all modals', () => {
    useUIStore.getState().setShowNewGameModal(true)
    useUIStore.getState().setShowGameOverModal(true)
    useUIStore.getState().setShowSuccessModal(true)
    useUIStore.getState().closeAllModals()
    expect(useUIStore.getState().showNewGameModal).toBe(false)
    expect(useUIStore.getState().showGameOverModal).toBe(false)
    expect(useUIStore.getState().showSuccessModal).toBe(false)
  })
})
