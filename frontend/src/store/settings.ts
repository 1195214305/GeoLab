import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import { defaultTutorSettings, type TutorSettings } from '../lib/tutor-config'

interface SettingsState extends TutorSettings {
  save: (settings: TutorSettings) => void
}

export const useSettings = create<SettingsState>()(
  persist(
    (set) => ({
      ...defaultTutorSettings,
      apiKey: '',
      save: (settings) => set(settings),
    }),
    {
      name: 'geolab-settings',
      partialize: ({ apiKey, region, model }) => ({ apiKey, region, model }),
      storage: createJSONStorage(() => ({
        getItem(name) {
          const current = sessionStorage.getItem(name)
          if (current !== null) return current

          const legacy = localStorage.getItem(name)
          if (legacy !== null) {
            sessionStorage.setItem(name, legacy)
            localStorage.removeItem(name)
          }
          return legacy
        },
        setItem: (name, value) => sessionStorage.setItem(name, value),
        removeItem: (name) => sessionStorage.removeItem(name),
      })),
    },
  ),
)
