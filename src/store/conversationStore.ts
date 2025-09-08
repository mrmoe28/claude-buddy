import { create } from 'zustand'
import { devtools } from 'zustand/middleware'
import type { ConversationState, Message } from '@/types'

interface ConversationStore extends ConversationState {
  // Actions
  addMessage: (message: Omit<Message, 'id' | 'timestamp'>) => void
  clearMessages: () => void
  setRecording: (isRecording: boolean) => void
  setProcessing: (isProcessing: boolean) => void
  setPlaying: (isPlaying: boolean) => void
  setAudioLevel: (level: number) => void
  setError: (error: string | null) => void
  updateLastMessage: (content: string, searchResults?: any) => void
}

export const useConversationStore = create<ConversationStore>()(
  devtools(
    (set, get) => ({
      // Initial state
      messages: [],
      isRecording: false,
      isProcessing: false,
      isPlaying: false,
      currentAudioLevel: 0,
      error: null,

      // Actions
      addMessage: (message) => {
        const newMessage: Message = {
          ...message,
          id: crypto.randomUUID(),
          timestamp: new Date(),
        }
        set(
          (state) => ({
            messages: [...state.messages, newMessage],
          }),
          false,
          'addMessage'
        )
      },

      clearMessages: () => {
        set(
          () => ({ messages: [] }),
          false,
          'clearMessages'
        )
      },

      setRecording: (isRecording) => {
        set(
          () => ({ isRecording }),
          false,
          'setRecording'
        )
      },

      setProcessing: (isProcessing) => {
        set(
          () => ({ isProcessing }),
          false,
          'setProcessing'
        )
      },

      setPlaying: (isPlaying) => {
        set(
          () => ({ isPlaying }),
          false,
          'setPlaying'
        )
      },

      setAudioLevel: (currentAudioLevel) => {
        set(
          () => ({ currentAudioLevel }),
          false,
          'setAudioLevel'
        )
      },

      setError: (error) => {
        set(
          () => ({ error }),
          false,
          'setError'
        )
      },

      updateLastMessage: (content, searchResults) => {
        const { messages } = get()
        if (messages.length === 0) return

        const updatedMessages = [...messages]
        const lastMessage = updatedMessages[updatedMessages.length - 1]
        updatedMessages[updatedMessages.length - 1] = {
          ...lastMessage,
          content,
          searchResults,
        }

        set(
          () => ({ messages: updatedMessages }),
          false,
          'updateLastMessage'
        )
      },
    }),
    {
      name: 'conversation-store',
    }
  )
)