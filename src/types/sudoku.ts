export type CellValue = number | null

export interface Cell {
  value: CellValue
  isGiven: boolean
  isError: boolean
  notes: number[]
}

export type Board = Cell[][]

export type Puzzle = (number | null)[][]

export type Difficulty = 'easy' | 'medium' | 'hard' | 'expert'

export interface Position {
  row: number
  col: number
}

export interface GameState {
  board: Board
  solution: number[][]
  selectedCell: Position | null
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
}
