import { create } from 'zustand'
import type { Difficulty } from '../types/sudoku'

interface DifficultyStats {
  played: number
  won: number
  bestTime: number | null
}

interface StatsState {
  totalPlayed: number
  totalWon: number
  byDifficulty: Record<Difficulty, DifficultyStats>
  currentStreak: number
  bestStreak: number
  recordWin: (difficulty: Difficulty, timeSeconds: number) => void
  recordLoss: (difficulty: Difficulty) => void
  resetStats: () => void
}

function createEmptyStats(): Record<Difficulty, DifficultyStats> {
  return {
    easy: { played: 0, won: 0, bestTime: null },
    medium: { played: 0, won: 0, bestTime: null },
    hard: { played: 0, won: 0, bestTime: null },
    expert: { played: 0, won: 0, bestTime: null },
  }
}

function loadStats(): Partial<StatsState> {
  try {
    const raw = localStorage.getItem('sudoku-stats')
    if (raw) return JSON.parse(raw)
  } catch {
    /* ignore */
  }
  return {}
}

function persistStats(state: StatsState) {
  try {
    const { recordWin: _, recordLoss: _2, resetStats: _3, ...data } = state
    localStorage.setItem('sudoku-stats', JSON.stringify(data))
  } catch {
    /* ignore */
  }
}

const saved = loadStats()

export const useStatsStore = create<StatsState>((set, get) => ({
  totalPlayed: saved.totalPlayed ?? 0,
  totalWon: saved.totalWon ?? 0,
  byDifficulty: saved.byDifficulty ?? createEmptyStats(),
  currentStreak: saved.currentStreak ?? 0,
  bestStreak: saved.bestStreak ?? 0,

  recordWin: (difficulty: Difficulty, timeSeconds: number) => {
    const { byDifficulty, totalPlayed, totalWon, currentStreak, bestStreak } = get()
    const diff = byDifficulty[difficulty]
    const newBest = diff.bestTime === null ? timeSeconds : Math.min(diff.bestTime, timeSeconds)
    const newStreak = currentStreak + 1
    set({
      totalPlayed: totalPlayed + 1,
      totalWon: totalWon + 1,
      currentStreak: newStreak,
      bestStreak: Math.max(bestStreak, newStreak),
      byDifficulty: {
        ...byDifficulty,
        [difficulty]: { played: diff.played + 1, won: diff.won + 1, bestTime: newBest },
      },
    })
    persistStats(get())
  },

  recordLoss: (difficulty: Difficulty) => {
    const { byDifficulty, totalPlayed } = get()
    const diff = byDifficulty[difficulty]
    set({
      totalPlayed: totalPlayed + 1,
      currentStreak: 0,
      byDifficulty: {
        ...byDifficulty,
        [difficulty]: { ...diff, played: diff.played + 1 },
      },
    })
    persistStats(get())
  },

  resetStats: () => {
    set({
      totalPlayed: 0,
      totalWon: 0,
      byDifficulty: createEmptyStats(),
      currentStreak: 0,
      bestStreak: 0,
    })
    persistStats(get())
  },
}))
