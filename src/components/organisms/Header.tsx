import { memo } from 'react'
import { Grid3X3, Trophy, Sun, Moon, Monitor, Settings, Home } from 'lucide-react'
import { useThemeStore } from '../../store/themeStore'

interface HeaderProps {
  isPlaying?: boolean
  onHomeClick?: () => void
  onStatsClick?: () => void
  onSettingsClick?: () => void
}

const themeIcons = {
  light: Sun,
  dark: Moon,
  system: Monitor,
}

const themeOrder: Array<'light' | 'dark' | 'system'> = ['light', 'dark', 'system']

export const Header = memo(function Header({
  isPlaying,
  onHomeClick,
  onStatsClick,
  onSettingsClick,
}: HeaderProps) {
  const theme = useThemeStore((s) => s.theme)
  const setTheme = useThemeStore((s) => s.setTheme)

  const ThemeIcon = themeIcons[theme]

  const cycleTheme = () => {
    const idx = themeOrder.indexOf(theme)
    setTheme(themeOrder[(idx + 1) % themeOrder.length]!)
  }

  return (
    <header className="flex items-center justify-between py-5" role="banner">
      <div className="flex items-center gap-2.5">
        <div className="w-9 h-9 bg-primary rounded-lg flex items-center justify-center">
          <Grid3X3 className="w-5 h-5 text-white" />
        </div>
        <h1 className="text-xl font-bold text-text-primary tracking-tight">Sudoku</h1>
      </div>
      <div className="flex items-center gap-1">
        {isPlaying && onHomeClick && (
          <button
            onClick={onHomeClick}
            className="w-9 h-9 rounded-lg flex items-center justify-center text-text-muted hover:text-text-primary hover:bg-surface-dark transition-colors"
            aria-label="Exit to home"
          >
            <Home className="w-5 h-5" />
          </button>
        )}
        <button
          onClick={cycleTheme}
          className="w-9 h-9 rounded-lg flex items-center justify-center text-text-muted hover:text-text-primary hover:bg-surface-dark transition-colors"
          aria-label={`Theme: ${theme}. Click to change.`}
        >
          <ThemeIcon className="w-5 h-5" />
        </button>
        {onStatsClick && (
          <button
            onClick={onStatsClick}
            className="w-9 h-9 rounded-lg flex items-center justify-center text-text-muted hover:text-text-primary hover:bg-surface-dark transition-colors"
            aria-label="View statistics"
          >
            <Trophy className="w-5 h-5" />
          </button>
        )}
        {onSettingsClick && (
          <button
            onClick={onSettingsClick}
            className="w-9 h-9 rounded-lg flex items-center justify-center text-text-muted hover:text-text-primary hover:bg-surface-dark transition-colors"
            aria-label="Settings"
          >
            <Settings className="w-5 h-5" />
          </button>
        )}
      </div>
    </header>
  )
})
