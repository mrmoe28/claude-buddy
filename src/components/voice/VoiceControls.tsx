'use client'

import { useState } from 'react'
import { Mic, MicOff, Square, Trash2 } from 'lucide-react'
import { useConversationStore } from '@/store/conversationStore'
import { AudioVisualization } from './AudioVisualization'

export function VoiceControls() {
  const {
    isRecording,
    isProcessing,
    currentAudioLevel,
    setRecording,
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
        const audioBlob = new Blob(audioChunks, { type: recorder.mimeType })
        
        // For now, we'll simulate speech recognition
        // In a real implementation, this would use the Web Speech API or send to a service
        simulateSpeechRecognition(audioBlob)
        
        // Clean up
        stream.getTracks().forEach(track => track.stop())
      }

      recorder.start()
      setMediaRecorder(recorder)
      setRecording(true)
      setError(null)

    } catch (error) {
      setError('Could not access microphone. Please check your permissions.')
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
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    // For demo purposes, add a placeholder message
    addMessage({
      role: 'user',
      content: 'Hello Claude! This is a demo message from voice input.',
    })

    // Simulate Claude's response
    setTimeout(() => {
      addMessage({
        role: 'assistant',
        content: 'Hello! I received your voice message. This is a demo response. In the full implementation, I would process your actual speech and provide a real response.',
      })
    }, 1500)
  }

  const toggleRecording = () => {
    if (isRecording) {
      stopRecording()
    } else {
      startRecording()
    }
  }

  return (
    <div className="p-6">
      <div className="flex flex-col items-center space-y-4">
        {/* Audio visualization */}
        {isRecording && (
          <div className="w-full max-w-md">
            <AudioVisualization
              isActive={isRecording}
              audioLevel={currentAudioLevel}
            />
          </div>
        )}

        {/* Main controls */}
        <div className="flex items-center space-x-4">
          {/* Clear conversation button */}
          <button
            onClick={clearMessages}
            className="p-3 rounded-full bg-gray-100 dark:bg-dark-border hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
            title="Clear conversation"
            disabled={isRecording || isProcessing}
          >
            <Trash2 className="w-5 h-5 text-gray-600 dark:text-gray-400" />
          </button>

          {/* Main record button */}
          <button
            onClick={toggleRecording}
            disabled={isProcessing}
            className={`relative p-6 rounded-full transition-all duration-200 ${
              isRecording
                ? 'bg-red-500 hover:bg-red-600 recording-pulse'
                : 'bg-orange-500 hover:bg-orange-600'
            } ${isProcessing ? 'opacity-50 cursor-not-allowed' : ''}`}
            title={isRecording ? 'Stop recording' : 'Start recording'}
          >
            {isRecording ? (
              <Square className="w-8 h-8 text-white" />
            ) : isProcessing ? (
              <MicOff className="w-8 h-8 text-white animate-pulse" />
            ) : (
              <Mic className="w-8 h-8 text-white" />
            )}
          </button>

          {/* Placeholder for future controls */}
          <div className="w-11 h-11" /> {/* Spacer for symmetry */}
        </div>

        {/* Status text */}
        <div className="text-center">
          {isRecording && (
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Recording... Click the square to stop
            </p>
          )}
          {isProcessing && (
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Processing your message...
            </p>
          )}
          {!isRecording && !isProcessing && (
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Click the microphone to start recording
            </p>
          )}
        </div>
      </div>
    </div>
  )
}