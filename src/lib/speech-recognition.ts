import { 
  SpeechRecognition,
  SpeechRecognitionConfig,
  ProcessedSpeechResult,
  getSpeechRecognition,
  isSpeechRecognitionSupported
} from '@/types/speech'

export class SpeechRecognitionService {
  private recognition: SpeechRecognition | null = null
  private isListening = false
  private config: SpeechRecognitionConfig

  // Event handlers
  public onResult: ((result: ProcessedSpeechResult) => void) | null = null
  public onError: ((error: string) => void) | null = null
  public onStart: (() => void) | null = null
  public onEnd: (() => void) | null = null
  public onAudioStart: (() => void) | null = null
  public onAudioEnd: (() => void) | null = null

  constructor(config: Partial<SpeechRecognitionConfig> = {}) {
    this.config = {
      language: 'en-US',
      continuous: false,
      interimResults: true,
      maxAlternatives: 1,
      ...config
    }
    
    this.initialize()
  }

  private initialize() {
    if (!isSpeechRecognitionSupported()) {
      console.warn('Speech Recognition not supported in this browser')
      return
    }

    const SpeechRecognitionClass = getSpeechRecognition()
    if (!SpeechRecognitionClass) {
      console.warn('Failed to get SpeechRecognition constructor')
      return
    }

    this.recognition = new SpeechRecognitionClass()
    this.setupRecognition()
  }

  private setupRecognition() {
    if (!this.recognition) return

    // Configure recognition
    this.recognition.continuous = this.config.continuous
    this.recognition.interimResults = this.config.interimResults
    this.recognition.lang = this.config.language
    this.recognition.maxAlternatives = this.config.maxAlternatives

    // Set up event handlers
    this.recognition.onstart = () => {
      this.isListening = true
      this.onStart?.()
    }

    this.recognition.onend = () => {
      this.isListening = false
      this.onEnd?.()
    }

    this.recognition.onaudiostart = () => {
      this.onAudioStart?.()
    }

    this.recognition.onaudioend = () => {
      this.onAudioEnd?.()
    }

    this.recognition.onresult = (event) => {
      try {
        const results = Array.from(event.results)
        
        // Get the latest result
        const latestResult = results[event.resultIndex]
        if (!latestResult) return

        const alternative = latestResult[0]
        if (!alternative) return

        const processedResult: ProcessedSpeechResult = {
          transcript: alternative.transcript,
          confidence: alternative.confidence,
          isFinal: latestResult.isFinal,
          timestamp: new Date()
        }

        this.onResult?.(processedResult)
      } catch (error) {
        console.error('Error processing speech result:', error)
        this.onError?.('Failed to process speech recognition result')
      }
    }

    this.recognition.onerror = (event) => {
      const errorMessages: Record<string, string> = {
        'no-speech': 'No speech was detected. Please try again.',
        'aborted': 'Speech recognition was aborted.',
        'audio-capture': 'Audio capture failed. Check your microphone.',
        'network': 'Network error occurred during recognition.',
        'not-allowed': 'Microphone access was denied. Please allow microphone access.',
        'service-not-allowed': 'Speech recognition service is not allowed.',
        'bad-grammar': 'Speech grammar error.',
        'language-not-supported': 'Language is not supported for speech recognition.'
      }

      const message = errorMessages[event.error] || `Speech recognition error: ${event.error}`
      console.error('Speech Recognition Error:', event.error, event.message)
      this.onError?.(message)
    }

    this.recognition.onnomatch = () => {
      this.onError?.('No speech was recognized. Please try again.')
    }
  }

  public start(): Promise<void> {
    return new Promise((resolve, reject) => {
      if (!this.recognition) {
        reject(new Error('Speech Recognition not supported'))
        return
      }

      if (this.isListening) {
        // Already listening, resolve immediately instead of rejecting
        console.warn('Speech recognition already active, ignoring start request')
        resolve()
        return
      }

      try {
        // Set up one-time handlers for this session
        const originalOnStart = this.onStart
        const originalOnError = this.onError

        this.onStart = () => {
          originalOnStart?.()
          resolve()
        }

        this.onError = (error) => {
          originalOnError?.(error)
          reject(new Error(error))
        }

        this.recognition.start()
      } catch (error) {
        reject(error)
      }
    })
  }

  public stop(): void {
    if (this.recognition && this.isListening) {
      this.recognition.stop()
    }
  }

  public abort(): void {
    if (this.recognition && this.isListening) {
      this.recognition.abort()
    }
  }

  public updateConfig(newConfig: Partial<SpeechRecognitionConfig>): void {
    this.config = { ...this.config, ...newConfig }
    
    if (this.recognition) {
      this.recognition.continuous = this.config.continuous
      this.recognition.interimResults = this.config.interimResults
      this.recognition.lang = this.config.language
      this.recognition.maxAlternatives = this.config.maxAlternatives
    }
  }

  public get isSupported(): boolean {
    return isSpeechRecognitionSupported()
  }

  public get listening(): boolean {
    return this.isListening
  }

  public get currentConfig(): SpeechRecognitionConfig {
    return { ...this.config }
  }
}