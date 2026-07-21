import { describe, it, expect, beforeEach } from 'vitest'
import { useStatsStore } from '../statsStore'

describe('statsStore', () => {
  beforeEach(() => {
    localStorage.clear()
    useStatsStore.setState({
      totalPlayed: 0,
      totalWon: 0,
      byDifficulty: {
        easy: { played: 0, won: 0, bestTime: null },
        medium: { played: 0, won: 0, bestTime: null },
        hard: { played: 0, won: 0, bestTime: null },
        expert: { played: 0, won: 0, bestTime: null },
      },
      currentStreak: 0,
      bestStreak: 0,
    })
  })

  it('records a win', () => {
    useStatsStore.getState().recordWin('easy', 120)
    const state = useStatsStore.getState()
    expect(state.totalPlayed).toBe(1)
    expect(state.totalWon).toBe(1)
    expect(state.byDifficulty.easy.won).toBe(1)
    expect(state.byDifficulty.easy.bestTime).toBe(120)
    expect(state.currentStreak).toBe(1)
    expect(state.bestStreak).toBe(1)
  })

  it('records a loss', () => {
    useStatsStore.getState().recordLoss('medium')
    const state = useStatsStore.getState()
    expect(state.totalPlayed).toBe(1)
    expect(state.totalWon).toBe(0)
    expect(state.byDifficulty.medium.played).toBe(1)
    expect(state.currentStreak).toBe(0)
  })

  it('updates best time only when faster', () => {
    useStatsStore.getState().recordWin('hard', 200)
    useStatsStore.getState().recordWin('hard', 150)
    expect(useStatsStore.getState().byDifficulty.hard.bestTime).toBe(150)
    useStatsStore.getState().recordWin('hard', 180)
    expect(useStatsStore.getState().byDifficulty.hard.bestTime).toBe(150)
  })

  it('tracks streaks', () => {
    useStatsStore.getState().recordWin('easy', 100)
    useStatsStore.getState().recordWin('easy', 100)
    expect(useStatsStore.getState().currentStreak).toBe(2)
    expect(useStatsStore.getState().bestStreak).toBe(2)
    useStatsStore.getState().recordLoss('easy')
    expect(useStatsStore.getState().currentStreak).toBe(0)
    expect(useStatsStore.getState().bestStreak).toBe(2)
  })

  it('resets stats', () => {
    useStatsStore.getState().recordWin('easy', 100)
    useStatsStore.getState().resetStats()
    const state = useStatsStore.getState()
    expect(state.totalPlayed).toBe(0)
    expect(state.totalWon).toBe(0)
    expect(state.currentStreak).toBe(0)
  })

  it('persists to localStorage', () => {
    useStatsStore.getState().recordWin('expert', 300)
    const raw = localStorage.getItem('sudoku-stats')
    expect(raw).toBeTruthy()
    const parsed = JSON.parse(raw!)
    expect(parsed.totalPlayed).toBe(1)
    expect(parsed.totalWon).toBe(1)
  })
})
