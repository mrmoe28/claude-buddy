'use client'

import { Mic, Settings, Sun, Moon, Sparkles, Volume2, MessageSquare } from 'lucide-react'
import { useSettingsStore } from '@/store/settingsStore'
import { useConversationStore } from '@/store/conversationStore'

export function ModernHeader() {
  const { theme, setTheme } = useSettingsStore()
  const { isRecording, isProcessing, messages } = useConversationStore()

  const toggleTheme = () => {
    setTheme(theme === 'dark' ? 'light' : 'dark')
  }

  return (
    <header className="relative bg-white/80 dark:bg-gray-900/80 backdrop-blur-md border-b border-gray-200/50 dark:border-gray-700/50">
      {/* Background gradient */}
      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-orange-500/5 to-transparent dark:via-orange-500/10"></div>
      
      <div className="relative px-6 py-4">
        <div className="flex items-center justify-between">
          {/* Logo and Status */}
          <div className="flex items-center space-x-4">
            {/* Logo */}
            <div className="flex items-center space-x-3">
              <div className="relative">
                <div className="w-10 h-10 bg-gradient-to-br from-orange-500 to-red-500 rounded-xl flex items-center justify-center shadow-lg">
                  <MessageSquare className="w-5 h-5 text-white" strokeWidth={2} />
                </div>
                {(isRecording || isProcessing) && (
                  <div className="absolute -top-1 -right-1 w-4 h-4 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                    <Sparkles className="w-2 h-2 text-white" />
                  </div>
                )}
              </div>
              
              <div>
                <h1 className="text-xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 dark:from-white dark:to-gray-300 bg-clip-text text-transparent">
                  Claude Buddy
                </h1>
                <p className="text-xs text-gray-500 dark:text-gray-400 -mt-1">
                  Voice AI Assistant
                </p>
              </div>
            </div>
            
            {/* Status Indicator */}
            {(isRecording || isProcessing) && (
              <div className="flex items-center space-x-2 bg-gradient-to-r from-gray-100 to-gray-50 dark:from-gray-800 dark:to-gray-700 rounded-full px-4 py-2 border border-gray-200 dark:border-gray-600">
                <div className={`w-2 h-2 rounded-full ${
                  isRecording ? 'bg-red-500 animate-pulse' : 'bg-blue-500 animate-bounce'
                }`}></div>
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  {isRecording ? 'Listening...' : 'Processing...'}
                </span>
              </div>
            )}
          </div>

          {/* Right Side Controls */}
          <div className="flex items-center space-x-3">
            {/* Conversation Counter */}
            {messages.length > 0 && (
              <div className="hidden sm:flex items-center space-x-2 text-sm text-gray-600 dark:text-gray-400 bg-gray-100 dark:bg-gray-800 rounded-full px-3 py-1">
                <MessageSquare className="w-4 h-4" />
                <span>{messages.length} message{messages.length === 1 ? '' : 's'}</span>
              </div>
            )}

            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              className="group relative p-2.5 rounded-xl bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 transition-all duration-200 hover:scale-105 border border-gray-200 dark:border-gray-600"
              aria-label="Toggle theme"
            >
              <div className="relative">
                {theme === 'dark' ? (
                  <Sun className="w-5 h-5 text-yellow-500 group-hover:text-yellow-400 transition-colors" />
                ) : (
                  <Moon className="w-5 h-5 text-gray-600 group-hover:text-gray-800 transition-colors" />
                )}
              </div>
            </button>
            
            {/* Audio Status */}
            <button
              className="group relative p-2.5 rounded-xl bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 transition-all duration-200 hover:scale-105 border border-gray-200 dark:border-gray-600"
              aria-label="Audio settings"
            >
              <Volume2 className="w-5 h-5 text-green-600 dark:text-green-400" />
              <div className="absolute -top-1 -right-1 w-3 h-3 bg-green-500 rounded-full border-2 border-white dark:border-gray-900"></div>
            </button>
            
            {/* Settings */}
            <button
              className="group relative p-2.5 rounded-xl bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 transition-all duration-200 hover:scale-105 border border-gray-200 dark:border-gray-600"
              aria-label="Settings"
            >
              <Settings className="w-5 h-5 text-gray-600 dark:text-gray-400 group-hover:text-blue-500 transition-colors" />
            </button>
          </div>
        </div>
      </div>
    </header>
  )
}