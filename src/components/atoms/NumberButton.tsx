import { memo, useCallback } from 'react'

interface NumberButtonProps {
  number: number
  count: number
  onPress: (num: number) => void
}

export const NumberButton = memo(function NumberButton({
  number,
  count,
  onPress,
}: NumberButtonProps) {
  const handleClick = useCallback(() => {
    onPress(number)
  }, [onPress, number])

  const isExhausted = count <= 0

  return (
    <button
      onClick={handleClick}
      disabled={isExhausted}
      aria-label={`Number ${number}${isExhausted ? ', all placed' : `, ${count} remaining`}`}
      className={`
        relative flex items-center justify-center
        w-full aspect-square max-w-[48px]
        rounded-lg
        font-semibold text-lg
        transition-all duration-150
        ${
          isExhausted
            ? 'bg-surface-dark text-text-muted cursor-not-allowed opacity-40'
            : 'bg-surface text-text-primary hover:bg-primary-100 active:scale-95 cursor-pointer shadow-sm hover:shadow-md'
        }
        focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-1
      `}
    >
      {number}
      {!isExhausted && (
        <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 bg-text-muted text-white text-[10px] font-medium rounded-full flex items-center justify-center leading-none">
          {count}
        </span>
      )}
    </button>
  )
})
