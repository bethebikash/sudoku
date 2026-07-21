import { useCallback, useEffect, useRef } from 'react'
import { useGameStore } from '../store/gameStore'
import { useTimer } from './useTimer'

export function useGameTimer() {
  const timer = useTimer()
  const isPlaying = useGameStore((s) => s.isPlaying)
  const isPaused = useGameStore((s) => s.isPaused)
  const isGameComplete = useGameStore((s) => s.isGameComplete)
  const isGameOver = useGameStore((s) => s.isGameOver)
  const prevPlayingRef = useRef(isPlaying)

  useEffect(() => {
    const justStarted = isPlaying && !prevPlayingRef.current
    if (justStarted) {
      timer.reset()
      timer.start()
    }
    prevPlayingRef.current = isPlaying
  }, [isPlaying, timer])

  useEffect(() => {
    if (isPlaying && !isPaused) {
      timer.resume()
    } else {
      timer.pause()
    }
  }, [isPaused, isPlaying, timer])

  useEffect(() => {
    if (isGameComplete || isGameOver) {
      timer.stop()
    }
  }, [isGameComplete, isGameOver, timer])

  const handlePause = useCallback(() => {
    const { togglePause } = useGameStore.getState()
    togglePause()
  }, [])

  return { ...timer, handlePause }
}
