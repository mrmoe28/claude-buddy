'use client'

import { User, Bot, Volume2 } from 'lucide-react'
import { Message } from '@/types'
import { formatDistanceToNow } from '@/lib/utils'
import { SearchResults } from '../search/SearchResults'

interface MessageBubbleProps {
  message: Message
}

export function MessageBubble({ message }: MessageBubbleProps) {
  const isUser = message.role === 'user'

  const handlePlayAudio = () => {
    if (message.audioUrl) {
      const audio = new Audio(message.audioUrl)
      audio.play()
    } else if (!isUser) {
      // Use speech synthesis for assistant messages without audio
      const utterance = new SpeechSynthesisUtterance(message.content)
      speechSynthesis.speak(utterance)
    }
  }

  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}>
      <div className={`flex max-w-[80%] ${isUser ? 'flex-row-reverse' : 'flex-row'} gap-3`}>
        {/* Avatar */}
        <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${
          isUser 
            ? 'bg-orange-500 text-white' 
            : 'bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-400'
        }`}>
          {isUser ? (
            <User className="w-4 h-4" />
          ) : (
            <Bot className="w-4 h-4" />
          )}
        </div>

        {/* Message content */}
        <div className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}>
          <div className={`rounded-2xl px-4 py-2 ${
            isUser
              ? 'bg-orange-500 text-white rounded-br-sm'
              : 'bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white rounded-bl-sm border border-gray-200 dark:border-gray-700'
          }`}>
            <p className="text-sm leading-relaxed whitespace-pre-wrap">
              {message.content}
            </p>
            
            {/* Search results */}
            {message.searchResults && (
              <div className="mt-3">
                <SearchResults 
                  query={message.searchResults.query}
                  results={message.searchResults.results}
                />
              </div>
            )}
          </div>

          {/* Message metadata */}
          <div className="flex items-center gap-2 mt-1">
            <span className="text-xs text-gray-500 dark:text-gray-500">
              {formatDistanceToNow(message.timestamp)}
            </span>
            
            {/* Play audio button for assistant messages */}
            {!isUser && (
              <button
                onClick={handlePlayAudio}
                className="p-1 rounded-full hover:bg-gray-100 dark:hover:bg-dark-border transition-colors"
                title="Play audio"
              >
                <Volume2 className="w-3 h-3 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}