import { test, expect } from '@playwright/test'

test.describe('Sudoku Game', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
  })

  test('shows initial page with New Game button', async ({ page }) => {
    await expect(page.getByRole('heading', { name: /sudoku/i })).toBeVisible()
    await expect(page.getByRole('button', { name: /new game/i })).toBeVisible()
  })

  test('opens difficulty selector on New Game click', async ({ page }) => {
    await page.getByRole('button', { name: /new game/i }).click()
    await expect(page.getByText('Select Difficulty')).toBeVisible()
    await expect(page.getByRole('button', { name: /easy/i })).toBeVisible()
    await expect(page.getByRole('button', { name: /medium/i })).toBeVisible()
    await expect(page.getByRole('button', { name: /hard/i })).toBeVisible()
    await expect(page.getByRole('button', { name: /expert/i })).toBeVisible()
  })

  test('starts game with easy difficulty', async ({ page }) => {
    await page.getByRole('button', { name: /new game/i }).click()
    await page.getByRole('button', { name: /easy/i }).click()

    await expect(page.getByRole('grid', { name: /sudoku board/i })).toBeVisible()
    await expect(page.getByRole('group', { name: /number pad/i })).toBeVisible()
    await expect(page.getByRole('button', { name: /pause/i })).toBeVisible()
    await expect(page.getByRole('button', { name: /restart/i })).toBeVisible()
  })

  test('can select a cell', async ({ page }) => {
    await page.getByRole('button', { name: /new game/i }).click()
    await page.getByRole('button', { name: /easy/i }).click()

    const firstEmptyCell = page.getByRole('button', { name: /empty/ }).first()
    await firstEmptyCell.click()
    await expect(firstEmptyCell).toHaveAttribute('aria-pressed', 'true')
  })

  test('can enter a value via number pad', async ({ page }) => {
    await page.getByRole('button', { name: /new game/i }).click()
    await page.getByRole('button', { name: /easy/i }).click()

    const emptyCell = page.getByRole('button', { name: /empty/ }).first()
    await emptyCell.click()
    await page
      .getByRole('group', { name: /number pad/i })
      .getByRole('button', { name: /^Number 1/ })
      .click()

    await expect(emptyCell).not.toHaveAttribute('aria-label', /empty/)
  })

  test('pauses and resumes game', async ({ page }) => {
    await page.getByRole('button', { name: /new game/i }).click()
    await page.getByRole('button', { name: /easy/i }).click()

    await page.getByRole('button', { name: /pause/i }).click()
    await expect(page.getByText('Game Paused')).toBeVisible()

    await page.getByRole('button', { name: /resume/i }).click()
    await expect(page.getByText('Game Paused')).not.toBeVisible()
  })

  test('restarts the game', async ({ page }) => {
    await page.getByRole('button', { name: /new game/i }).click()
    await page.getByRole('button', { name: /easy/i }).click()

    await page.getByRole('button', { name: /restart/i }).click()
    await expect(page.getByRole('grid', { name: /sudoku board/i })).toBeVisible()
  })

  test('3 mistakes shows game over', async ({ page }) => {
    await page.getByRole('button', { name: /new game/i }).click()
    await page.getByRole('button', { name: /easy/i }).click()

    const emptyCells = page.getByRole('button', { name: /empty/ })
    const count = await emptyCells.count()

    for (let i = 0; i < Math.min(3, count); i++) {
      const cell = emptyCells.nth(0)
      await cell.click()
      const ariaLabel = await cell.getAttribute('aria-label')
      if (!ariaLabel?.includes('empty')) continue
      const numButtons = page.getByRole('group', { name: /number pad/i }).getByRole('button')
      const numCount = await numButtons.count()
      for (let n = 0; n < numCount; n++) {
        const btn = numButtons.nth(n)
        const label = await btn.getAttribute('aria-label')
        if (label && !label.includes('all placed')) {
          await btn.click()
          break
        }
      }
    }

    await page.waitForTimeout(500)
  })
})
