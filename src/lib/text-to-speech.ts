import { SpeechConfig, VoiceOption } from '@/types/speech'

export class TextToSpeechService {
  private synthesis: SpeechSynthesis | null = null
  private voices: SpeechSynthesisVoice[] = []
  private config: SpeechConfig
  private currentUtterance: SpeechSynthesisUtterance | null = null

  // Event handlers
  public onStart: (() => void) | null = null
  public onEnd: (() => void) | null = null
  public onError: ((error: string) => void) | null = null
  public onPause: (() => void) | null = null
  public onResume: (() => void) | null = null

  constructor(config: Partial<SpeechConfig> = {}) {
    this.config = {
      language: 'en-US',
      rate: 1.0,
      pitch: 1.0,
      volume: 1.0,
      ...config
    }

    this.initialize()
  }

  private initialize() {
    if (typeof window === 'undefined' || !window.speechSynthesis) {
      console.warn('Speech Synthesis not supported in this environment')
      return
    }

    this.synthesis = window.speechSynthesis
    this.loadVoices()
  }

  private loadVoices() {
    if (!this.synthesis) return

    const updateVoices = () => {
      this.voices = this.synthesis!.getVoices()
      
      // If no voice is set and we have voices, try to find a good default
      if (!this.config.voice && this.voices.length > 0) {
        this.setDefaultVoice()
      }
    }

    // Voices might load asynchronously
    updateVoices()
    
    if (this.voices.length === 0) {
      this.synthesis.addEventListener('voiceschanged', updateVoices)
    }
  }

  private setDefaultVoice() {
    if (!this.voices.length) return

    // Try to find a voice that matches the configured language
    let preferredVoice = this.voices.find(voice => 
      voice.lang === this.config.language && voice.default
    )

    // Fallback to first voice with matching language
    if (!preferredVoice) {
      preferredVoice = this.voices.find(voice => 
        voice.lang.startsWith(this.config.language.split('-')[0])
      )
    }

    // Ultimate fallback to first available voice
    if (!preferredVoice) {
      preferredVoice = this.voices[0]
    }

    if (preferredVoice) {
      this.config.voice = preferredVoice
    }
  }

  public async speak(text: string): Promise<void> {
    if (!this.synthesis) {
      throw new Error('Text-to-Speech not supported')
    }

    if (!text.trim()) {
      throw new Error('No text provided')
    }

    // Stop any current speech
    this.stop()

    return new Promise((resolve, reject) => {
      try {
        const utterance = new SpeechSynthesisUtterance(text)
        
        // Configure utterance
        utterance.rate = this.config.rate
        utterance.pitch = this.config.pitch
        utterance.volume = this.config.volume
        utterance.lang = this.config.language
        
        if (this.config.voice) {
          utterance.voice = this.config.voice
        }

        // Set up event handlers
        utterance.onstart = () => {
          this.onStart?.()
        }

        utterance.onend = () => {
          this.currentUtterance = null
          this.onEnd?.()
          resolve()
        }

        utterance.onerror = (event) => {
          this.currentUtterance = null
          const error = `Speech synthesis error: ${event.error}`
          console.error('TTS Error:', event.error)
          this.onError?.(error)
          reject(new Error(error))
        }

        utterance.onpause = () => {
          this.onPause?.()
        }

        utterance.onresume = () => {
          this.onResume?.()
        }

        this.currentUtterance = utterance
        this.synthesis.speak(utterance)

      } catch (error) {
        const message = error instanceof Error ? error.message : 'Unknown TTS error'
        reject(new Error(message))
      }
    })
  }

  public pause(): void {
    if (this.synthesis && this.synthesis.speaking) {
      this.synthesis.pause()
    }
  }

  public resume(): void {
    if (this.synthesis && this.synthesis.paused) {
      this.synthesis.resume()
    }
  }

  public stop(): void {
    if (this.synthesis) {
      this.synthesis.cancel()
      this.currentUtterance = null
    }
  }

  public updateConfig(newConfig: Partial<SpeechConfig>): void {
    this.config = { ...this.config, ...newConfig }
  }

  public setVoice(voice: SpeechSynthesisVoice): void {
    this.config.voice = voice
  }

  public getAvailableVoices(): VoiceOption[] {
    return this.voices.map(voice => ({
      voice,
      name: voice.name,
      lang: voice.lang,
      isDefault: voice.default
    }))
  }

  public getVoicesForLanguage(language: string): VoiceOption[] {
    const languageCode = language.split('-')[0]
    return this.getAvailableVoices().filter(option =>
      option.lang.startsWith(languageCode)
    )
  }

  public get isSupported(): boolean {
    return !!(typeof window !== 'undefined' && window.speechSynthesis)
  }

  public get isSpeaking(): boolean {
    return !!(this.synthesis && this.synthesis.speaking)
  }

  public get isPaused(): boolean {
    return !!(this.synthesis && this.synthesis.paused)
  }

  public get currentConfig(): SpeechConfig {
    return { ...this.config }
  }

  // Utility method to split long text into chunks
  public async speakLongText(text: string, maxChunkLength = 400): Promise<void> {
    if (!text.trim()) {
      return
    }

    if (text.length <= maxChunkLength) {
      return this.speak(text)
    }

    const chunks = this.splitTextIntoChunks(text, maxChunkLength)
    
    for (let i = 0; i < chunks.length; i++) {
      const chunk = chunks[i]
      
      // Stop any current speech before starting new chunk
      this.stop()
      
      await this.speak(chunk)
      
      // Small pause between chunks for natural flow
      if (i < chunks.length - 1) {
        await new Promise(resolve => setTimeout(resolve, 200))
      }
    }
  }

  private splitTextIntoChunks(text: string, maxLength: number): string[] {
    const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 0)
    const chunks: string[] = []
    let currentChunk = ''

    for (const sentence of sentences) {
      const trimmedSentence = sentence.trim()
      
      if (currentChunk.length + trimmedSentence.length + 1 <= maxLength) {
        currentChunk += (currentChunk ? ' ' : '') + trimmedSentence
      } else {
        if (currentChunk) {
          chunks.push(currentChunk)
          currentChunk = trimmedSentence
        } else {
          // Handle very long sentences by splitting on commas or spaces
          chunks.push(...this.splitLongSentence(trimmedSentence, maxLength))
        }
      }
    }

    if (currentChunk) {
      chunks.push(currentChunk)
    }

    return chunks
  }

  private splitLongSentence(sentence: string, maxLength: number): string[] {
    if (sentence.length <= maxLength) {
      return [sentence]
    }

    const words = sentence.split(' ')
    const chunks: string[] = []
    let currentChunk = ''

    for (const word of words) {
      if (currentChunk.length + word.length + 1 <= maxLength) {
        currentChunk += (currentChunk ? ' ' : '') + word
      } else {
        if (currentChunk) {
          chunks.push(currentChunk)
          currentChunk = word
        } else {
          // Word is longer than maxLength, just add it
          chunks.push(word)
        }
      }
    }

    if (currentChunk) {
      chunks.push(currentChunk)
    }

    return chunks
  }
}