import OpenAI from 'openai'
import { env } from './env'

// Available OpenAI TTS voices
export const OPENAI_VOICES = {
  alloy: 'alloy',    // Neutral, young adult
  echo: 'echo',      // Middle-aged, conversational
  fable: 'fable',    // British accent, warm
  onyx: 'onyx',      // Deep, authoritative
  nova: 'nova',      // Young, energetic
  shimmer: 'shimmer' // Soft, gentle
} as const

export type OpenAIVoice = keyof typeof OPENAI_VOICES
export type SpeechModel = 'tts-1' | 'tts-1-hd'

interface OpenAITTSConfig {
  voice?: OpenAIVoice
  model?: SpeechModel
  speed?: number // 0.25 to 4.0
}

export class OpenAITTSService {
  private client: OpenAI | null = null
  private config: Required<OpenAITTSConfig>
  
  // Event handlers
  public onStart?: () => void
  public onEnd?: () => void
  public onError?: (error: string) => void
  
  private currentAudio: HTMLAudioElement | null = null
  private audioQueue: HTMLAudioElement[] = []
  private _isPlaying: boolean = false
  private streamingBuffer: string = ''
  private streamingTimeout: NodeJS.Timeout | null = null
  
  constructor(config: OpenAITTSConfig = {}) {
    this.config = {
      voice: config.voice || 'alloy',
      model: config.model || 'tts-1',
      speed: config.speed || 1.0,
    }
    
    this.initializeClient()
  }
  
  private initializeClient() {
    if (!env.OPENAI_API_KEY) {
      console.warn('OpenAI API key not configured. TTS will not work.')
      return
    }
    
    try {
      this.client = new OpenAI({
        apiKey: env.OPENAI_API_KEY,
        dangerouslyAllowBrowser: true // Required for client-side usage
      })
    } catch (error) {
      console.error('Failed to initialize OpenAI client:', error)
      this.onError?.('Failed to initialize OpenAI TTS service')
    }
  }
  
  public get isAvailable(): boolean {
    return this.client !== null && !!env.OPENAI_API_KEY
  }
  
  public updateConfig(config: Partial<OpenAITTSConfig>) {
    this.config = { ...this.config, ...config }
  }
  
  public async speak(text: string): Promise<void> {
    if (!this.client) {
      this.onError?.('OpenAI TTS service not available')
      return
    }
    
    if (!text.trim()) {
      return
    }
    
    try {
      this.onStart?.()
      
      // Generate speech
      const response = await this.client.audio.speech.create({
        model: this.config.model,
        voice: this.config.voice,
        input: text,
        speed: this.config.speed,
        response_format: 'mp3'
      })
      
      // Convert response to audio blob
      const audioBuffer = await response.arrayBuffer()
      const audioBlob = new Blob([audioBuffer], { type: 'audio/mp3' })
      const audioUrl = URL.createObjectURL(audioBlob)
      
      // Create and play audio
      this.currentAudio = new Audio(audioUrl)
      
      // Register audio element with global monitor for feedback prevention
      if (typeof window !== 'undefined' && (window as any).audioOutputMonitor) {
        ;(window as any).audioOutputMonitor.registerAudioElement(this.currentAudio)
      }
      
      this.currentAudio.onended = () => {
        URL.revokeObjectURL(audioUrl)
        this.currentAudio = null
        this.onEnd?.()
      }
      
      this.currentAudio.onerror = (error) => {
        console.error('Audio playback error:', error)
        URL.revokeObjectURL(audioUrl)
        this.currentAudio = null
        this.onError?.('Audio playback failed')
      }
      
      await this.currentAudio.play()
      
    } catch (error: any) {
      console.error('OpenAI TTS error:', error)
      this.onError?.(error.message || 'Text-to-speech generation failed')
    }
  }
  
  public async speakLongText(text: string, maxChunkSize: number = 4000): Promise<void> {
    if (!text.trim()) {
      return
    }
    
    // For shorter text, just speak directly without chunking
    if (text.length <= maxChunkSize) {
      return this.speak(text)
    }
    
    // Split text into chunks for better processing
    const chunks = this.splitTextIntoChunks(text, maxChunkSize)
    
    for (let i = 0; i < chunks.length; i++) {
      const chunk = chunks[i]
      
      // Stop any current audio before starting new chunk
      this.stop()
      
      await this.speak(chunk)
      
      // Wait for current chunk to finish before starting next
      if (this.currentAudio && i < chunks.length - 1) {
        await new Promise<void>((resolve) => {
          const checkAudioEnd = () => {
            if (!this.currentAudio || this.currentAudio.ended || this.currentAudio.paused) {
              resolve()
            } else {
              setTimeout(checkAudioEnd, 100)
            }
          }
          
          // Set up event listeners for proper cleanup
          const audioElement = this.currentAudio
          const onEnded = () => {
            audioElement.removeEventListener('ended', onEnded)
            audioElement.removeEventListener('error', onError)
            resolve()
          }
          const onError = () => {
            audioElement.removeEventListener('ended', onEnded)
            audioElement.removeEventListener('error', onError)
            resolve()
          }
          
          audioElement.addEventListener('ended', onEnded)
          audioElement.addEventListener('error', onError)
          
          // Also check periodically in case events don't fire
          checkAudioEnd()
        })
        
        // Small pause between chunks for natural flow
        await new Promise(resolve => setTimeout(resolve, 200))
      }
    }
  }
  
  private splitTextIntoChunks(text: string, maxSize: number): string[] {
    if (text.length <= maxSize) {
      return [text]
    }
    
    const chunks: string[] = []
    const sentences = text.split(/[.!?]+/)
    let currentChunk = ''
    
    for (const sentence of sentences) {
      const trimmedSentence = sentence.trim()
      if (!trimmedSentence) continue
      
      const sentenceWithPunctuation = trimmedSentence + (text.match(/[.!?]/)?.[0] || '.')
      
      if (currentChunk.length + sentenceWithPunctuation.length <= maxSize) {
        currentChunk += (currentChunk ? ' ' : '') + sentenceWithPunctuation
      } else {
        if (currentChunk) {
          chunks.push(currentChunk)
        }
        
        if (sentenceWithPunctuation.length > maxSize) {
          // Split very long sentences by words
          const words = sentenceWithPunctuation.split(' ')
          let wordChunk = ''
          
          for (const word of words) {
            if (wordChunk.length + word.length + 1 <= maxSize) {
              wordChunk += (wordChunk ? ' ' : '') + word
            } else {
              if (wordChunk) {
                chunks.push(wordChunk)
              }
              wordChunk = word
            }
          }
          
          if (wordChunk) {
            currentChunk = wordChunk
          } else {
            currentChunk = ''
          }
        } else {
          currentChunk = sentenceWithPunctuation
        }
      }
    }
    
    if (currentChunk) {
      chunks.push(currentChunk)
    }
    
    return chunks.filter(chunk => chunk.trim().length > 0)
  }
  
  public stop(): void {
    // Clear streaming state
    this.clearStreamingTimeout()
    this.streamingBuffer = ''
    
    // Stop current audio
    if (this.currentAudio) {
      this.currentAudio.pause()
      this.currentAudio.currentTime = 0
      
      // Clean up the audio URL to prevent memory leaks
      if (this.currentAudio.src && this.currentAudio.src.startsWith('blob:')) {
        URL.revokeObjectURL(this.currentAudio.src)
      }
      
      this.currentAudio = null
    }
    
    // Clear and cleanup audio queue
    this.audioQueue.forEach(audio => {
      if (audio.src && audio.src.startsWith('blob:')) {
        URL.revokeObjectURL(audio.src)
      }
    })
    this.audioQueue = []
    
    // Reset state
    this._isPlaying = false
    this.onEnd?.()
  }
  
  public pause(): void {
    if (this.currentAudio && !this.currentAudio.paused) {
      this.currentAudio.pause()
    }
  }
  
  public resume(): void {
    if (this.currentAudio && this.currentAudio.paused) {
      this.currentAudio.play().catch(error => {
        console.error('Resume playback error:', error)
        this.onError?.('Failed to resume audio playback')
      })
    }
  }
  
  public get isPlaying(): boolean {
    return this._isPlaying || (this.currentAudio !== null && !this.currentAudio.paused)
  }
  
  public get currentVoice(): OpenAIVoice {
    return this.config.voice
  }
  
  public get availableVoices(): OpenAIVoice[] {
    return Object.keys(OPENAI_VOICES) as OpenAIVoice[]
  }

  // Streaming TTS methods for real-time speech generation
  public startStreaming(): void {
    this.streamingBuffer = ''
    this.clearStreamingTimeout()
  }

  public addStreamingText(text: string): void {
    this.streamingBuffer += text
    
    // Clear existing timeout
    this.clearStreamingTimeout()
    
    // Set a new timeout to process the buffer
    this.streamingTimeout = setTimeout(() => {
      this.processStreamingBuffer()
    }, 300) // Wait 300ms for more text to accumulate
  }

  public finishStreaming(): void {
    this.clearStreamingTimeout()
    if (this.streamingBuffer.trim()) {
      this.processStreamingBuffer(true)
    }
  }

  private clearStreamingTimeout(): void {
    if (this.streamingTimeout) {
      clearTimeout(this.streamingTimeout)
      this.streamingTimeout = null
    }
  }

  private async processStreamingBuffer(isFinal: boolean = false): Promise<void> {
    if (!this.streamingBuffer.trim()) return

    // For streaming, we want to speak complete sentences or reasonable chunks
    const sentences = this.extractCompleteSentences(this.streamingBuffer, isFinal)
    
    if (sentences.completeSentences.length > 0) {
      const textToSpeak = sentences.completeSentences.join(' ')
      this.streamingBuffer = sentences.remainingText
      
      // Generate and queue audio for these sentences
      await this.generateAndQueueAudio(textToSpeak)
    }
  }

  private extractCompleteSentences(text: string, isFinal: boolean): { completeSentences: string[], remainingText: string } {
    // Split on sentence boundaries
    const sentences = text.split(/([.!?]+)/)
    const completeSentences: string[] = []
    let i = 0

    while (i < sentences.length - 1) {
      const sentence = sentences[i]?.trim()
      const punctuation = sentences[i + 1]?.trim()
      
      if (sentence && punctuation && /[.!?]/.test(punctuation)) {
        completeSentences.push(sentence + punctuation)
        i += 2
      } else {
        break
      }
    }

    // If final, include any remaining text even without proper punctuation
    if (isFinal && sentences.slice(i).some(s => s.trim())) {
      const remaining = sentences.slice(i).join('').trim()
      if (remaining && !remaining.match(/^[.!?]+$/)) {
        completeSentences.push(remaining.endsWith('.') ? remaining : remaining + '.')
        i = sentences.length
      }
    }

    const remainingText = sentences.slice(i).join('')
    return { completeSentences, remainingText }
  }

  private async generateAndQueueAudio(text: string): Promise<void> {
    if (!this.client || !text.trim()) return

    try {
      // Generate speech
      const response = await this.client.audio.speech.create({
        model: this.config.model,
        voice: this.config.voice,
        input: text,
        speed: this.config.speed,
        response_format: 'mp3'
      })
      
      // Convert response to audio blob
      const audioBuffer = await response.arrayBuffer()
      const audioBlob = new Blob([audioBuffer], { type: 'audio/mp3' })
      const audioUrl = URL.createObjectURL(audioBlob)
      
      // Create audio element
      const audio = new Audio(audioUrl)
      
      // Register audio element with global monitor
      if (typeof window !== 'undefined' && (window as any).audioOutputMonitor) {
        ;(window as any).audioOutputMonitor.registerAudioElement(audio)
      }
      
      // Set up cleanup
      audio.onended = () => {
        URL.revokeObjectURL(audioUrl)
        this.playNextInQueue()
      }
      
      audio.onerror = (error) => {
        console.error('Audio playback error:', error)
        URL.revokeObjectURL(audioUrl)
        this.playNextInQueue()
      }
      
      // Add to queue and play if nothing is currently playing
      this.audioQueue.push(audio)
      
      if (!this._isPlaying) {
        this.playNextInQueue()
      }
      
    } catch (error: any) {
      console.error('Streaming TTS error:', error)
      this.onError?.(error.message || 'Streaming text-to-speech failed')
    }
  }

  private playNextInQueue(): void {
    if (this.audioQueue.length === 0) {
      this._isPlaying = false
      this.currentAudio = null
      this.onEnd?.()
      return
    }

    const nextAudio = this.audioQueue.shift()!
    this.currentAudio = nextAudio
    
    if (!this._isPlaying) {
      this._isPlaying = true
      this.onStart?.()
    }
    
    nextAudio.play().catch(error => {
      console.error('Error playing queued audio:', error)
      this.playNextInQueue()
    })
  }
}