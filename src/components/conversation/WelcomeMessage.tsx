'use client'

import { Mic, MessageSquare, Volume2 } from 'lucide-react'

export function WelcomeMessage() {
  return (
    <div className="flex flex-col items-center justify-center h-full p-8 text-center">
      <div className="max-w-lg">
        <div className="mb-8">
          <div className="w-20 h-20 bg-gradient-to-br from-orange-500 to-orange-600 rounded-full flex items-center justify-center mx-auto mb-6">
            <MessageSquare className="w-10 h-10 text-white" />
          </div>
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
            Welcome to Claude Buddy
          </h2>
          <p className="text-lg text-gray-600 dark:text-gray-400 mb-8">
            Your voice-enabled AI assistant. Press the microphone button below to start a natural conversation with Claude.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="flex flex-col items-center p-4">
            <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/20 rounded-lg flex items-center justify-center mb-3">
              <Mic className="w-6 h-6 text-blue-600 dark:text-blue-400" />
            </div>
            <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
              Voice Input
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-400 text-center">
              Speak naturally and your voice will be converted to text
            </p>
          </div>

          <div className="flex flex-col items-center p-4">
            <div className="w-12 h-12 bg-green-100 dark:bg-green-900/20 rounded-lg flex items-center justify-center mb-3">
              <MessageSquare className="w-6 h-6 text-green-600 dark:text-green-400" />
            </div>
            <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
              AI Conversation
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-400 text-center">
              Chat with Claude AI using natural language
            </p>
          </div>

          <div className="flex flex-col items-center p-4">
            <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900/20 rounded-lg flex items-center justify-center mb-3">
              <Volume2 className="w-6 h-6 text-purple-600 dark:text-purple-400" />
            </div>
            <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
              Voice Output
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-400 text-center">
              Hear Claude's responses spoken aloud
            </p>
          </div>
        </div>

        <div className="text-sm text-gray-500 dark:text-gray-500">
          <p>
            <strong>Tip:</strong> Make sure your microphone is enabled and click the record button to begin
          </p>
        </div>
      </div>
    </div>
  )
}