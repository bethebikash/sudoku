import { memo } from 'react'
import { Clock, AlertTriangle } from 'lucide-react'

interface GameInfoProps {
  mistakes: number
  maxMistakes: number
  timerFormatted: string
}

export const GameInfo = memo(function GameInfo({
  mistakes,
  maxMistakes,
  timerFormatted,
}: GameInfoProps) {
  return (
    <div className="flex items-center justify-between max-w-[468px] mx-auto w-full px-1">
      <div className="flex items-center gap-2" aria-label={`Timer: ${timerFormatted}`}>
        <Clock className="w-4 h-4 text-text-secondary" />
        <span className="font-mono text-sm font-semibold text-text-primary tabular-nums">
          {timerFormatted}
        </span>
      </div>
      <div
        className={`flex items-center gap-2 ${
          mistakes >= maxMistakes - 1 ? 'text-error' : 'text-text-secondary'
        }`}
        aria-label={`Mistakes: ${mistakes} of ${maxMistakes}`}
      >
        <AlertTriangle className="w-4 h-4" />
        <span className="text-sm font-semibold tabular-nums">
          {mistakes}/{maxMistakes}
        </span>
      </div>
    </div>
  )
})
