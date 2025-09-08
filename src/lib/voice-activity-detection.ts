/**
 * Voice Activity Detection Service
 * Detects when someone is speaking vs silence to enable continuous listening
 * without picking up AI speech output
 */

export interface VADConfig {
  threshold: number // Audio level threshold (0-1) to detect voice activity
  silenceTimeout: number // Milliseconds of silence before considering speech ended
  sampleRate?: number // Audio sample rate
  fftSize?: number // FFT size for frequency analysis
  smoothingTimeConstant?: number // Smoothing for audio analysis
}

export interface VADResult {
  isVoiceDetected: boolean
  audioLevel: number
  confidence: number
  timestamp: number
}

export class VoiceActivityDetection {
  private audioContext: AudioContext | null = null
  private mediaStream: MediaStream | null = null
  private analyserNode: AnalyserNode | null = null
  private sourceNode: MediaStreamAudioSourceNode | null = null
  private rafId: number | null = null
  
  private config: Required<VADConfig>
  private lastSpeechTime = 0
  private lastAudioLevel = 0
  private isCurrentlyActive = false
  private silenceTimer: NodeJS.Timeout | null = null
  
  // Callbacks
  public onVoiceStart: (() => void) | null = null
  public onVoiceEnd: (() => void) | null = null
  public onAudioLevel: ((level: number) => void) | null = null
  public onVADResult: ((result: VADResult) => void) | null = null

  constructor(config: VADConfig) {
    this.config = {
      threshold: config.threshold,
      silenceTimeout: config.silenceTimeout,
      sampleRate: config.sampleRate || 44100,
      fftSize: config.fftSize || 2048,
      smoothingTimeConstant: config.smoothingTimeConstant || 0.3,
    }
  }

  async initialize(stream: MediaStream): Promise<boolean> {
    try {
      // Create audio context
      this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)({
        sampleRate: this.config.sampleRate,
      })

      // Create analyser node
      this.analyserNode = this.audioContext.createAnalyser()
      this.analyserNode.fftSize = this.config.fftSize
      this.analyserNode.smoothingTimeConstant = this.config.smoothingTimeConstant
      
      // Connect stream to analyser
      this.sourceNode = this.audioContext.createMediaStreamSource(stream)
      this.sourceNode.connect(this.analyserNode)
      
      this.mediaStream = stream
      
      console.log('🎤 Voice Activity Detection initialized')
      return true
    } catch (error) {
      console.error('Failed to initialize VAD:', error)
      return false
    }
  }

  start(): void {
    if (!this.analyserNode || !this.audioContext) {
      console.warn('VAD not initialized - cannot start. Please call initialize() first.')
      return
    }

    if (this.rafId !== null) {
      console.log('🎤 VAD: Already running')
      return
    }

    console.log('🎤 VAD: Starting voice activity detection')
    this.processAudio()
  }

  stop(): void {
    if (this.rafId) {
      cancelAnimationFrame(this.rafId)
      this.rafId = null
    }
    
    if (this.silenceTimer) {
      clearTimeout(this.silenceTimer)
      this.silenceTimer = null
    }
    
    this.isCurrentlyActive = false
    console.log('🎤 VAD: Stopped voice activity detection')
  }

  cleanup(): void {
    this.stop()
    
    if (this.sourceNode) {
      this.sourceNode.disconnect()
      this.sourceNode = null
    }
    
    if (this.analyserNode) {
      this.analyserNode.disconnect()
      this.analyserNode = null
    }
    
    if (this.audioContext) {
      this.audioContext.close()
      this.audioContext = null
    }
    
    this.mediaStream = null
    console.log('🎤 VAD: Cleaned up resources')
  }

  updateConfig(config: Partial<VADConfig>): void {
    this.config = { ...this.config, ...config }
    console.log('🎤 VAD: Updated config:', this.config)
  }

  private processAudio(): void {
    if (!this.analyserNode) return

    const bufferLength = this.analyserNode.frequencyBinCount
    const dataArray = new Uint8Array(bufferLength)
    
    this.analyserNode.getByteFrequencyData(dataArray)
    
    // Calculate RMS (Root Mean Square) for audio level
    let sum = 0
    for (let i = 0; i < bufferLength; i++) {
      const amplitude = dataArray[i] / 255 // Normalize to 0-1
      sum += amplitude * amplitude
    }
    const rms = Math.sqrt(sum / bufferLength)
    
    // Smooth audio level
    this.lastAudioLevel = this.lastAudioLevel * 0.7 + rms * 0.3
    
    // Detect voice activity
    const isVoiceDetected = this.lastAudioLevel > this.config.threshold
    const now = Date.now()
    
    // Calculate confidence based on how far above threshold we are
    const confidence = isVoiceDetected 
      ? Math.min(this.lastAudioLevel / this.config.threshold, 1.0)
      : 0
    
    // Emit audio level update
    if (this.onAudioLevel) {
      this.onAudioLevel(this.lastAudioLevel)
    }
    
    // Emit VAD result
    if (this.onVADResult) {
      this.onVADResult({
        isVoiceDetected,
        audioLevel: this.lastAudioLevel,
        confidence,
        timestamp: now,
      })
    }
    
    // Handle voice state transitions
    if (isVoiceDetected) {
      this.lastSpeechTime = now
      
      // Clear silence timer
      if (this.silenceTimer) {
        clearTimeout(this.silenceTimer)
        this.silenceTimer = null
      }
      
      // Trigger voice start if not already active
      if (!this.isCurrentlyActive) {
        this.isCurrentlyActive = true
        console.log('🎤 VAD: Voice activity started')
        if (this.onVoiceStart) {
          this.onVoiceStart()
        }
      }
    } else if (this.isCurrentlyActive && !this.silenceTimer) {
      // Start silence timer
      this.silenceTimer = setTimeout(() => {
        if (this.isCurrentlyActive) {
          this.isCurrentlyActive = false
          console.log('🎤 VAD: Voice activity ended (silence timeout)')
          if (this.onVoiceEnd) {
            this.onVoiceEnd()
          }
        }
        this.silenceTimer = null
      }, this.config.silenceTimeout)
    }
    
    // Continue processing
    this.rafId = requestAnimationFrame(() => this.processAudio())
  }

  // Getter for current state
  get isActive(): boolean {
    return this.isCurrentlyActive
  }

  get currentAudioLevel(): number {
    return this.lastAudioLevel
  }

  get isInitialized(): boolean {
    return this.audioContext !== null && this.analyserNode !== null
  }
}

// Helper function to create VAD with default settings
export function createVAD(config: VADConfig): VoiceActivityDetection {
  return new VoiceActivityDetection(config)
}