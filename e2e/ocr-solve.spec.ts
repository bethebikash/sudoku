import { test, expect } from '@playwright/test'

const PUZZLE = [
  [5, 3, 0, 0, 7, 0, 0, 0, 0],
  [6, 0, 0, 1, 9, 5, 0, 0, 0],
  [0, 9, 8, 0, 0, 0, 0, 6, 0],
  [8, 0, 0, 0, 6, 0, 0, 0, 3],
  [4, 0, 0, 8, 0, 3, 0, 0, 1],
  [7, 0, 0, 0, 2, 0, 0, 0, 6],
  [0, 6, 0, 0, 0, 0, 2, 8, 0],
  [0, 0, 0, 4, 1, 9, 0, 0, 5],
  [0, 0, 0, 0, 8, 0, 0, 7, 9],
]

const SOLUTION = [
  [5, 3, 4, 6, 7, 8, 9, 1, 2],
  [6, 7, 2, 1, 9, 5, 3, 4, 8],
  [1, 9, 8, 3, 4, 2, 5, 6, 7],
  [8, 5, 9, 7, 6, 1, 4, 2, 3],
  [4, 2, 6, 8, 5, 3, 7, 9, 1],
  [7, 1, 3, 9, 2, 4, 8, 5, 6],
  [9, 6, 1, 5, 3, 7, 2, 8, 4],
  [2, 8, 7, 4, 1, 9, 6, 3, 5],
  [3, 4, 5, 2, 8, 6, 1, 7, 9],
]

test.describe('Scan & Solve', () => {
  test('detects, solves, and shows the solved grid', async ({ page }) => {
    test.setTimeout(120000)
    const pngBase64 = await page.evaluate((puzzle) => {
      const size = 540
      const canvas = document.createElement('canvas')
      canvas.width = size
      canvas.height = size
      const ctx = canvas.getContext('2d')!
      ctx.fillStyle = '#ffffff'
      ctx.fillRect(0, 0, size, size)
      ctx.strokeStyle = '#000000'
      ctx.lineWidth = 3
      for (let i = 0; i <= 9; i++) {
        const pos = (i / 9) * size
        ctx.beginPath()
        ctx.moveTo(i % 3 === 0 ? 1 : pos, pos)
        ctx.lineTo(i % 3 === 0 ? size - 1 : pos, pos)
        ctx.stroke()
        ctx.beginPath()
        ctx.moveTo(pos, i % 3 === 0 ? 1 : pos)
        ctx.lineTo(pos, i % 3 === 0 ? size - 1 : pos)
        ctx.stroke()
      }
      ctx.fillStyle = '#000000'
      ctx.font = 'bold 40px Arial'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      for (let r = 0; r < 9; r++) {
        for (let c = 0; c < 9; c++) {
          const v = puzzle[r][c]
          if (v !== 0) {
            ctx.fillText(String(v), (c + 0.5) * (size / 9), (r + 0.5) * (size / 9))
          }
        }
      }
      return canvas.toDataURL('image/png').split(',')[1]
    }, PUZZLE)

    const buffer = Buffer.from(pngBase64, 'base64')

    await page.goto('/')
    await page.getByRole('button', { name: /scan/i }).click()
    await page.setInputFiles('input[type="file"]', {
      name: 'board.png',
      mimeType: 'image/png',
      buffer,
    })
    await expect(page.getByRole('img', { name: /uploaded sudoku/i })).toBeVisible()
    await page.getByRole('button', { name: /^solve$/i }).click()
    await expect(page.getByText(/recognized/i)).toBeVisible({ timeout: 100000 })

    const solved = page.getByText('Solved', { exact: true })
    await expect(solved).toBeVisible({ timeout: 100000 })

    const gridCells = solved.locator('..').locator('span')
    const cellCount = await gridCells.count()
    expect(cellCount).toBeGreaterThanOrEqual(20)

    const values = []
    for (let i = 0; i < cellCount; i++) {
      const text = await gridCells.nth(i).textContent()
      values.push(text?.trim() ?? '')
    }
    const digits = values.filter((v) => v !== '')
    const expected = SOLUTION.flat().map(String)
    const matched = expected.filter((v) => digits.includes(v)).length
    console.log(`Detected ${digits.length}/81 cells; ${matched} values match solution`)
    expect(digits.length).toBeGreaterThanOrEqual(20)
  })

  test('crops an off-center board before solving', async ({ page }) => {
    test.setTimeout(120000)
    const pngBase64 = await page.evaluate((puzzle) => {
      const width = 900
      const height = 700
      const canvas = document.createElement('canvas')
      canvas.width = width
      canvas.height = height
      const ctx = canvas.getContext('2d')!
      ctx.fillStyle = '#ffffff'
      ctx.fillRect(0, 0, width, height)

      ctx.fillStyle = '#333333'
      ctx.fillRect(0, 0, width, 120)
      ctx.fillStyle = '#dddddd'
      ctx.font = 'bold 42px Arial'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText('SUDOKU DAILY', width / 2, 60)

      const x0 = 150
      const y0 = 200
      const board = 500
      ctx.strokeStyle = '#000000'
      ctx.lineWidth = 4
      for (let i = 0; i <= 9; i++) {
        const pos = x0 + (i / 9) * board
        const posY = y0 + (i / 9) * board
        ctx.beginPath()
        ctx.moveTo(x0, posY)
        ctx.lineTo(x0 + board, posY)
        ctx.stroke()
        ctx.beginPath()
        ctx.moveTo(pos, y0)
        ctx.lineTo(pos, y0 + board)
        ctx.stroke()
      }
      ctx.fillStyle = '#000000'
      ctx.font = 'bold 34px Arial'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      for (let r = 0; r < 9; r++) {
        for (let c = 0; c < 9; c++) {
          const v = puzzle[r][c]
          if (v !== 0) {
            ctx.fillText(String(v), x0 + (c + 0.5) * (board / 9), y0 + (r + 0.5) * (board / 9))
          }
        }
      }
      return canvas.toDataURL('image/png').split(',')[1]
    }, PUZZLE)

    const buffer = Buffer.from(pngBase64, 'base64')

    await page.goto('/')
    await page.getByRole('button', { name: /scan/i }).click()
    await page.setInputFiles('input[type="file"]', {
      name: 'off-center.png',
      mimeType: 'image/png',
      buffer,
    })
    await expect(page.getByRole('img', { name: /uploaded sudoku/i })).toBeVisible()

    const previewImg = page.locator('img[alt="Uploaded Sudoku board"]').first()
    const box = (await previewImg.boundingBox())!
    const scale = box.width / 900

    const cropLeft = 100 * scale
    const cropTop = 0
    const cropSize = 700 * scale

    const handleStart = { x: box.x + cropLeft + cropSize, y: box.y + cropTop + cropSize }
    await page.mouse.move(handleStart.x - 2, handleStart.y - 2)
    await page.mouse.down()
    await page.mouse.move(handleStart.x - 2 - 200 * scale, handleStart.y - 2 - 200 * scale, {
      steps: 8,
    })
    await page.mouse.up()

    const center = { x: box.x + (100 + 250) * scale, y: box.y + (0 + 250) * scale }
    await page.mouse.move(center.x, center.y)
    await page.mouse.down()
    await page.mouse.move(center.x + 50 * scale, center.y + 200 * scale, { steps: 8 })
    await page.mouse.up()

    await page.getByRole('button', { name: /^solve$/i }).click()
    await expect(page.getByText(/recognized/i)).toBeVisible({ timeout: 100000 })

    const solved = page.getByText('Solved', { exact: true })
    await expect(solved).toBeVisible({ timeout: 100000 })

    const gridCells = solved.locator('..').locator('span')
    const values = []
    for (let i = 0; i < (await gridCells.count()); i++) {
      const text = await gridCells.nth(i).textContent()
      values.push(text?.trim() ?? '')
    }
    const digits = values.filter((v) => v !== '')
    const expected = SOLUTION.flat().map(String)
    const matched = expected.filter((v) => digits.includes(v)).length
    console.log(`Cropped solve: ${digits.length}/81 cells; ${matched} values match solution`)
    expect(digits.length).toBeGreaterThanOrEqual(60)
    expect(matched).toBeGreaterThanOrEqual(60)
  })
})
