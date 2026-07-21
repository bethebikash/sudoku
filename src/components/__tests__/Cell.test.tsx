import { describe, it, expect } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { SudokuCell } from '../atoms/Cell'

const defaultProps = {
  position: { row: 0, col: 0 },
  value: null,
  isGiven: false,
  isError: false,
  isSelected: false,
  isHighlighted: false,
  isMatching: false,
  notes: [],
}

describe('SudokuCell', () => {
  it('renders empty cell', () => {
    render(<SudokuCell {...defaultProps} />)
    expect(screen.getByRole('button')).toBeInTheDocument()
  })

  it('renders cell value', () => {
    render(<SudokuCell {...defaultProps} value={5} />)
    expect(screen.getByText('5')).toBeInTheDocument()
  })

  it('calls selectCell on click', () => {
    render(<SudokuCell {...defaultProps} position={{ row: 1, col: 2 }} />)
    fireEvent.click(screen.getByRole('button'))
    expect(screen.getByRole('button')).toBeInTheDocument()
  })

  it('has correct aria-label', () => {
    render(<SudokuCell {...defaultProps} value={7} position={{ row: 3, col: 4 }} />)
    expect(screen.getByLabelText('Row 4, Column 5, value 7')).toBeInTheDocument()
  })

  it('has aria-label for empty cell', () => {
    render(<SudokuCell {...defaultProps} position={{ row: 0, col: 0 }} />)
    expect(screen.getByLabelText('Row 1, Column 1, empty')).toBeInTheDocument()
  })
})
