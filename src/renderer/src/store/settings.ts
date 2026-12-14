import { create } from 'zustand'
import type { AppSettings, AppSettingsPatch } from '@shared/schemas'

interface SettingsState {
  settings: AppSettings | null
  loading: boolean
  saving: boolean
  error: string | null
  load: () => Promise<void>
  update: (patch: AppSettingsPatch) => Promise<boolean>
}

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error)
}

export const useSettingsStore = create<SettingsState>((set) => ({
  settings: null,
  loading: false,
  saving: false,
  error: null,
  load: async () => {
    set({ loading: true, error: null })
    try {
      const settings = await window.amine.getSettings()
      set({ settings, loading: false })
    } catch (error) {
      set({ error: errorMessage(error), loading: false })
    }
  },
  update: async (patch) => {
    set({ saving: true, error: null })
    try {
      const settings = await window.amine.updateSettings(patch)
      set({ settings, saving: false })
      return true
    } catch (error) {
      set({ error: errorMessage(error), saving: false })
      return false
    }
  },
}))
