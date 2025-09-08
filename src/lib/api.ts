import type { Message } from '@/types'

export interface ChatResponse {
  message: {
    role: 'assistant'
    content: string
    timestamp: string
  }
  usage?: {
    input_tokens: number
    output_tokens: number
  }
}

export interface ApiError {
  error: string
}

export class ChatApiClient {
  private baseUrl: string
  private clientId: string
  private currentRequest: AbortController | null = null

  constructor() {
    this.baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'
    // Generate a unique client ID for rate limiting
    this.clientId = this.generateClientId()
  }

  private generateClientId(): string {
    // Use a combination of timestamp and random string for uniqueness
    const timestamp = Date.now().toString(36)
    const random = Math.random().toString(36).substring(2, 15)
    return `${timestamp}-${random}`
  }

  async sendMessage(messages: Message[]): Promise<ChatResponse> {
    try {
      // Cancel any existing request
      if (this.currentRequest) {
        this.currentRequest.abort()
      }

      // Create new abort controller for this request
      this.currentRequest = new AbortController()

      const response = await fetch(`${this.baseUrl}/api/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messages: messages.map(msg => ({
            role: msg.role,
            content: msg.content,
          })),
          clientId: this.clientId,
        }),
        signal: this.currentRequest.signal,
      })

      const data = await response.json()

      if (!response.ok) {
        throw new ApiError(data.error || `HTTP ${response.status}`, response.status)
      }

      return data as ChatResponse
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') {
        throw new ApiError('Request cancelled', 0)
      }
      
      if (error instanceof ApiError) {
        throw error
      }
      
      if (error instanceof TypeError && error.message.includes('fetch')) {
        throw new ApiError('Network error. Please check your connection.', 0)
      }
      
      throw new ApiError('An unexpected error occurred.', 0)
    } finally {
      this.currentRequest = null
    }
  }

  cancelCurrentRequest(): void {
    if (this.currentRequest) {
      this.currentRequest.abort()
      this.currentRequest = null
    }
  }

  async sendStreamingMessage(
    messages: Message[],
    onChunk: (chunk: { type: 'content' | 'done' | 'error' | 'search_results' | 'tool_use'; content?: string; message?: any; error?: string }) => void
  ): Promise<void> {
    try {
      // Cancel any existing request
      if (this.currentRequest) {
        this.currentRequest.abort()
      }

      // Create new abort controller for this request
      this.currentRequest = new AbortController()

      const response = await fetch(`${this.baseUrl}/api/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messages: messages.map(msg => ({
            role: msg.role,
            content: msg.content,
          })),
          clientId: this.clientId,
          stream: true,
        }),
        signal: this.currentRequest.signal,
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new ApiError(errorData.error || `HTTP ${response.status}`, response.status)
      }

      const reader = response.body?.getReader()
      if (!reader) {
        throw new ApiError('No response stream available', 0)
      }

      const decoder = new TextDecoder()
      let buffer = ''

      while (true) {
        const { done, value } = await reader.read()
        if (done) break

        buffer += decoder.decode(value, { stream: true })
        const lines = buffer.split('\n')
        
        // Keep the last incomplete line in the buffer
        buffer = lines.pop() || ''

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            try {
              const data = JSON.parse(line.slice(6))
              onChunk(data)
              
              if (data.type === 'done' || data.type === 'error') {
                return
              }
            } catch (e) {
              console.warn('Failed to parse streaming data:', e)
            }
          }
        }
      }
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') {
        onChunk({ type: 'error', error: 'Request cancelled' })
        return
      }
      
      if (error instanceof ApiError) {
        onChunk({ type: 'error', error: error.message })
        return
      }
      
      if (error instanceof TypeError && error.message.includes('fetch')) {
        onChunk({ type: 'error', error: 'Network error. Please check your connection.' })
        return
      }
      
      onChunk({ type: 'error', error: 'An unexpected error occurred.' })
    } finally {
      this.currentRequest = null
    }
  }

  async healthCheck(): Promise<{ status: string; hasApiKey: boolean }> {
    try {
      const response = await fetch(`${this.baseUrl}/api/chat`, {
        method: 'GET',
      })

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`)
      }

      return await response.json()
    } catch (error) {
      throw new ApiError('Health check failed', 0)
    }
  }
}

export class ApiError extends Error {
  public readonly status: number

  constructor(message: string, status: number) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }

  get isRateLimit(): boolean {
    return this.status === 429
  }

  get isServerError(): boolean {
    return this.status >= 500
  }

  get isClientError(): boolean {
    return this.status >= 400 && this.status < 500
  }
}

// Singleton instance
export const chatApi = new ChatApiClient()