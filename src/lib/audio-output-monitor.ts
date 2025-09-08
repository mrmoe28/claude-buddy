/**
 * Audio Output Monitor
 * Monitors when audio is being played through speakers/headphones
 * to prevent feedback loops during continuous listening mode
 */

export interface AudioOutputState {
  isPlaying: boolean
  audioLevel: number
  timestamp: number
}

export class AudioOutputMonitor {
  private isMonitoring = false
  private currentlyPlaying = false
  private audioElements = new Set<HTMLAudioElement>()
  private playbackSources = new Set<AudioBufferSourceNode | MediaElementAudioSourceNode>()
  
  // Callbacks
  public onPlaybackStart: (() => void) | null = null
  public onPlaybackEnd: (() => void) | null = null
  public onStateChange: ((state: AudioOutputState) => void) | null = null
  
  // Track audio elements
  private audioEventHandlers = new WeakMap<HTMLAudioElement, {
    onPlay: () => void
    onPause: () => void
    onEnded: () => void
  }>()

  constructor() {
    this.setupGlobalAudioMonitoring()
  }

  start(): void {
    if (this.isMonitoring) return
    
    this.isMonitoring = true
    console.log('🔊 Audio Output Monitor: Started monitoring')
    
    // Check initial state
    this.checkCurrentPlaybackState()
  }

  stop(): void {
    this.isMonitoring = false
    this.currentlyPlaying = false
    console.log('🔊 Audio Output Monitor: Stopped monitoring')
  }

  cleanup(): void {
    this.stop()
    
    // Remove event listeners from tracked audio elements
    this.audioElements.forEach(audio => {
      const handlers = this.audioEventHandlers.get(audio)
      if (handlers) {
        audio.removeEventListener('play', handlers.onPlay)
        audio.removeEventListener('pause', handlers.onPause)
        audio.removeEventListener('ended', handlers.onEnded)
      }
    })
    
    this.audioElements.clear()
    this.playbackSources.clear()
    this.audioEventHandlers = new WeakMap()
    
    console.log('🔊 Audio Output Monitor: Cleaned up resources')
  }

  // Register an audio element for monitoring
  registerAudioElement(audio: HTMLAudioElement): void {
    if (this.audioElements.has(audio)) return
    
    const handlers = {
      onPlay: () => this.handleAudioStart(),
      onPause: () => this.handleAudioEnd(),
      onEnded: () => this.handleAudioEnd(),
    }
    
    audio.addEventListener('play', handlers.onPlay)
    audio.addEventListener('pause', handlers.onPause)
    audio.addEventListener('ended', handlers.onEnded)
    
    this.audioElements.add(audio)
    this.audioEventHandlers.set(audio, handlers)
    
    console.log('🔊 Audio Output Monitor: Registered audio element')
  }

  // Register an audio source node for monitoring
  registerAudioSource(source: AudioBufferSourceNode | MediaElementAudioSourceNode): void {
    if (this.playbackSources.has(source)) return
    
    this.playbackSources.add(source)
    
    // Listen for source end events
    if ('onended' in source) {
      source.onended = () => {
        this.playbackSources.delete(source)
        this.checkCurrentPlaybackState()
      }
    }
    
    console.log('🔊 Audio Output Monitor: Registered audio source')
    this.handleAudioStart()
  }

  // Manually signal that audio playback started
  signalPlaybackStart(): void {
    console.log('🔊 Audio Output Monitor: Manual playback start signal')
    this.handleAudioStart()
  }

  // Manually signal that audio playback ended
  signalPlaybackEnd(): void {
    console.log('🔊 Audio Output Monitor: Manual playback end signal')
    this.handleAudioEnd()
  }

  private setupGlobalAudioMonitoring(): void {
    // Monitor global audio context state changes
    if (typeof window !== 'undefined') {
      // Override HTMLAudioElement play method to auto-register elements
      const originalPlay = HTMLAudioElement.prototype.play
      HTMLAudioElement.prototype.play = function() {
        if (window.audioOutputMonitor) {
          window.audioOutputMonitor.registerAudioElement(this)
        }
        return originalPlay.call(this)
      }
      
      // Make monitor globally accessible for TTS services
      ;(window as any).audioOutputMonitor = this
    }
  }

  private handleAudioStart(): void {
    if (!this.isMonitoring) return
    
    const wasPlaying = this.currentlyPlaying
    this.currentlyPlaying = true
    
    if (!wasPlaying) {
      console.log('🔊 Audio Output Monitor: Audio playback started')
      if (this.onPlaybackStart) {
        this.onPlaybackStart()
      }
    }
    
    this.emitStateChange()
  }

  private handleAudioEnd(): void {
    if (!this.isMonitoring) return
    
    // Small delay to handle rapid play/pause cycles
    setTimeout(() => {
      this.checkCurrentPlaybackState()
    }, 100)
  }

  private checkCurrentPlaybackState(): void {
    if (!this.isMonitoring) return
    
    let hasActivePlayback = false
    
    // Check HTML audio elements
    this.audioElements.forEach(audio => {
      if (!audio.paused && !audio.ended) {
        hasActivePlayback = true
      }
    })
    
    // Check audio source nodes (they don't have a paused state, assume playing if registered)
    if (this.playbackSources.size > 0) {
      hasActivePlayback = true
    }
    
    const wasPlaying = this.currentlyPlaying
    this.currentlyPlaying = hasActivePlayback
    
    if (wasPlaying && !hasActivePlayback) {
      console.log('🔊 Audio Output Monitor: Audio playback ended')
      if (this.onPlaybackEnd) {
        this.onPlaybackEnd()
      }
    }
    
    this.emitStateChange()
  }

  private emitStateChange(): void {
    if (this.onStateChange) {
      this.onStateChange({
        isPlaying: this.currentlyPlaying,
        audioLevel: this.currentlyPlaying ? 1.0 : 0.0, // Simplified for now
        timestamp: Date.now(),
      })
    }
  }

  // Getter for current state
  get isPlaying(): boolean {
    return this.currentlyPlaying
  }

  get isActive(): boolean {
    return this.isMonitoring
  }
}

// Create a global singleton instance
let globalAudioOutputMonitor: AudioOutputMonitor | null = null

export function getGlobalAudioOutputMonitor(): AudioOutputMonitor {
  if (!globalAudioOutputMonitor) {
    globalAudioOutputMonitor = new AudioOutputMonitor()
  }
  return globalAudioOutputMonitor
}

// Utility function to create a new monitor instance
export function createAudioOutputMonitor(): AudioOutputMonitor {
  return new AudioOutputMonitor()
}