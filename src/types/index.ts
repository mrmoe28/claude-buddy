export interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: Date
  audioUrl?: string
  searchResults?: {
    query: string
    results: Array<{
      title: string
      url: string
      description: string
      snippet: string
    }>
  }
}

export interface ConversationState {
  messages: Message[]
  isRecording: boolean
  isProcessing: boolean
  isPlaying: boolean
  currentAudioLevel: number
  error: string | null
}

export interface AudioSettings {
  sampleRate: number
  channels: number
  bitDepth: number
  maxDuration: number
}

export interface VoiceSettings {
  language: string
  rate: number
  pitch: number
  voice?: string
  // OpenAI TTS settings
  useOpenAI?: boolean
  openAIVoice?: 'alloy' | 'echo' | 'fable' | 'onyx' | 'nova' | 'shimmer'
  openAIModel?: 'tts-1' | 'tts-1-hd'
  openAISpeed?: number
  // Continuous listening settings
  continuousMode?: boolean
  voiceActivationThreshold?: number
  silenceTimeout?: number
}

export interface AppSettings {
  theme: 'light' | 'dark' | 'system'
  audio: AudioSettings
  voice: VoiceSettings
  apiKey?: string
}

export interface SpeechRecognitionResult {
  transcript: string
  confidence: number
  isFinal: boolean
}