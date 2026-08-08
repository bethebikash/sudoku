import { create } from 'zustand'

interface UIState {
  showNewGameModal: boolean
  showGameOverModal: boolean
  showSuccessModal: boolean
  showStatsModal: boolean
  showSettingsModal: boolean
  showExitConfirmModal: boolean
  showOcrSolver: boolean
  setShowNewGameModal: (show: boolean) => void
  setShowGameOverModal: (show: boolean) => void
  setShowSuccessModal: (show: boolean) => void
  setShowStatsModal: (show: boolean) => void
  setShowSettingsModal: (show: boolean) => void
  setShowExitConfirmModal: (show: boolean) => void
  setShowOcrSolver: (show: boolean) => void
  closeAllModals: () => void
}

export const useUIStore = create<UIState>((set) => ({
  showNewGameModal: false,
  showGameOverModal: false,
  showSuccessModal: false,
  showStatsModal: false,
  showSettingsModal: false,
  showExitConfirmModal: false,
  showOcrSolver: false,
  setShowNewGameModal: (show) => set({ showNewGameModal: show }),
  setShowGameOverModal: (show) => set({ showGameOverModal: show }),
  setShowSuccessModal: (show) => set({ showSuccessModal: show }),
  setShowStatsModal: (show) => set({ showStatsModal: show }),
  setShowSettingsModal: (show) => set({ showSettingsModal: show }),
  setShowExitConfirmModal: (show) => set({ showExitConfirmModal: show }),
  setShowOcrSolver: (show) => set({ showOcrSolver: show }),
  closeAllModals: () =>
    set({
      showNewGameModal: false,
      showGameOverModal: false,
      showSuccessModal: false,
      showStatsModal: false,
      showSettingsModal: false,
      showExitConfirmModal: false,
      showOcrSolver: false,
    }),
}))
