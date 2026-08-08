import { memo, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { ScanLine, ImageUp, Loader2, X, RotateCcw } from 'lucide-react'
import { Button } from '../atoms/Button'
import { loadImageFromFile } from '../../utils/sudokuImage'
import { solveSudokuFromImage } from '../../utils/sudokuOcr'
import type { OcrResult } from '../../utils/sudokuOcr'

interface OcrSolverModalProps {
  onClose: () => void
}

type Phase = 'idle' | 'preview' | 'processing' | 'result' | 'error'

interface CropRect {
  x: number
  y: number
  size: number
}

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))

function CropPreview({
  imageUrl,
  image,
  crop,
  onChange,
}: {
  imageUrl: string
  image: HTMLImageElement
  crop: CropRect
  onChange: (crop: CropRect) => void
}) {
  const width = image.naturalWidth
  const height = image.naturalHeight
  const minSize = Math.max(8, Math.round(Math.min(width, height) * 0.05))
  const wrapperRef = useRef<HTMLDivElement>(null)
  const [availableWidth, setAvailableWidth] = useState(0)
  const dragRef = useRef<{
    mode: 'move' | 'resize'
    startX: number
    startY: number
    crop: CropRect
  } | null>(null)

  useLayoutEffect(() => {
    const el = wrapperRef.current
    if (!el) return
    const update = () => setAvailableWidth(el.getBoundingClientRect().width)
    update()
    const observer = new ResizeObserver(update)
    observer.observe(el)
    return () => observer.disconnect()
  }, [width, height])

  const maxWidth = 400
  const maxHeight = 240
  const scale =
    availableWidth > 0
      ? Math.min(maxWidth / width, maxHeight / height, availableWidth / width, 1)
      : 0
  const displayWidth = scale > 0 ? Math.max(1, Math.round(width * scale)) : 0
  const displayHeight = scale > 0 ? Math.max(1, Math.round(height * scale)) : 0

  const toSource = (pixels: number) => (scale > 0 ? pixels / scale : 0)

  const handlePointerDown = (e: React.PointerEvent, mode: 'move' | 'resize') => {
    e.preventDefault()
    e.stopPropagation()
    dragRef.current = { mode, startX: e.clientX, startY: e.clientY, crop: { ...crop } }
    e.currentTarget.setPointerCapture(e.pointerId)
  }

  const handlePointerMove = (e: React.PointerEvent) => {
    const drag = dragRef.current
    if (!drag) return
    const deltaX = toSource(e.clientX - drag.startX)
    const deltaY = toSource(e.clientY - drag.startY)
    let { x, y, size } = drag.crop
    if (drag.mode === 'move') {
      x = clamp(x + deltaX, 0, width - size)
      y = clamp(y + deltaY, 0, height - size)
    } else {
      const growth = Math.max(deltaX, deltaY)
      size = clamp(size + growth, minSize, Math.min(width - x, height - y))
      x = clamp(x, 0, width - size)
      y = clamp(y, 0, height - size)
    }
    onChange({ x, y, size })
  }

  const handlePointerUp = (e: React.PointerEvent) => {
    if (dragRef.current) {
      dragRef.current = null
      e.currentTarget.releasePointerCapture(e.pointerId)
    }
  }

  return (
    <div ref={wrapperRef} className="w-full">
      <div
        className="relative mx-auto rounded-xl overflow-hidden select-none touch-none"
        style={{ width: displayWidth, height: displayHeight }}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
      >
        <img
          src={imageUrl}
          alt="Uploaded Sudoku board"
          draggable={false}
          className="absolute inset-0 w-full h-full object-contain"
        />
        {scale > 0 && (
          <div
            className="absolute border-2 border-primary cursor-move"
            style={{
              left: crop.x * scale,
              top: crop.y * scale,
              width: crop.size * scale,
              height: crop.size * scale,
              boxShadow: '0 0 0 9999px rgba(0,0,0,0.45)',
            }}
            onPointerDown={(e) => handlePointerDown(e, 'move')}
          >
            <div
              className="absolute bottom-0 right-0 w-4 h-4 translate-x-1/2 translate-y-1/2 rounded-sm bg-primary cursor-nwse-resize"
              onPointerDown={(e) => handlePointerDown(e, 'resize')}
            />
          </div>
        )}
      </div>
    </div>
  )
}

function ReadOnlyGrid({
  values,
  givens,
  large = false,
  className = '',
}: {
  values: (number | null)[][]
  givens: (number | null)[][]
  large?: boolean
  className?: string
}) {
  const boxes: React.ReactNode[] = []
  for (let boxRow = 0; boxRow < 3; boxRow++) {
    for (let boxCol = 0; boxCol < 3; boxCol++) {
      const cells: React.ReactNode[] = []
      for (let cellRow = 0; cellRow < 3; cellRow++) {
        for (let cellCol = 0; cellCol < 3; cellCol++) {
          const row = boxRow * 3 + cellRow
          const col = boxCol * 3 + cellCol
          const value = values[row]?.[col] ?? null
          const isGiven = givens[row]?.[col] != null
          cells.push(
            <div
              key={`${row}-${col}`}
              className="flex items-center justify-center aspect-square bg-cell-default rounded-[1px]"
            >
              {value !== null && (
                <span
                  className={`select-none leading-none ${
                    large ? 'text-xl sm:text-2xl' : 'text-xs sm:text-sm'
                  } ${isGiven ? 'text-text-primary font-bold' : 'text-primary font-semibold'}`}
                >
                  {value}
                </span>
              )}
            </div>,
          )
        }
      }
      boxes.push(
        <div
          key={`${boxRow}-${boxCol}`}
          className="grid grid-cols-3 gap-[1px] bg-cell-border w-full"
        >
          {cells}
        </div>,
      )
    }
  }
  return (
    <div
      className={`bg-box-border p-[2px] rounded-md overflow-hidden ${
        large ? 'w-full' : 'w-max'
      } ${className}`}
    >
      <div className="grid grid-cols-3 gap-[2px] w-full">{boxes}</div>
    </div>
  )
}

export const OcrSolverModal = memo(function OcrSolverModal({ onClose }: OcrSolverModalProps) {
  const [phase, setPhase] = useState<Phase>('idle')
  const [imageUrl, setImageUrl] = useState<string | null>(null)
  const [image, setImage] = useState<HTMLImageElement | null>(null)
  const [crop, setCrop] = useState<CropRect>({ x: 0, y: 0, size: 1 })
  const [stage, setStage] = useState('')
  const [done, setDone] = useState(0)
  const [total, setTotal] = useState(0)
  const [result, setResult] = useState<OcrResult | null>(null)
  const [error, setError] = useState('')
  const fileInputRef = useRef<HTMLInputElement>(null)
  const dragDepthRef = useRef(0)

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', handleKeyDown)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = ''
    }
  }, [onClose])

  useEffect(() => {
    return () => {
      if (imageUrl) URL.revokeObjectURL(imageUrl)
    }
  }, [imageUrl])

  const setCropToFull = useCallback((loaded: HTMLImageElement) => {
    const size = Math.min(loaded.naturalWidth, loaded.naturalHeight)
    setCrop({
      x: Math.round((loaded.naturalWidth - size) / 2),
      y: Math.round((loaded.naturalHeight - size) / 2),
      size,
    })
  }, [])

  const handleFile = useCallback(
    async (file: File | null | undefined) => {
      if (!file) return
      if (!file.type.startsWith('image/')) {
        setError('That file is not an image. Upload a PNG or JPG screenshot.')
        setPhase('error')
        return
      }
      try {
        const loaded = await loadImageFromFile(file)
        if (imageUrl) URL.revokeObjectURL(imageUrl)
        setImage(loaded)
        setImageUrl(URL.createObjectURL(file))
        setCropToFull(loaded)
        setError('')
        setPhase('preview')
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Could not load the image.')
        setPhase('error')
      }
    },
    [imageUrl, setCropToFull],
  )

  const resetCrop = useCallback(() => {
    if (image) setCropToFull(image)
  }, [image, setCropToFull])

  const handleSolve = useCallback(async () => {
    if (!image) return
    setPhase('processing')
    setDone(0)
    setTotal(0)
    setStage('')
    const size = Math.max(8, Math.round(crop.size))
    const canvas = document.createElement('canvas')
    canvas.width = size
    canvas.height = size
    canvas
      .getContext('2d')!
      .drawImage(image, Math.round(crop.x), Math.round(crop.y), size, size, 0, 0, size, size)
    try {
      const solved = await solveSudokuFromImage(canvas, (progress) => {
        setStage(progress.stage)
        setDone(progress.done)
        setTotal(progress.total)
      })
      setResult(solved)
      setPhase('result')
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong during recognition.')
      setPhase('error')
    }
  }, [image, crop])

  const resetToIdle = useCallback(() => {
    if (imageUrl) URL.revokeObjectURL(imageUrl)
    setImageUrl(null)
    setImage(null)
    setResult(null)
    setError('')
    setPhase('idle')
  }, [imageUrl])

  const progressPercent = total > 1 ? Math.round((done / total) * 100) : 0
  const givenCount = result
    ? result.givens.reduce((acc, row) => acc + row.filter((v) => v !== null).length, 0)
    : 0

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Scan and solve a Sudoku puzzle"
      onDragOver={(e) => {
        e.preventDefault()
        e.dataTransfer.dropEffect = 'copy'
      }}
      onDrop={(e) => {
        e.preventDefault()
        dragDepthRef.current = 0
        handleFile(e.dataTransfer.files[0])
      }}
      onDragEnter={(e) => {
        e.preventDefault()
        dragDepthRef.current++
      }}
      onDragLeave={(e) => {
        e.preventDefault()
        dragDepthRef.current--
        if (dragDepthRef.current <= 0) dragDepthRef.current = 0
      }}
    >
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm animate-fade-in"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="relative bg-surface rounded-2xl shadow-xl p-6 sm:p-7 max-w-md w-full animate-slide-up max-h-[90dvh] overflow-y-auto">
        <button
          onClick={onClose}
          aria-label="Close"
          className="absolute top-4 right-4 p-1.5 rounded-lg text-text-muted hover:bg-surface-dark transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2 mb-4">
          <ScanLine className="w-5 h-5 text-text-muted" />
          <h2 className="text-lg font-semibold text-text-primary">Scan &amp; Solve</h2>
        </div>

        {phase === 'idle' && (
          <label className="flex flex-col items-center justify-center gap-3 border-2 border-dashed border-border-strong rounded-xl p-10 cursor-pointer hover:bg-surface-dark transition-colors text-center">
            <ImageUp className="w-9 h-9 text-text-muted" />
            <p className="text-sm font-medium text-text-primary">Upload a Sudoku screenshot</p>
            <p className="text-xs text-text-muted max-w-xs">
              Tap to choose an image or drag it here. A clear, front-facing shot of the full 9x9
              board works best.
            </p>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                handleFile(e.target.files?.[0])
                e.target.value = ''
              }}
            />
          </label>
        )}

        {phase === 'preview' && imageUrl && image && (
          <div className="flex flex-col gap-3">
            <CropPreview imageUrl={imageUrl} image={image} crop={crop} onChange={setCrop} />
            <p className="text-xs text-text-muted text-center">
              Drag the box to frame the 9x9 board and use the corner to resize.
            </p>
            <button
              onClick={resetCrop}
              className="mx-auto inline-flex items-center gap-1.5 text-xs text-text-muted hover:text-text-primary transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset crop
            </button>
            <div className="flex gap-2">
              <Button variant="primary" onClick={handleSolve} className="flex-1">
                Solve
              </Button>
              <Button variant="secondary" onClick={() => fileInputRef.current?.click()}>
                Change Image
              </Button>
            </div>
            <p className="text-xs text-text-muted text-center">
              Uses in-browser OCR. The first scan downloads a small recognition model (~11 MB).
            </p>
          </div>
        )}

        {phase === 'processing' && (
          <div className="flex flex-col items-center gap-4 py-8">
            <Loader2 className="w-9 h-9 text-primary animate-spin" />
            <p className="text-sm text-text-secondary">{stage}</p>
            {total > 1 && (
              <div className="w-full">
                <div className="w-full h-2 bg-surface-dark rounded-full overflow-hidden">
                  <div
                    className="h-2 bg-primary rounded-full transition-all duration-200"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
                <p className="text-xs text-text-muted mt-2 text-center">
                  {done}/{total} cells recognized
                </p>
              </div>
            )}
          </div>
        )}

        {phase === 'result' && result && (
          <div className="flex flex-col gap-5">
            <div className="flex flex-col gap-3">
              <p className="text-xs font-medium text-text-muted text-center">Solved</p>
              <ReadOnlyGrid
                large
                className="mx-auto w-full max-w-[340px]"
                values={result.solution}
                givens={result.givens}
              />
            </div>
            <div className="flex items-center justify-center gap-3">
              {imageUrl && (
                <img
                  src={imageUrl}
                  alt="Uploaded Sudoku board"
                  className="w-14 h-14 object-contain rounded-lg border border-border"
                />
              )}
              <p className="text-xs text-text-muted">
                {givenCount} givens recognized &middot; solved in your browser
              </p>
            </div>
            <div className="flex gap-2">
              <Button variant="primary" onClick={resetToIdle} className="flex-1">
                Scan Another
              </Button>
              <Button variant="secondary" onClick={onClose}>
                Done
              </Button>
            </div>
          </div>
        )}

        {phase === 'error' && (
          <div className="flex flex-col gap-4">
            <p className="text-sm text-error bg-error-light rounded-lg p-3">{error}</p>
            <div className="flex gap-2">
              <Button
                variant="primary"
                onClick={() => (imageUrl ? setPhase('preview') : setPhase('idle'))}
                className="flex-1"
              >
                Try Again
              </Button>
              <Button variant="secondary" onClick={onClose}>
                Close
              </Button>
            </div>
          </div>
        )}

        <p className="text-[11px] text-text-muted mt-4 text-center">
          Solves any valid Sudoku grid in your browser.
        </p>
      </div>
    </div>
  )
})
