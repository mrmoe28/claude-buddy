'use client'

import { useState, useRef } from 'react'
import { X, Volume2, Settings, Play, Mic, MicOff } from 'lucide-react'
import { useSettingsStore } from '@/store/settingsStore'
import { OPENAI_VOICES, type OpenAIVoice, OpenAITTSService } from '@/lib/openai-tts'

interface VoiceSettingsProps {
  isOpen: boolean
  onClose: () => void
}

const VOICE_DESCRIPTIONS = {
  alloy: 'Neutral and balanced, great for general conversation',
  echo: 'Warm and conversational, middle-aged voice',
  fable: 'British accent with warm, storytelling quality',
  onyx: 'Deep and authoritative, professional tone',
  nova: 'Young and energetic, bright and engaging',
  shimmer: 'Soft and gentle, calm and soothing'
} as const

export function VoiceSettings({ isOpen, onClose }: VoiceSettingsProps) {
  const { voice: voiceSettings, updateVoiceSettings } = useSettingsStore()
  const [selectedVoice, setSelectedVoice] = useState<OpenAIVoice>(voiceSettings.openAIVoice || 'alloy')
  const [isPreviewPlaying, setIsPreviewPlaying] = useState<OpenAIVoice | null>(null)
  const previewTTSRef = useRef<OpenAITTSService | null>(null)

  if (!isOpen) return null

  const handleVoiceChange = (voice: OpenAIVoice) => {
    console.log('🎙️ Voice changed to:', voice)
    setSelectedVoice(voice)
    updateVoiceSettings({ openAIVoice: voice })
  }

  const handleModelChange = (model: 'tts-1' | 'tts-1-hd') => {
    updateVoiceSettings({ openAIModel: model })
  }

  const handleSpeedChange = (speed: number) => {
    updateVoiceSettings({ openAISpeed: speed })
  }

  const toggleOpenAI = () => {
    updateVoiceSettings({ useOpenAI: !voiceSettings.useOpenAI })
  }

  const toggleContinuousMode = () => {
    updateVoiceSettings({ continuousMode: !voiceSettings.continuousMode })
  }

  const handleThresholdChange = (threshold: number) => {
    updateVoiceSettings({ voiceActivationThreshold: threshold })
  }

  const handleSilenceTimeoutChange = (timeout: number) => {
    updateVoiceSettings({ silenceTimeout: timeout })
  }

  const playVoicePreview = async (voice: OpenAIVoice) => {
    if (isPreviewPlaying) {
      // Stop current preview
      previewTTSRef.current?.stop()
      setIsPreviewPlaying(null)
      return
    }

    // Initialize preview TTS if needed
    if (!previewTTSRef.current) {
      previewTTSRef.current = new OpenAITTSService({
        voice: voice,
        model: voiceSettings.openAIModel || 'tts-1',
        speed: voiceSettings.openAISpeed || 1.0,
      })

      previewTTSRef.current.onStart = () => setIsPreviewPlaying(voice)
      previewTTSRef.current.onEnd = () => setIsPreviewPlaying(null)
      previewTTSRef.current.onError = () => setIsPreviewPlaying(null)
    } else {
      // Update config for the selected voice
      previewTTSRef.current.updateConfig({
        voice: voice,
        model: voiceSettings.openAIModel || 'tts-1',
        speed: voiceSettings.openAISpeed || 1.0,
      })
    }

    // Play preview text
    const previewText = `Hi! This is the ${voice} voice. I'm Claude, and I'm here to help you with natural conversation.`
    await previewTTSRef.current.speak(previewText)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl max-w-md w-full mx-4 max-h-[80vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center space-x-3">
            <Volume2 className="w-6 h-6 text-orange-500" />
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
              Voice Settings
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full transition-colors"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Listening Mode */}
          <div className="space-y-4">
            <h3 className="font-medium text-gray-900 dark:text-white">Listening Mode</h3>
            
            {/* Continuous Mode Toggle */}
            <div className="space-y-3">
              <label className="flex items-center space-x-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={voiceSettings.continuousMode || false}
                  onChange={toggleContinuousMode}
                  className="w-4 h-4 text-orange-500 bg-gray-100 border-gray-300 rounded focus:ring-orange-500 focus:ring-2 dark:bg-gray-700 dark:border-gray-600"
                />
                <div className="flex items-center space-x-2">
                  {voiceSettings.continuousMode ? (
                    <Mic className="w-4 h-4 text-green-500" />
                  ) : (
                    <MicOff className="w-4 h-4 text-gray-500" />
                  )}
                  <div>
                    <div className="font-medium text-gray-900 dark:text-white">
                      Continuous Listening
                    </div>
                    <div className="text-sm text-gray-500 dark:text-gray-400">
                      {voiceSettings.continuousMode 
                        ? 'Always listening - no need to click mic button'
                        : 'Push-to-talk mode - click mic to start recording'
                      }
                    </div>
                  </div>
                </div>
              </label>
            </div>

            {/* Continuous Mode Settings */}
            {voiceSettings.continuousMode && (
              <div className="space-y-4 pl-7 border-l-2 border-orange-200 dark:border-orange-800 ml-2">
                {/* Voice Activation Threshold */}
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    Voice Activation Sensitivity
                  </label>
                  <input
                    type="range"
                    min="0.1"
                    max="0.8"
                    step="0.1"
                    value={voiceSettings.voiceActivationThreshold || 0.3}
                    onChange={(e) => handleThresholdChange(parseFloat(e.target.value))}
                    className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer dark:bg-gray-700"
                  />
                  <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400">
                    <span>Less sensitive</span>
                    <span className="font-medium">
                      {((voiceSettings.voiceActivationThreshold || 0.3) * 100).toFixed(0)}%
                    </span>
                    <span>More sensitive</span>
                  </div>
                </div>

                {/* Silence Timeout */}
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    Silence Timeout
                  </label>
                  <input
                    type="range"
                    min="1000"
                    max="5000"
                    step="500"
                    value={voiceSettings.silenceTimeout || 2000}
                    onChange={(e) => handleSilenceTimeoutChange(parseInt(e.target.value))}
                    className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer dark:bg-gray-700"
                  />
                  <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400">
                    <span>1s</span>
                    <span className="font-medium">
                      {((voiceSettings.silenceTimeout || 2000) / 1000).toFixed(1)}s
                    </span>
                    <span>5s</span>
                  </div>
                  <div className="text-xs text-gray-500 dark:text-gray-400">
                    How long to wait after you stop speaking before ending the recording
                  </div>
                </div>

                <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-3 text-sm">
                  <div className="text-blue-800 dark:text-blue-200 font-medium mb-1">
                    💡 How it works:
                  </div>
                  <div className="text-blue-700 dark:text-blue-300">
                    The microphone automatically detects when you speak and ignores Claude's voice output to prevent feedback loops.
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* TTS Provider Toggle */}
          <div className="space-y-3">
            <label className="flex items-center space-x-3 cursor-pointer">
              <input
                type="checkbox"
                checked={voiceSettings.useOpenAI}
                onChange={toggleOpenAI}
                className="w-4 h-4 text-orange-500 bg-gray-100 border-gray-300 rounded focus:ring-orange-500 focus:ring-2 dark:bg-gray-700 dark:border-gray-600"
              />
              <div>
                <div className="font-medium text-gray-900 dark:text-white">
                  Use OpenAI TTS (Recommended)
                </div>
                <div className="text-sm text-gray-500 dark:text-gray-400">
                  Higher quality, more natural voices
                </div>
              </div>
            </label>
          </div>

          {voiceSettings.useOpenAI && (
            <>
              {/* Voice Selection */}
              <div className="space-y-3">
                <h3 className="font-medium text-gray-900 dark:text-white">Voice Selection</h3>
                <div className="grid gap-3">
                  {Object.entries(VOICE_DESCRIPTIONS).map(([voice, description]) => (
                    <div
                      key={voice}
                      className={`
                        flex items-start space-x-3 p-3 rounded-lg transition-colors border-2
                        ${selectedVoice === voice
                          ? 'bg-orange-50 dark:bg-orange-900/20 border-orange-200 dark:border-orange-800'
                          : 'bg-gray-50 dark:bg-gray-800 border-transparent hover:bg-gray-100 dark:hover:bg-gray-700'
                        }
                      `}
                    >
                      <input
                        type="radio"
                        name="voice"
                        value={voice}
                        checked={selectedVoice === voice}
                        onChange={() => handleVoiceChange(voice as OpenAIVoice)}
                        className="mt-1 w-4 h-4 text-orange-500 bg-gray-100 border-gray-300 focus:ring-orange-500 focus:ring-2 dark:bg-gray-700 dark:border-gray-600"
                      />
                      <label 
                        className="flex-1 cursor-pointer"
                        onClick={() => handleVoiceChange(voice as OpenAIVoice)}
                      >
                        <div className="font-medium text-gray-900 dark:text-white capitalize">
                          {voice}
                        </div>
                        <div className="text-sm text-gray-500 dark:text-gray-400">
                          {description}
                        </div>
                      </label>
                      <button
                        onClick={() => playVoicePreview(voice as OpenAIVoice)}
                        className={`
                          p-2 rounded-full transition-colors
                          ${isPreviewPlaying === voice
                            ? 'bg-red-100 dark:bg-red-900/20 text-red-600 dark:text-red-400'
                            : 'bg-orange-100 dark:bg-orange-900/20 text-orange-600 dark:text-orange-400 hover:bg-orange-200 dark:hover:bg-orange-800/30'
                          }
                        `}
                        title={isPreviewPlaying === voice ? 'Stop preview' : 'Preview voice'}
                      >
                        {isPreviewPlaying === voice ? (
                          <div className="w-4 h-4 bg-current rounded-sm"></div>
                        ) : (
                          <Play className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Model Quality */}
              <div className="space-y-3">
                <h3 className="font-medium text-gray-900 dark:text-white">Quality</h3>
                <div className="grid grid-cols-2 gap-3">
                  <label
                    className={`
                      flex items-center justify-center p-3 rounded-lg cursor-pointer transition-colors border-2
                      ${voiceSettings.openAIModel === 'tts-1'
                        ? 'bg-orange-50 dark:bg-orange-900/20 border-orange-200 dark:border-orange-800'
                        : 'bg-gray-50 dark:bg-gray-800 border-transparent hover:bg-gray-100 dark:hover:bg-gray-700'
                      }
                    `}
                  >
                    <input
                      type="radio"
                      name="model"
                      value="tts-1"
                      checked={voiceSettings.openAIModel === 'tts-1'}
                      onChange={() => handleModelChange('tts-1')}
                      className="sr-only"
                    />
                    <div className="text-center">
                      <div className="font-medium text-gray-900 dark:text-white">Standard</div>
                      <div className="text-sm text-gray-500 dark:text-gray-400">Faster, lower cost</div>
                    </div>
                  </label>
                  <label
                    className={`
                      flex items-center justify-center p-3 rounded-lg cursor-pointer transition-colors border-2
                      ${voiceSettings.openAIModel === 'tts-1-hd'
                        ? 'bg-orange-50 dark:bg-orange-900/20 border-orange-200 dark:border-orange-800'
                        : 'bg-gray-50 dark:bg-gray-800 border-transparent hover:bg-gray-100 dark:hover:bg-gray-700'
                      }
                    `}
                  >
                    <input
                      type="radio"
                      name="model"
                      value="tts-1-hd"
                      checked={voiceSettings.openAIModel === 'tts-1-hd'}
                      onChange={() => handleModelChange('tts-1-hd')}
                      className="sr-only"
                    />
                    <div className="text-center">
                      <div className="font-medium text-gray-900 dark:text-white">HD</div>
                      <div className="text-sm text-gray-500 dark:text-gray-400">Higher quality</div>
                    </div>
                  </label>
                </div>
              </div>

              {/* Speech Speed */}
              <div className="space-y-3">
                <h3 className="font-medium text-gray-900 dark:text-white">Speech Speed</h3>
                <div className="space-y-2">
                  <input
                    type="range"
                    min="0.25"
                    max="4.0"
                    step="0.25"
                    value={voiceSettings.openAISpeed || 1.0}
                    onChange={(e) => handleSpeedChange(parseFloat(e.target.value))}
                    className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer dark:bg-gray-700 slider"
                  />
                  <div className="flex justify-between text-sm text-gray-500 dark:text-gray-400">
                    <span>0.25x</span>
                    <span className="font-medium text-gray-700 dark:text-gray-300">
                      {voiceSettings.openAISpeed?.toFixed(2) || '1.00'}x
                    </span>
                    <span>4.00x</span>
                  </div>
                </div>
              </div>
            </>
          )}

          {!voiceSettings.useOpenAI && (
            <div className="text-center py-8 text-gray-500 dark:text-gray-400">
              <Settings className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>Using browser default text-to-speech</p>
              <p className="text-sm mt-1">Enable OpenAI TTS for more voice options</p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between p-6 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50 rounded-b-2xl">
          <div className="text-sm text-gray-500 dark:text-gray-400">
            {voiceSettings.useOpenAI ? 'OpenAI API key required' : 'No API key needed'}
          </div>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors font-medium"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  )
}