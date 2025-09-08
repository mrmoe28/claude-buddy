'use client'

import { useState, useEffect, useRef } from 'react'
import { Mic, Square, Trash2, Volume2, Settings, Pause } from 'lucide-react'
import { useConversationStore } from '@/store/conversationStore'
import { ModernAudioVisualization } from './ModernAudioVisualization'
import { SpeechRecognitionService } from '@/lib/speech-recognition'
import { TextToSpeechService } from '@/lib/text-to-speech'
import { chatApi, ApiError } from '@/lib/api'
import { useSettingsStore } from '@/store/settingsStore'

export function ModernVoiceControls() {
  const {
    isRecording,
    isProcessing,
    isPlaying,
    currentAudioLevel,
    setRecording,
    setProcessing,
    setError,
    addMessage,
    clearMessages,
  } = useConversationStore()

  const [mediaRecorder, setMediaRecorder] = useState<MediaRecorder | null>(null)

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        }
      })

      const recorder = new MediaRecorder(stream, {
        mimeType: MediaRecorder.isTypeSupported('audio/webm') ? 'audio/webm' : 'audio/mp4'
      })

      const audioChunks: Blob[] = []

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunks.push(event.data)
        }
      }

      recorder.onstop = async () => {
        setProcessing(true)
        const audioBlob = new Blob(audioChunks, { type: recorder.mimeType })
        
        // Simulate speech recognition and AI response
        await simulateSpeechRecognition(audioBlob)
        
        // Clean up
        stream.getTracks().forEach(track => track.stop())
        setProcessing(false)
      }

      recorder.start()
      setMediaRecorder(recorder)
      setRecording(true)
      setError(null)

    } catch (error) {
      setError('Microphone access denied. Please enable microphone permissions and try again.')
      console.error('Error accessing microphone:', error)
    }
  }

  const stopRecording = () => {
    if (mediaRecorder && mediaRecorder.state === 'recording') {
      mediaRecorder.stop()
      setMediaRecorder(null)
      setRecording(false)
    }
  }

  const simulateSpeechRecognition = async (audioBlob: Blob) => {
    // Simulate processing delay
    await new Promise(resolve => setTimeout(resolve, 1500))
    
    addMessage({
      role: 'user',
      content: 'Hello Claude! I\'m excited to try this voice interface. How are you today?',
    })

    // Simulate Claude's response with a more realistic delay
    setTimeout(() => {
      addMessage({
        role: 'assistant',
        content: 'Hello! I\'m doing wonderfully, thank you for asking. I\'m excited to chat with you through this voice interface! This is a demonstration of how our conversation would work. I can help you with questions, creative tasks, analysis, and much more. What would you like to explore together?',
      })
    }, 2000)
  }

  const toggleRecording = () => {
    if (isRecording) {
      stopRecording()
    } else {
      startRecording()
    }
  }

  return (
    <div className="relative">
      {/* Background gradient */}
      <div className="absolute inset-0 bg-gradient-to-t from-white/95 via-white/80 to-transparent dark:from-gray-900/95 dark:via-gray-900/80 dark:to-transparent backdrop-blur-sm"></div>
      
      <div className="relative p-8">
        {/* Audio Visualization */}
        {(isRecording || isProcessing) && (
          <div className="mb-8">
            <ModernAudioVisualization
              isActive={isRecording}
              isProcessing={isProcessing}
              audioLevel={currentAudioLevel}
            />
          </div>
        )}

        {/* Main Controls Container */}
        <div className="flex flex-col items-center space-y-6">
          {/* Secondary Controls */}
          <div className="flex items-center space-x-4">
            {/* Clear Conversation */}
            <button
              onClick={clearMessages}
              disabled={isRecording || isProcessing}
              className="group relative p-3 rounded-full bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 hover:bg-gray-200 dark:hover:bg-gray-700 transition-all duration-200 hover:scale-105 disabled:opacity-50 disabled:hover:scale-100"
              title="Clear conversation"
            >
              <Trash2 className="w-5 h-5 text-gray-600 dark:text-gray-400 group-hover:text-red-500 transition-colors" />
            </button>

            {/* Settings */}
            <button
              className="group relative p-3 rounded-full bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 hover:bg-gray-200 dark:hover:bg-gray-700 transition-all duration-200 hover:scale-105"
              title="Settings"
            >
              <Settings className="w-5 h-5 text-gray-600 dark:text-gray-400 group-hover:text-blue-500 transition-colors" />
            </button>
          </div>

          {/* Main Record Button */}
          <div className="relative">
            {/* Pulse rings for recording state */}
            {isRecording && (
              <>
                <div className="absolute inset-0 rounded-full bg-red-500 animate-ping opacity-25"></div>
                <div className="absolute inset-0 rounded-full bg-red-500 animate-pulse opacity-20"></div>
              </>
            )}
            
            {/* Processing rings */}
            {isProcessing && (
              <>
                <div className="absolute inset-0 rounded-full bg-blue-500 animate-spin opacity-25"></div>
                <div className="absolute -inset-2 rounded-full bg-purple-500 animate-ping opacity-15"></div>
              </>
            )}

            <button
              onClick={toggleRecording}
              disabled={isProcessing}
              className={`
                relative z-10 p-6 rounded-full transition-all duration-300 shadow-2xl hover:scale-105 active:scale-95
                ${isRecording 
                  ? 'bg-gradient-to-br from-red-500 to-red-600 hover:from-red-600 hover:to-red-700' 
                  : isProcessing 
                    ? 'bg-gradient-to-br from-blue-500 to-purple-600 cursor-not-allowed'
                    : 'bg-gradient-to-br from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600'
                }
                ${isProcessing ? 'opacity-80' : ''}
              `}
              title={isRecording ? 'Stop recording' : isProcessing ? 'Processing...' : 'Start recording'}
            >
              <div className="relative">
                {isRecording ? (
                  <Square className="w-8 h-8 text-white" strokeWidth={2} />
                ) : isProcessing ? (
                  <div className="w-8 h-8 flex items-center justify-center">
                    <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  </div>
                ) : (
                  <Mic className="w-8 h-8 text-white" strokeWidth={2} />
                )}
              </div>
            </button>
          </div>

          {/* Status Text with Enhanced Styling */}
          <div className="text-center space-y-2">
            {isRecording && (
              <div className="flex items-center justify-center space-x-2">
                <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
                <p className="text-sm font-medium text-red-600 dark:text-red-400">
                  Listening... Click the square to stop
                </p>
              </div>
            )}
            {isProcessing && (
              <div className="flex items-center justify-center space-x-2">
                <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce"></div>
                <p className="text-sm font-medium text-blue-600 dark:text-blue-400">
                  Processing your message...
                </p>
              </div>
            )}
            {!isRecording && !isProcessing && (
              <div className="space-y-2">
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                  Click the microphone to start recording
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-500">
                  Speak clearly for best results
                </p>
              </div>
            )}
          </div>

          {/* Quick Actions */}
          {!isRecording && !isProcessing && (
            <div className="flex items-center space-x-3 text-xs text-gray-500 dark:text-gray-500">
              <div className="flex items-center space-x-1">
                <Volume2 className="w-3 h-3" />
                <span>Audio enabled</span>
              </div>
              <div className="w-1 h-1 bg-gray-400 rounded-full"></div>
              <div className="flex items-center space-x-1">
                <Mic className="w-3 h-3" />
                <span>Ready to listen</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}