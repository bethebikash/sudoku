# Sudoku

A production-quality Sudoku web application built with React, TypeScript, and modern web technologies.

## Features

- **4 difficulty levels** with unique solution guarantee
- **Dark mode** with light/dark/system theme toggle
- **Notes/Pencil marks** — toggle with N key, auto-remove from peers
- **Undo/Redo** — full history stack (Ctrl+Z / Ctrl+Y)
- **Hints** — reveal a random empty cell (H key)
- **Daily challenges** — seeded puzzle per calendar day
- **Pause/Resume** — board hidden during pause
- **Statistics** — win/loss tracking, streaks, per-difficulty best times
- **Configurable settings** — max mistakes, auto-remove notes, show timer
- **Game persistence** — resume where you left off on reload
- **Keyboard navigation** — arrows, numbers, delete, shortcuts
- **ARIA accessibility** — screen reader compatible

## Tech Stack

- **React 19** with TypeScript (strict mode)
- **Vite 8** for fast builds
- **Tailwind CSS v4** for styling
- **Zustand** for state management
- **Lucide React** for icons
- **Vitest + React Testing Library** for unit tests (74 tests)
- **Playwright** for E2E tests

## Getting Started

```bash
# Install dependencies
npm install

# Start dev server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## Testing

```bash
# Run unit tests
npm test

# Run unit tests in watch mode
npm run test:watch

# Run E2E tests (requires dev server running)
npm run test:e2e

# Run E2E tests with UI
npm run test:e2e:ui
```

## Project Structure

```
src/
  algorithms/        # Sudoku generation, solving, validation (from scratch)
  components/
    atoms/           # Button, Cell, Modal
    molecules/       # DifficultySelector, GameInfo, NumberPad, StatsModal, SettingsModal
    organisms/       # Board, GameControls, Header
  constants/         # Board size, difficulty configs
  hooks/             # useTimer, useGameTimer, useKeyboardNavigation
  pages/             # GamePage
  store/             # Zustand stores (gameStore, uiStore, statsStore, themeStore, settingsStore)
  styles/            # Tailwind CSS theme with dark mode
  test/              # Test setup
  types/             # TypeScript type definitions
```

## Keyboard Shortcuts

| Key | Action |
|-----|--------|
| Arrow keys | Move cell selection |
| 1-9 | Enter number in selected cell |
| Delete/Backspace | Clear cell |
| N | Toggle notes mode |
| H | Give hint |
| P | Pause/Resume |
| Escape | Close modals |
| Ctrl+Z | Undo |
| Ctrl+Y / Ctrl+Shift+Z | Redo |

## License

MIT
