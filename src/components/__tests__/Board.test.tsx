import { describe, it, expect, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import { Board } from '../organisms/Board'
import { useGameStore } from '../../store/gameStore'
import { useSettingsStore } from '../../store/settingsStore'
import type { HighlightMode } from '../../store/settingsStore'

function getCellClass(row: number, col: number): string {
  const btn = screen
    .getAllByRole('button')
    .find((b) => b.getAttribute('aria-label')?.startsWith(`Row ${row}, Column ${col},`))
  const cls = btn?.getAttribute('class') ?? ''
  return cls.match(/bg-cell-\S+/)?.[0] ?? 'bg-cell-none'
}

function findAnchor() {
  const board = useGameStore.getState().board
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      const cell = board[r]?.[c]
      if (cell?.value) {
        const matching: { row: number; col: number }[] = []
        for (let r2 = 0; r2 < 9; r2++)
          for (let c2 = 0; c2 < 9; c2++)
            if (board[r2]?.[c2]?.value === cell.value) matching.push({ row: r2, col: c2 })
        return { row: r, col: c, value: cell.value, matching }
      }
    }
  }
  throw new Error('no given value found')
}

function setup(mode: HighlightMode) {
  useSettingsStore.getState().updateSettings({ highlightMode: mode })
  useGameStore.getState().startNewGame('easy', 42)
  const anchor = findAnchor()
  useGameStore.getState().selectCell({ row: anchor.row, col: anchor.col })
  render(<Board />)
  return anchor
}

describe('Board highlighting modes', () => {
  beforeEach(() => {
    useSettingsStore.setState({ highlightMode: 'full' })
  })

  it('number mode: only matching numbers are highlighted', () => {
    const anchor = setup('number')

    for (const m of anchor.matching) {
      const bg = getCellClass(m.row + 1, m.col + 1)
      expect(bg).toBe(
        m.row === anchor.row && m.col === anchor.col ? 'bg-cell-selected' : 'bg-cell-matching',
      )
    }

    const rowColBg = getCellClass(anchor.row + 1, anchor.col === 0 ? 2 : anchor.col)
    if (rowColBg !== 'bg-cell-matching') {
      expect(rowColBg).toBe('bg-cell-default')
    }
  })

  it('basic mode: matching numbers plus selected cell row and column', () => {
    const anchor = setup('basic')

    for (const m of anchor.matching) {
      const bg = getCellClass(m.row + 1, m.col + 1)
      expect(bg).toBe(
        m.row === anchor.row && m.col === anchor.col ? 'bg-cell-selected' : 'bg-cell-matching',
      )
    }

    const inRow = (anchor.col + 3) % 9
    expect(getCellClass(anchor.row + 1, inRow + 1)).toBe('bg-cell-highlight')
    const inCol = (anchor.row + 3) % 9
    expect(getCellClass(inCol + 1, anchor.col + 1)).toBe('bg-cell-highlight')

    const box = { r: Math.floor(anchor.row / 3) * 3, c: Math.floor(anchor.col / 3) * 3 }
    const offRow = box.r + ((anchor.row + 1) % 3 === box.r ? 2 : 0)
    const offCol = box.c + ((anchor.col + 1) % 3 === box.c ? 2 : 0)
    if (offRow !== anchor.row && offCol !== anchor.col) {
      const bg = getCellClass(offRow + 1, offCol + 1)
      if (bg !== 'bg-cell-matching') expect(bg).toBe('bg-cell-default')
    }
  })

  it('full mode: matching numbers plus rows, columns and boxes of all matching numbers', () => {
    const anchor = setup('full')

    for (const m of anchor.matching) {
      const bg = getCellClass(m.row + 1, m.col + 1)
      expect(bg).toBe(
        m.row === anchor.row && m.col === anchor.col ? 'bg-cell-selected' : 'bg-cell-matching',
      )
    }

    const anchorCover = new Set<string>()
    for (let c = 0; c < 9; c++) anchorCover.add(`${anchor.row}-${c}`)
    for (let r = 0; r < 9; r++) anchorCover.add(`${r}-${anchor.col}`)
    for (let r = Math.floor(anchor.row / 3) * 3; r < Math.floor(anchor.row / 3) * 3 + 3; r++)
      for (let c = Math.floor(anchor.col / 3) * 3; c < Math.floor(anchor.col / 3) * 3 + 3; c++)
        anchorCover.add(`${r}-${c}`)

    const matchingKeys = new Set(anchor.matching.map((m) => `${m.row}-${m.col}`))

    let probes = 0
    for (const m of anchor.matching) {
      if (m.row === anchor.row && m.col === anchor.col) continue
      for (let c = 0; c < 9; c++) {
        const key = `${m.row}-${c}`
        if (!anchorCover.has(key) && !matchingKeys.has(key)) {
          expect(getCellClass(m.row + 1, c + 1)).toBe('bg-cell-highlight')
          probes++
        }
      }
      for (let r = 0; r < 9; r++) {
        const key = `${r}-${m.col}`
        if (!anchorCover.has(key) && !matchingKeys.has(key)) {
          expect(getCellClass(r + 1, m.col + 1)).toBe('bg-cell-highlight')
          probes++
        }
      }
    }
    expect(probes).toBeGreaterThan(0)
  })
})
