import { test, expect } from '@playwright/test'

test.describe('Keyboard Navigation', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
    await page.getByRole('button', { name: /new game/i }).click()
    await page.getByRole('button', { name: /easy/i }).click()
  })

  test('arrow keys move selection', async ({ page }) => {
    const emptyCell = page.getByRole('button', { name: /empty/ }).first()
    await emptyCell.click()
    await expect(emptyCell).toHaveAttribute('aria-pressed', 'true')

    await page.keyboard.press('ArrowRight')
    const nextCell = page.getByRole('button', { name: /empty/ }).nth(1)
    await expect(nextCell).toHaveAttribute('aria-pressed', 'true')
  })

  test('number keys enter values', async ({ page }) => {
    const emptyCell = page.getByRole('button', { name: /empty/ }).first()
    await emptyCell.click()
    await page.keyboard.press('1')
    await expect(emptyCell).not.toHaveAttribute('aria-label', /empty/)
  })

  test('delete clears value', async ({ page }) => {
    const emptyCell = page.getByRole('button', { name: /empty/ }).first()
    await emptyCell.click()
    await page.keyboard.press('1')
    await page.keyboard.press('Delete')
    await expect(emptyCell).toHaveAttribute('aria-label', /empty/)
  })

  test('escape closes modals', async ({ page }) => {
    await page
      .getByRole('button', { name: /new game/i })
      .first()
      .click()
    await expect(page.getByText('Select Difficulty')).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(page.getByText('Select Difficulty')).not.toBeVisible()
  })
})
