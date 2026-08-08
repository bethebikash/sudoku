import { BOARD_SIZE } from '../constants'

export interface GridLine {
  center: number
  strength: number
}

export interface GridCell {
  canvas: HTMLCanvasElement | null
  isEmpty: boolean
}

export type OcrSource = HTMLImageElement | HTMLCanvasElement

const MAX_DIMENSION = 900
const TARGET_CELL_SIZE = 96
const EMPTY_INK_DENSITY = 0.002
const PADDING_RATIO = 0.1
const MAX_LINE_THRESHOLD = 158

export function loadImageFromFile(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error('Could not load the image.'))
    }
    img.src = url
  })
}

export function drawToCanvas(source: OcrSource, maxDim: number = MAX_DIMENSION): HTMLCanvasElement {
  const naturalWidth = 'naturalWidth' in source ? source.naturalWidth : source.width
  const naturalHeight = 'naturalHeight' in source ? source.naturalHeight : source.height
  const scale = Math.min(1, maxDim / Math.max(naturalWidth, naturalHeight))
  const width = Math.max(1, Math.round(naturalWidth * scale))
  const height = Math.max(1, Math.round(naturalHeight * scale))
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')!
  ctx.drawImage(source, 0, 0, width, height)
  return canvas
}

export function computeGray(imageData: ImageData): Uint8Array {
  const { data, width, height } = imageData
  const gray = new Uint8Array(width * height)
  for (let i = 0; i < width * height; i++) {
    const idx = i * 4
    gray[i] = Math.round(0.299 * data[idx]! + 0.587 * data[idx + 1]! + 0.114 * data[idx + 2]!)
  }
  return gray
}

export function otsuThreshold(gray: Uint8Array): number {
  const hist = new Array<number>(256).fill(0)
  for (let i = 0; i < gray.length; i++) hist[gray[i]!]!++
  const total = gray.length
  const sum = hist.reduce((acc, count, level) => acc + count * level, 0)
  let sumBackground = 0
  let weightBackground = 0
  let maxBetween = -1
  let thresholdStart = 0
  let thresholdEnd = 0
  for (let t = 0; t < 256; t++) {
    weightBackground += hist[t]!
    if (weightBackground === 0) continue
    const weightForeground = total - weightBackground
    if (weightForeground === 0) break
    sumBackground += t * hist[t]!
    const meanBackground = sumBackground / weightBackground
    const meanForeground = (sum - sumBackground) / weightForeground
    const between = weightBackground * weightForeground * (meanBackground - meanForeground) ** 2
    if (between > maxBetween) {
      maxBetween = between
      thresholdStart = t
      thresholdEnd = t
    } else if (between === maxBetween) {
      thresholdEnd = t
    }
  }
  return Math.round((thresholdStart + thresholdEnd) / 2)
}

export function thresholdGray(gray: Uint8Array, threshold: number): Uint8Array {
  const out = new Uint8Array(gray.length)
  for (let i = 0; i < gray.length; i++) {
    out[i] = gray[i]! < threshold ? 1 : 0
  }
  return out
}

export function toBinary(imageData: ImageData): Uint8Array {
  const gray = computeGray(imageData)
  return thresholdGray(gray, otsuThreshold(gray))
}

export function clusterLines(indices: number[], strengths: number[], minGap: number): GridLine[] {
  const lines: GridLine[] = []
  let start = 0
  for (let i = 1; i <= indices.length; i++) {
    const prev = indices[i - 1]!
    const next = indices[i]
    if (next !== undefined && next - prev <= minGap) continue
    let sum = 0
    let weighted = 0
    for (let j = start; j < i; j++) {
      weighted += indices[j]! * strengths[j]!
      sum += strengths[j]!
    }
    lines.push({
      center: sum > 0 ? Math.round(weighted / sum) : prev,
      strength: sum,
    })
    start = i
  }
  return lines
}

function pickTopLines(lines: GridLine[], count: number): GridLine[] {
  if (lines.length <= count) return lines
  return [...lines]
    .sort((a, b) => b.strength - a.strength)
    .slice(0, count)
    .sort((a, b) => a.center - b.center)
}

export function findGridLines(
  binary: Uint8Array,
  width: number,
  height: number,
): { rows: number[]; cols: number[] } {
  const rowSum = new Array<number>(height).fill(0)
  const colSum = new Array<number>(width).fill(0)
  for (let y = 0; y < height; y++) {
    let s = 0
    const offset = y * width
    for (let x = 0; x < width; x++) s += binary[offset + x]!
    rowSum[y] = s
  }
  for (let x = 0; x < width; x++) {
    let s = 0
    for (let y = 0; y < height; y++) s += binary[y * width + x]!
    colSum[x] = s
  }

  const maxRow = Math.max(...rowSum)
  const maxCol = Math.max(...colSum)
  if (maxRow <= 0 || maxCol <= 0) return { rows: [], cols: [] }

  const rowThreshold = Math.max(4, Math.round(maxRow * 0.35))
  const colThreshold = Math.max(4, Math.round(maxCol * 0.35))

  const rowIdx: number[] = []
  const rowStr: number[] = []
  for (let y = 0; y < height; y++) {
    if (rowSum[y]! >= rowThreshold) {
      rowIdx.push(y)
      rowStr.push(rowSum[y]!)
    }
  }
  const colIdx: number[] = []
  const colStr: number[] = []
  for (let x = 0; x < width; x++) {
    if (colSum[x]! >= colThreshold) {
      colIdx.push(x)
      colStr.push(colSum[x]!)
    }
  }

  const minGap = Math.max(3, Math.round(Math.min(height, width) / 90))
  const rowLines = pickTopLines(clusterLines(rowIdx, rowStr, minGap), 10)
  const colLines = pickTopLines(clusterLines(colIdx, colStr, minGap), 10)

  return { rows: rowLines.map((l) => l.center), cols: colLines.map((l) => l.center) }
}

export function computeCellBounds(
  rows: number[],
  cols: number[],
): { rows: number[]; cols: number[] } | null {
  const axis = (lines: number[]): number[] | null => {
    if (lines.length === 10) {
      return [...lines]
    }
    if (lines.length >= 2) {
      const top = lines[0]!
      const bottom = lines[lines.length - 1]!
      const segment = (bottom - top) / 9
      const bounds: number[] = []
      for (let i = 0; i <= 9; i++) bounds.push(Math.round(top + segment * i))
      return bounds
    }
    return null
  }

  const rowBounds = axis(rows)
  const colBounds = axis(cols)
  if (!rowBounds || !colBounds) return null
  return { rows: rowBounds, cols: colBounds }
}

function cropToCanvas(
  src: HTMLCanvasElement,
  sx: number,
  sy: number,
  sw: number,
  sh: number,
  target: number,
): HTMLCanvasElement {
  const scale = target / Math.max(sw, sh)
  const width = Math.max(8, Math.round(sw * scale))
  const height = Math.max(8, Math.round(sh * scale))
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  canvas.getContext('2d')!.drawImage(src, sx, sy, sw, sh, 0, 0, width, height)
  return canvas
}

export function extractGridCells(image: OcrSource): GridCell[] | null {
  const canvas = drawToCanvas(image)
  const { width, height } = canvas
  const ctx = canvas.getContext('2d')!
  const imageData = ctx.getImageData(0, 0, width, height)
  const gray = computeGray(imageData)

  let sum = 0
  for (let i = 0; i < gray.length; i++) sum += gray[i]!
  const mean = sum / gray.length
  const isDarkTheme = mean < 128

  const gridGray = isDarkTheme ? new Uint8Array(gray).map((value) => 255 - value) : gray
  const gridThreshold = Math.min(otsuThreshold(gridGray), MAX_LINE_THRESHOLD)
  const binary = thresholdGray(gridGray, gridThreshold)

  const { rows, cols } = findGridLines(binary, width, height)
  const bounds = computeCellBounds(rows, cols)
  if (!bounds) return null

  const cells: GridCell[] = []
  for (let r = 0; r < BOARD_SIZE; r++) {
    for (let c = 0; c < BOARD_SIZE; c++) {
      const top = bounds.rows[r]!
      const bottom = bounds.rows[r + 1]!
      const left = bounds.cols[c]!
      const right = bounds.cols[c + 1]!
      const cellHeight = bottom - top
      const cellWidth = right - left
      if (cellHeight < 6 || cellWidth < 6) {
        cells.push({ canvas: null, isEmpty: true })
        continue
      }
      const padH = Math.round(cellHeight * PADDING_RATIO)
      const padW = Math.round(cellWidth * PADDING_RATIO)
      const sx = left + padW
      const sy = top + padH
      const sw = cellWidth - padW * 2
      const sh = cellHeight - padH * 2
      if (sw < 4 || sh < 4) {
        cells.push({ canvas: null, isEmpty: true })
        continue
      }

      let ink = 0
      for (let y = sy; y < sy + sh; y++) {
        for (let x = sx; x < sx + sw; x++) {
          ink += binary[y * width + x]!
        }
      }
      const density = ink / (sw * sh)
      const isEmpty = density < EMPTY_INK_DENSITY
      const cellCanvas = isEmpty ? null : cropToCanvas(canvas, sx, sy, sw, sh, TARGET_CELL_SIZE)
      cells.push({ canvas: cellCanvas, isEmpty })
    }
  }
  return cells
}
