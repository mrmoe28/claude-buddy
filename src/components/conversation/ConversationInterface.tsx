'use client'

import { useConversationStore } from '@/store/conversationStore'
import { MessageList } from './MessageList'
import { RealVoiceControls } from '../voice/RealVoiceControls'
import { ModernWelcome } from './ModernWelcome'

export function ConversationInterface() {
  const { messages, error } = useConversationStore()

  return (
    <div className="flex flex-col h-full">
      {/* Main conversation area */}
      <div className="flex-1 overflow-hidden">
        {messages.length === 0 ? (
          <ModernWelcome />
        ) : (
          <MessageList messages={messages} />
        )}
      </div>

      {/* Error display */}
      {error && (
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl mx-6 mb-4 p-4 shadow-lg">
          <div className="flex items-center space-x-2">
            <div className="w-2 h-2 bg-red-500 rounded-full"></div>
            <div className="text-red-800 dark:text-red-200 text-sm font-medium">
              <strong>Error:</strong> {error}
            </div>
          </div>
        </div>
      )}

      {/* Voice controls */}
      <div className="flex-shrink-0 border-t border-gray-200/50 dark:border-gray-700/50">
        <RealVoiceControls />
      </div>
    </div>
  )
}