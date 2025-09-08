'use client'

import { useState, useEffect, useRef } from 'react'
import { Mic, Square, Trash2, Volume2, Settings, Pause, AlertTriangle, MicOff, Waves } from 'lucide-react'
import { useConversationStore } from '@/store/conversationStore'
import { useSettingsStore } from '@/store/settingsStore'
import { ModernAudioVisualization } from './ModernAudioVisualization'
import { VoiceSettings } from './VoiceSettings'
import { SpeechRecognitionService } from '@/lib/speech-recognition'
import { TextToSpeechService } from '@/lib/text-to-speech'
import { OpenAITTSService } from '@/lib/openai-tts'
import { VoiceActivityDetection } from '@/lib/voice-activity-detection'
import { getGlobalAudioOutputMonitor } from '@/lib/audio-output-monitor'
import { chatApi, ApiError } from '@/lib/api'

export function RealVoiceControls() {
  const {
    isRecording,
    isProcessing,
    isPlaying,
    currentAudioLevel,
    setRecording,
    setProcessing,
    setPlaying,
    setAudioLevel,
    setError,
    addMessage,
    clearMessages,
    messages,
  } = useConversationStore()

  const { voice: voiceSettings } = useSettingsStore()

  // Services
  const speechRecognitionRef = useRef<SpeechRecognitionService | null>(null)
  const textToSpeechRef = useRef<TextToSpeechService | null>(null)
  const openAITTSRef = useRef<OpenAITTSService | null>(null)
  const vadRef = useRef<VoiceActivityDetection | null>(null)
  const audioOutputMonitorRef = useRef(getGlobalAudioOutputMonitor())

  // Local state
  const [currentTranscript, setCurrentTranscript] = useState('')
  const [isSupported, setIsSupported] = useState(true)
  const [hasPermission, setHasPermission] = useState(false)
  const [showVoiceSettings, setShowVoiceSettings] = useState(false)
  const [isContinuousListening, setIsContinuousListening] = useState(false)
  const [isVADActive, setIsVADActive] = useState(false)
  const streamRef = useRef<MediaStream | null>(null)

  // Initialize services
  useEffect(() => {
    // Clean up existing speech recognition service if it exists
    if (speechRecognitionRef.current) {
      speechRecognitionRef.current.stop()
      speechRecognitionRef.current = null
    }

    // Initialize Speech Recognition
    speechRecognitionRef.current = new SpeechRecognitionService({
      language: voiceSettings.language,
      continuous: voiceSettings.continuousMode || false,
      interimResults: true,
      maxAlternatives: 1,
    })

    // Initialize Text-to-Speech Services
    textToSpeechRef.current = new TextToSpeechService({
      language: voiceSettings.language,
      rate: voiceSettings.rate,
      pitch: voiceSettings.pitch,
      volume: 1.0,
    })

    // Initialize or update OpenAI TTS Service
    if (!openAITTSRef.current) {
      openAITTSRef.current = new OpenAITTSService({
        voice: voiceSettings.openAIVoice || 'alloy',
        model: voiceSettings.openAIModel || 'tts-1',
        speed: voiceSettings.openAISpeed || 1.0,
      })
    } else {
      // Update existing service with new settings
      console.log('🔄 Updating OpenAI TTS config:', {
        voice: voiceSettings.openAIVoice || 'alloy',
        model: voiceSettings.openAIModel || 'tts-1',
        speed: voiceSettings.openAISpeed || 1.0,
      })
      openAITTSRef.current.updateConfig({
        voice: voiceSettings.openAIVoice || 'alloy',
        model: voiceSettings.openAIModel || 'tts-1',
        speed: voiceSettings.openAISpeed || 1.0,
      })
    }

    const speechService = speechRecognitionRef.current
    const ttsService = textToSpeechRef.current
    const openAITTS = openAITTSRef.current
    const audioOutputMonitor = audioOutputMonitorRef.current

    // Initialize VAD for continuous listening
    if (voiceSettings.continuousMode) {
      vadRef.current = new VoiceActivityDetection({
        threshold: voiceSettings.voiceActivationThreshold || 0.3,
        silenceTimeout: voiceSettings.silenceTimeout || 2000,
      })
    }

    // Start audio output monitoring
    audioOutputMonitor.start()

    // Set up speech recognition handlers
    speechService.onResult = (result) => {
      setCurrentTranscript(result.transcript)
      setAudioLevel(result.confidence)

      if (result.isFinal && result.transcript.trim()) {
        handleSpeechResult(result.transcript.trim())
      }
    }

    speechService.onError = (error) => {
      console.error('Speech recognition error:', error)
      setError(error)
      setRecording(false)
      setCurrentTranscript('')
    }

    speechService.onStart = () => {
      setRecording(true)
      setError(null)
      setCurrentTranscript('')
    }

    speechService.onEnd = () => {
      setRecording(false)
    }

    // Set up TTS handlers with interrupt-based microphone control
    ttsService.onStart = () => {
      setPlaying(true)
      audioOutputMonitor.signalPlaybackStart()
      
      // Disable microphone/VAD during TTS to prevent echo
      if (vadRef.current && isContinuousListening) {
        console.log('🔇 TTS Started: Disabling VAD to prevent echo')
        vadRef.current.stop()
        setIsVADActive(false)
      }
    }

    ttsService.onEnd = () => {
      setPlaying(false)
      audioOutputMonitor.signalPlaybackEnd()
      
      // Re-enable microphone/VAD after TTS finishes
      if (vadRef.current && isContinuousListening) {
        console.log('🎤 TTS Ended: Re-enabling VAD')
        setTimeout(() => {
          if (vadRef.current && isContinuousListening && vadRef.current.isInitialized) {
            vadRef.current.start()
            setIsVADActive(true)
          }
        }, 500) // Small delay to ensure audio has fully stopped
      }
    }

    ttsService.onError = (error) => {
      console.error('TTS error:', error)
      setPlaying(false)
      setError(error)
      audioOutputMonitor.signalPlaybackEnd()
      
      // Re-enable microphone/VAD on error
      if (vadRef.current && isContinuousListening && vadRef.current.isInitialized) {
        vadRef.current.start()
        setIsVADActive(true)
      }
    }

    // Set up OpenAI TTS handlers with interrupt-based microphone control
    openAITTS.onStart = () => {
      setPlaying(true)
      audioOutputMonitor.signalPlaybackStart()
      
      // Disable microphone/VAD during TTS to prevent echo
      if (vadRef.current && isContinuousListening) {
        console.log('🔇 OpenAI TTS Started: Disabling VAD to prevent echo')
        vadRef.current.stop()
        setIsVADActive(false)
      }
    }

    openAITTS.onEnd = () => {
      setPlaying(false)
      audioOutputMonitor.signalPlaybackEnd()
      
      // Re-enable microphone/VAD after TTS finishes
      if (vadRef.current && isContinuousListening) {
        console.log('🎤 OpenAI TTS Ended: Re-enabling VAD')
        setTimeout(() => {
          if (vadRef.current && isContinuousListening && vadRef.current.isInitialized) {
            vadRef.current.start()
            setIsVADActive(true)
          }
        }, 500) // Small delay to ensure audio has fully stopped
      }
    }

    openAITTS.onError = (error) => {
      console.error('OpenAI TTS error:', error)
      setPlaying(false)
      setError(error)
      audioOutputMonitor.signalPlaybackEnd()
      
      // Re-enable microphone/VAD on error
      if (vadRef.current && isContinuousListening && vadRef.current.isInitialized) {
        vadRef.current.start()
        setIsVADActive(true)
      }
    }

    // Set up audio output monitor handlers
    audioOutputMonitor.onPlaybackStart = () => {
      console.log('🔊 Audio playback started - suspending VAD')
      if (vadRef.current && isContinuousListening) {
        vadRef.current.stop()
        setIsVADActive(false)
      }
    }

    audioOutputMonitor.onPlaybackEnd = () => {
      console.log('🔊 Audio playback ended - resuming VAD')
      if (vadRef.current && isContinuousListening && !isProcessing) {
        setTimeout(() => {
          if (vadRef.current && isContinuousListening && vadRef.current.isInitialized) {
            vadRef.current.start()
            setIsVADActive(true)
          }
        }, 500) // Small delay to ensure audio has fully stopped
      }
    }

    // Set up VAD handlers
    if (vadRef.current) {
      const vad = vadRef.current
      
      vad.onVoiceStart = () => {
        console.log('🎤 VAD: Voice detected - starting speech recognition')
        if (!isRecording && !isProcessing && !audioOutputMonitor.isPlaying && !speechService.listening) {
          speechService.start().catch((error) => {
            console.error('Failed to start speech recognition from VAD:', error)
            // Don't set error state for "already listening" to avoid annoying users
            if (!error.message?.includes('Already listening')) {
              setError('Failed to start voice recognition')
            }
          })
        }
      }

      vad.onVoiceEnd = () => {
        console.log('🎤 VAD: Voice ended - stopping speech recognition')
        if (isRecording) {
          speechService.stop()
        }
      }

      vad.onAudioLevel = (level) => {
        setAudioLevel(level)
      }
    }

    // Check support
    setIsSupported(speechService.isSupported && (ttsService.isSupported || openAITTS.isAvailable))

    return () => {
      speechService.stop()
      ttsService.stop()
      openAITTS.stop()
      vadRef.current?.cleanup()
      vadRef.current = null
      audioOutputMonitor.stop()
      setIsContinuousListening(false)
      setIsVADActive(false)
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop())
        streamRef.current = null
      }
    }
  }, [voiceSettings])

  // Handle speech recognition result with streaming for faster responses
  const handleSpeechResult = async (transcript: string) => {
    try {
      setProcessing(true)
      setCurrentTranscript('')

      // Add user message
      addMessage({
        role: 'user',
        content: transcript,
      })

      // Get all messages including the new one for context
      const allMessages = [...messages, {
        id: 'temp',
        role: 'user' as const,
        content: transcript,
        timestamp: new Date(),
      }]

      let fullResponse = ''
      let hasStartedTTS = false
      
      // Use streaming API for faster perceived performance
      console.log('🚀 Starting streaming API call...')
      
      // Start streaming TTS if using OpenAI
      if (voiceSettings.useOpenAI && openAITTSRef.current?.isAvailable) {
        openAITTSRef.current.startStreaming()
        console.log('🎵 Started OpenAI streaming TTS')
      }
      
      try {
        await chatApi.sendStreamingMessage(allMessages, async (chunk) => {
          // Add safety check for chunk
          if (!chunk || typeof chunk !== 'object') {
            console.warn('Invalid chunk received:', chunk)
            return
          }
          console.log('📨 Received streaming chunk:', chunk.type, chunk.content?.slice(0, 50))
          if (chunk.type === 'content' && chunk.content) {
            fullResponse += chunk.content
            
            // Add streaming text to TTS as it comes in
            if (voiceSettings.useOpenAI && openAITTSRef.current?.isAvailable) {
              openAITTSRef.current.addStreamingText(chunk.content)
              
              if (!hasStartedTTS) {
                hasStartedTTS = true
                setProcessing(false) // Start TTS as soon as we have content
                console.log('🔊 Started streaming TTS with first content chunk')
              }
            } else if (!hasStartedTTS && fullResponse.trim().split(' ').length >= 8) {
              // For browser TTS, wait for a few more words before starting
              hasStartedTTS = true
              setProcessing(false)
              
              if (textToSpeechRef.current) {
                // Extract complete sentences from current buffer for immediate speaking
                const sentences = fullResponse.match(/[^.!?]*[.!?]+/g) || []
                if (sentences.length > 0) {
                  const immediateText = sentences.slice(0, Math.min(2, sentences.length)).join(' ')
                  console.log('🔊 Started browser TTS with:', immediateText.slice(0, 50) + '...')
                  
                  setTimeout(() => {
                    if (textToSpeechRef.current) {
                      textToSpeechRef.current.speak(immediateText)
                    }
                  }, 100)
                }
              }
            }
          } else if (chunk.type === 'done' && chunk.message) {
            // Add final assistant response to conversation history
            addMessage({
              role: 'assistant',
              content: chunk.message.content,
            })
            setProcessing(false)
            
            // Finish streaming TTS
            if (voiceSettings.useOpenAI && openAITTSRef.current?.isAvailable) {
              openAITTSRef.current.finishStreaming()
              console.log('🎵 Finished OpenAI streaming TTS')
            } else if (textToSpeechRef.current && hasStartedTTS) {
              // For browser TTS, speak any remaining content
              const finalResponse = chunk.message.content
              const alreadySpoken = fullResponse.match(/[^.!?]*[.!?]+/g) || []
              const spokenText = alreadySpoken.slice(0, Math.min(2, alreadySpoken.length)).join(' ')
              const remainingText = finalResponse.substring(spokenText.length).trim()
              
              if (remainingText) {
                console.log('🔊 Speaking remaining text:', remainingText.slice(0, 50) + '...')
                setTimeout(() => {
                  if (textToSpeechRef.current) {
                    textToSpeechRef.current.speakLongText(remainingText)
                  }
                }, 100)
              }
            } else if (!hasStartedTTS) {
              // Fallback: speak the complete response if TTS never started
              const finalResponse = chunk.message.content
              if (finalResponse && finalResponse.trim()) {
                console.log('🔊 Fallback: Starting TTS for complete response')
                
                if (voiceSettings.useOpenAI && openAITTSRef.current?.isAvailable) {
                  setTimeout(() => {
                    if (openAITTSRef.current) {
                      openAITTSRef.current.speakLongText(finalResponse)
                    }
                  }, 100)
                } else if (textToSpeechRef.current) {
                  setTimeout(() => {
                    if (textToSpeechRef.current) {
                      textToSpeechRef.current.speakLongText(finalResponse)
                    }
                  }, 100)
                }
              }
            }
          } else if (chunk.type === 'error') {
            throw new Error(chunk.error || 'Streaming error')
          }
        })
      } catch (streamError) {
        console.warn('Streaming failed, falling back to regular API:', streamError)
        
        // Fallback to regular API
        const response = await chatApi.sendMessage(allMessages)
        
        // Add assistant response
        addMessage({
          role: 'assistant',
          content: response.message.content,
        })
        
        // Speak the response
        if (voiceSettings.useOpenAI && openAITTSRef.current?.isAvailable) {
          await openAITTSRef.current.speakLongText(response.message.content)
        } else if (textToSpeechRef.current) {
          await textToSpeechRef.current.speakLongText(response.message.content)
        }
      }

    } catch (error) {
      console.error('Error processing speech:', error)
      
      let errorMessage = 'Sorry, I encountered an error processing your request.'
      
      if (error instanceof ApiError) {
        if (error.isRateLimit) {
          errorMessage = 'Rate limit exceeded. Please wait a moment before trying again.'
        } else if (error.status === 0) {
          errorMessage = 'Network error. Please check your connection.'
        } else {
          errorMessage = error.message
        }
      }
      
      setError(errorMessage)
    } finally {
      setProcessing(false)
    }
  }

  // Initialize continuous listening mode
  const initializeContinuousListening = async () => {
    if (!vadRef.current) return
    
    try {
      // Get microphone stream
      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        }
      })
      
      streamRef.current = stream
      
      // Initialize VAD with the stream
      const initialized = await vadRef.current.initialize(stream)
      if (initialized) {
        vadRef.current.start()
        setIsContinuousListening(true)
        setIsVADActive(true)
        setHasPermission(true)
        console.log('🎤 Continuous listening mode activated')
      } else {
        setError('Failed to initialize voice activity detection')
      }
    } catch (error) {
      console.error('Failed to initialize continuous listening:', error)
      if (error instanceof Error && error.message.includes('not-allowed')) {
        setError('Microphone access denied. Please allow microphone permissions for continuous listening.')
      } else {
        setError('Failed to initialize continuous listening mode.')
      }
    }
  }

  // Start voice recognition (push-to-talk mode)
  const startRecording = async () => {
    if (!speechRecognitionRef.current) {
      setError('Speech recognition not available')
      return
    }

    // If continuous mode is enabled, initialize it instead
    if (voiceSettings.continuousMode) {
      if (!isContinuousListening) {
        await initializeContinuousListening()
      }
      return
    }

    try {
      await speechRecognitionRef.current.start()
      setHasPermission(true)
    } catch (error) {
      console.error('Failed to start recording:', error)
      if (error instanceof Error && error.message.includes('not-allowed')) {
        setError('Microphone access denied. Please allow microphone permissions and try again.')
      } else {
        setError('Failed to start voice recording. Please try again.')
      }
    }
  }

  // Stop voice recognition
  const stopRecording = () => {
    if (voiceSettings.continuousMode) {
      // Stop continuous listening mode
      vadRef.current?.stop()
      vadRef.current?.cleanup()
      setIsContinuousListening(false)
      setIsVADActive(false)
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop())
        streamRef.current = null
      }
      console.log('🎤 Continuous listening mode deactivated')
    } else {
      // Stop push-to-talk recording
      if (speechRecognitionRef.current) {
        speechRecognitionRef.current.stop()
      }
    }
  }

  // Toggle recording
  const toggleRecording = async () => {
    if (voiceSettings.continuousMode) {
      // In continuous mode: if already listening continuously, start manual recording
      // If manually recording, stop it. If not listening at all, start continuous.
      if (isRecording) {
        // Currently manually recording - stop it
        stopRecording()
      } else if (isContinuousListening) {
        // Continuous listening active - start manual recording for immediate input
        try {
          if (speechRecognitionRef.current && !isRecording) {
            await speechRecognitionRef.current.start()
            setHasPermission(true)
          }
        } catch (error) {
          console.error('Failed to start manual recording:', error)
          setError('Failed to start manual recording')
        }
      } else {
        // Not listening at all - start continuous listening
        await startRecording()
      }
    } else {
      // Normal push-to-talk mode
      if (isRecording) {
        stopRecording()
      } else {
        await startRecording()
      }
    }
  }

  // Stop current speech
  const stopSpeech = () => {
    if (textToSpeechRef.current) {
      textToSpeechRef.current.stop()
    }
    if (openAITTSRef.current) {
      openAITTSRef.current.stop()
    }
  }

  // Cancel current processing
  const cancelProcessing = () => {
    console.log('🛑 Cancelling current processing')
    
    // Cancel API request
    chatApi.cancelCurrentRequest()
    
    // Stop any speech
    stopSpeech()
    
    // Reset states
    setProcessing(false)
    setRecording(false)
    setCurrentTranscript('')
    setError(null)
    
    // Re-enable VAD if in continuous mode
    if (voiceSettings.continuousMode && vadRef.current && isContinuousListening) {
      setTimeout(() => {
        if (vadRef.current && isContinuousListening && vadRef.current.isInitialized) {
          vadRef.current.start()
          setIsVADActive(true)
        }
      }, 100)
    }
  }

  // Interrupt handler - user starts speaking while Claude is talking
  const handleInterrupt = () => {
    console.log('🛑 User interrupt detected - stopping Claude speech')
    stopSpeech()
    
    // Immediately re-enable VAD for continuous listening
    if (voiceSettings.continuousMode && vadRef.current) {
      setTimeout(() => {
        if (vadRef.current && isContinuousListening && vadRef.current.isInitialized) {
          vadRef.current.start()
          setIsVADActive(true)
          console.log('🎤 VAD re-enabled after interrupt')
        }
      }, 100) // Very short delay
    }
  }

  // Toggle continuous listening mode
  const toggleContinuousMode = async () => {
    const newMode = !voiceSettings.continuousMode
    useSettingsStore.getState().updateVoiceSettings({ continuousMode: newMode })
    
    if (newMode) {
      // Turning on continuous mode - start it if not already active
      if (!isContinuousListening) {
        await initializeContinuousListening()
      }
    } else {
      // Turning off continuous mode - stop it if active
      if (isContinuousListening) {
        stopRecording()
      }
    }
  }

  if (!isSupported) {
    return (
      <div className="relative">
        <div className="relative p-8">
          <div className="flex flex-col items-center space-y-6">
            <div className="flex items-center space-x-3 bg-red-50 dark:bg-red-900/20 rounded-xl px-6 py-4 border border-red-200 dark:border-red-800">
              <AlertTriangle className="w-6 h-6 text-red-500" />
              <div>
                <p className="font-medium text-red-800 dark:text-red-200">
                  Voice features not supported
                </p>
                <p className="text-sm text-red-600 dark:text-red-300">
                  Your browser doesn't support speech recognition or synthesis.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="relative">
      {/* Background gradient */}
      <div className="absolute inset-0 bg-gradient-to-t from-white/95 via-white/80 to-transparent dark:from-gray-900/95 dark:via-gray-900/80 dark:to-transparent backdrop-blur-sm"></div>
      
      <div className="relative p-8">
        {/* Current transcript display */}
        {currentTranscript && (
          <div className="mb-6 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-xl p-4">
            <p className="text-sm text-blue-800 dark:text-blue-200">
              <span className="font-medium">Listening:</span> {currentTranscript}
            </p>
          </div>
        )}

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
            {/* Continuous Listening Toggle */}
            <button
              onClick={toggleContinuousMode}
              disabled={isProcessing}
              className={`
                group relative p-3 rounded-full border transition-all duration-200 hover:scale-105 disabled:opacity-50 disabled:hover:scale-100
                ${voiceSettings.continuousMode
                  ? 'bg-green-100 dark:bg-green-900/20 border-green-200 dark:border-green-800 hover:bg-green-200 dark:hover:bg-green-800/30'
                  : 'bg-gray-100 dark:bg-gray-800 border-gray-200 dark:border-gray-700 hover:bg-gray-200 dark:hover:bg-gray-700'
                }
              `}
              title={voiceSettings.continuousMode ? 'Disable continuous listening' : 'Enable continuous listening'}
            >
              {voiceSettings.continuousMode ? (
                <Waves className="w-5 h-5 text-green-600 dark:text-green-400" />
              ) : (
                <MicOff className="w-5 h-5 text-gray-600 dark:text-gray-400" />
              )}
            </button>

            {/* Clear Conversation */}
            <button
              onClick={clearMessages}
              disabled={isRecording || isProcessing || isPlaying}
              className="group relative p-3 rounded-full bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 hover:bg-gray-200 dark:hover:bg-gray-700 transition-all duration-200 hover:scale-105 disabled:opacity-50 disabled:hover:scale-100"
              title="Clear conversation"
            >
              <Trash2 className="w-5 h-5 text-gray-600 dark:text-gray-400 group-hover:text-red-500 transition-colors" />
            </button>

            {/* Interrupt/Stop Speech/Cancel Processing */}
            {(isPlaying || isProcessing) && (
              <button
                onClick={isProcessing ? cancelProcessing : handleInterrupt}
                className="group relative p-3 rounded-full bg-red-100 dark:bg-red-900/20 border border-red-200 dark:border-red-800 hover:bg-red-200 dark:hover:bg-red-800/30 transition-all duration-200 hover:scale-105"
                title={isProcessing ? "Cancel processing" : "Interrupt Claude (stop speech and resume listening)"}
              >
                <Square className="w-5 h-5 text-red-600 dark:text-red-400" />
              </button>
            )}

            {/* Settings */}
            <button
              onClick={() => setShowVoiceSettings(true)}
              className="group relative p-3 rounded-full bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 hover:bg-gray-200 dark:hover:bg-gray-700 transition-all duration-200 hover:scale-105"
              title="Voice Settings"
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

            {/* Playing indicator */}
            {isPlaying && (
              <>
                <div className="absolute inset-0 rounded-full bg-green-500 animate-pulse opacity-25"></div>
                <div className="absolute -inset-2 rounded-full bg-green-500 animate-ping opacity-15"></div>
              </>
            )}

            <button
              onClick={toggleRecording}
              disabled={isProcessing}
              className={`
                relative z-10 p-6 rounded-full transition-all duration-300 shadow-2xl hover:scale-105 active:scale-95
                ${voiceSettings.continuousMode
                  ? isContinuousListening
                    ? 'bg-gradient-to-br from-green-500 to-green-600 hover:from-green-600 hover:to-green-700'
                    : 'bg-gradient-to-br from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700'
                  : isRecording 
                    ? 'bg-gradient-to-br from-red-500 to-red-600 hover:from-red-600 hover:to-red-700' 
                    : isProcessing 
                      ? 'bg-gradient-to-br from-blue-500 to-purple-600 cursor-not-allowed'
                      : isPlaying
                        ? 'bg-gradient-to-br from-green-500 to-green-600 hover:from-green-600 hover:to-green-700'
                        : 'bg-gradient-to-br from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600'
                }
                ${isProcessing ? 'opacity-80' : ''}
              `}
              title={
                voiceSettings.continuousMode
                  ? isRecording
                    ? 'Stop manual recording'
                    : isContinuousListening
                      ? 'Click to record immediately (bypasses voice detection)'
                      : 'Start continuous listening'
                  : isRecording 
                    ? 'Stop recording' 
                    : isProcessing 
                      ? 'Processing...' 
                      : isPlaying
                        ? 'Speaking...'
                        : 'Start recording'
              }
            >
              <div className="relative">
                {voiceSettings.continuousMode ? (
                  isContinuousListening ? (
                    isRecording ? (
                      <Volume2 className="w-8 h-8 text-white animate-pulse" strokeWidth={2} />
                    ) : (
                      <Mic className="w-8 h-8 text-white animate-pulse" strokeWidth={2} />
                    )
                  ) : (
                    <Mic className="w-8 h-8 text-white" strokeWidth={2} />
                  )
                ) : isRecording ? (
                  <Square className="w-8 h-8 text-white" strokeWidth={2} />
                ) : isProcessing ? (
                  <div className="w-8 h-8 flex items-center justify-center">
                    <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  </div>
                ) : isPlaying ? (
                  <Volume2 className="w-8 h-8 text-white animate-pulse" strokeWidth={2} />
                ) : (
                  <Mic className="w-8 h-8 text-white" strokeWidth={2} />
                )}
              </div>
            </button>
          </div>

          {/* Status Text */}
          <div className="text-center space-y-2">
            {voiceSettings.continuousMode && isContinuousListening && !isRecording && !isProcessing && !isPlaying && (
              <div className="flex items-center justify-center space-x-2">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                <p className="text-sm font-medium text-green-600 dark:text-green-400">
                  Continuous listening active - just start talking
                </p>
              </div>
            )}
            {isRecording && (
              <div className="flex items-center justify-center space-x-2">
                <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
                <p className="text-sm font-medium text-red-600 dark:text-red-400">
                  {voiceSettings.continuousMode 
                    ? 'Listening... Speak clearly'
                    : 'Listening... Speak clearly and click to stop'
                  }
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
            {isPlaying && (
              <div className="flex items-center justify-center space-x-2">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                <p className="text-sm font-medium text-green-600 dark:text-green-400">
                  Claude is speaking...
                  {voiceSettings.continuousMode && (
                    <span className="text-xs text-gray-500 dark:text-gray-400 ml-2">
                      (mic paused to prevent echo)
                    </span>
                  )}
                </p>
              </div>
            )}
            {!isRecording && !isProcessing && !isPlaying && !(voiceSettings.continuousMode && isContinuousListening) && (
              <div className="space-y-2">
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                  {voiceSettings.continuousMode
                    ? 'Click to start continuous listening mode'
                    : hasPermission 
                      ? 'Click the microphone to start recording'
                      : 'Click to enable microphone and start recording'
                  }
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-500">
                  {voiceSettings.continuousMode
                    ? 'Voice detection will automatically start/stop recording'
                    : 'Speak naturally for best results'
                  }
                </p>
              </div>
            )}
          </div>

          {/* Quick Status Indicators */}
          {!isRecording && !isProcessing && !isPlaying && (
            <div className="flex items-center space-x-3 text-xs text-gray-500 dark:text-gray-500">
              <div className="flex items-center space-x-1">
                <Volume2 className="w-3 h-3" />
                <span>Audio ready</span>
              </div>
              <div className="w-1 h-1 bg-gray-400 rounded-full"></div>
              <div className="flex items-center space-x-1">
                <Mic className="w-3 h-3" />
                <span>Voice ready</span>
              </div>
              {voiceSettings.continuousMode && (
                <>
                  <div className="w-1 h-1 bg-gray-400 rounded-full"></div>
                  <div className="flex items-center space-x-1">
                    <Waves className="w-3 h-3 text-green-500" />
                    <span className="text-green-600 dark:text-green-400">Continuous mode</span>
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Voice Settings Modal */}
      <VoiceSettings 
        isOpen={showVoiceSettings}
        onClose={() => setShowVoiceSettings(false)}
      />
    </div>
  )
}