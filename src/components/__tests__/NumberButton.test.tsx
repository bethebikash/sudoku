import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { NumberButton } from '../atoms/NumberButton'

describe('NumberButton', () => {
  it('renders the number', () => {
    render(<NumberButton number={5} count={3} onPress={vi.fn()} />)
    expect(screen.getByText('5')).toBeInTheDocument()
  })

  it('calls onPress when clicked', () => {
    const onPress = vi.fn()
    render(<NumberButton number={3} count={2} onPress={onPress} />)
    fireEvent.click(screen.getByRole('button'))
    expect(onPress).toHaveBeenCalledWith(3)
  })

  it('is disabled when count is 0', () => {
    const onPress = vi.fn()
    render(<NumberButton number={7} count={0} onPress={onPress} />)
    expect(screen.getByRole('button')).toBeDisabled()
    fireEvent.click(screen.getByRole('button'))
    expect(onPress).not.toHaveBeenCalled()
  })

  it('shows correct aria-label', () => {
    render(<NumberButton number={4} count={2} onPress={vi.fn()} />)
    expect(screen.getByLabelText('Number 4, 2 remaining')).toBeInTheDocument()
  })

  it('shows exhausted aria-label', () => {
    render(<NumberButton number={9} count={0} onPress={vi.fn()} />)
    expect(screen.getByLabelText('Number 9, all placed')).toBeInTheDocument()
  })
})
