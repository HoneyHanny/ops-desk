import { Tab } from '@/lib/types'
import { create } from 'zustand'
import { persist, StorageValue } from 'zustand/middleware'
import { invoke } from '@tauri-apps/api/core'

const CURRENT_TAB_KEY = 'current-tab'

export interface MainStateStore extends MainState, MainActions {}

export interface MainState {
  current: Tab
}

export interface MainActions {
  setCurrent: (current: Tab) => void
}

// Custom Tauri storage adapter for Zustand
const tauriStorage = {
  getItem: async (name: string): Promise<string | null> => {
    try {
      const value = await invoke<string | null>('get_store_value', { key: name })
      return value
    } catch {
      return null
    }
  },
  setItem: async (name: string, value: string): Promise<void> => {
    try {
      await invoke('set_store_value', { key: name, value })
    } catch (error) {
      console.error('Failed to set store value:', error)
    }
  },
  removeItem: async (name: string): Promise<void> => {
    try {
      await invoke('remove_store_value', { key: name })
    } catch {
      // ignore
    }
  },
}

export const useMainStateStore = create<MainStateStore>()(
  persist(
    set => ({
      current: 'home',
      setCurrent: current => set({ current }),
    }),
    {
      name: CURRENT_TAB_KEY,
      storage: {
        getItem: async (name: string): Promise<StorageValue<MainStateStore> | null> => {
          const value = await tauriStorage.getItem(name)
          return value ? JSON.parse(value) : null
        },
        setItem: async (name: string, value: StorageValue<MainStateStore>): Promise<void> => {
          await tauriStorage.setItem(name, JSON.stringify(value))
        },
        removeItem: async (name: string): Promise<void> => {
          await tauriStorage.removeItem(name)
        },
      },
    }
  )
)
