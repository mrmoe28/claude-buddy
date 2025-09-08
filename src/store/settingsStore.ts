import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { AppSettings } from '@/types'

interface SettingsStore extends AppSettings {
  // Actions
  setTheme: (theme: 'light' | 'dark' | 'system') => void
  updateVoiceSettings: (settings: Partial<AppSettings['voice']>) => void
  updateAudioSettings: (settings: Partial<AppSettings['audio']>) => void
  setApiKey: (apiKey: string) => void
  resetToDefaults: () => void
}

const defaultSettings: AppSettings = {
  theme: 'dark',
  audio: {
    sampleRate: 44100,
    channels: 1,
    bitDepth: 16,
    maxDuration: 300, // 5 minutes
  },
  voice: {
    language: 'en-US',
    rate: 1.0,
    pitch: 1.0,
    useOpenAI: true, // Default to OpenAI TTS for better quality
    openAIVoice: 'alloy',
    openAIModel: 'tts-1',
    openAISpeed: 1.0,
    // Continuous listening settings
    continuousMode: false, // Default to push-to-talk
    voiceActivationThreshold: 0.3, // 30% audio level to trigger
    silenceTimeout: 2000, // 2 seconds of silence before stopping
  },
}

export const useSettingsStore = create<SettingsStore>()(
  persist(
    (set, get) => ({
      ...defaultSettings,

      setTheme: (theme) => {
        set(() => ({ theme }))
        // Apply theme to document
        const root = document.documentElement
        if (theme === 'dark') {
          root.classList.add('dark')
        } else if (theme === 'light') {
          root.classList.remove('dark')
        } else {
          // System theme
          const isDark = window.matchMedia('(prefers-color-scheme: dark)').matches
          root.classList.toggle('dark', isDark)
        }
      },

      updateVoiceSettings: (settings) => {
        const currentVoice = get().voice
        set(() => ({
          voice: { ...currentVoice, ...settings }
        }))
      },

      updateAudioSettings: (settings) => {
        const currentAudio = get().audio
        set(() => ({
          audio: { ...currentAudio, ...settings }
        }))
      },

      setApiKey: (apiKey) => {
        set(() => ({ apiKey }))
      },

      resetToDefaults: () => {
        set(() => ({ ...defaultSettings }))
      },
    }),
    {
      name: 'claude-buddy-settings',
      // Don't persist API key for security
      partialize: (state) => ({
        theme: state.theme,
        audio: state.audio,
        voice: state.voice,
      }),
    }
  )
)