export const BOARD_SIZE = 9

export const MAX_MISTAKES = 3

export const MAX_HINTS = 3

export const DIFFICULTY_CONFIG = {
  easy: { removeCount: 35, label: 'Easy' },
  medium: { removeCount: 45, label: 'Medium' },
  hard: { removeCount: 52, label: 'Hard' },
  expert: { removeCount: 58, label: 'Expert' },
} as const
