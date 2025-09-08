import { NextRequest, NextResponse } from 'next/server'
import Anthropic from '@anthropic-ai/sdk'
import { env } from '@/lib/env'
import type { Message } from '@/types'

// Web search function
async function performWebSearch(query: string) {
  try {
    const response = await fetch(`https://api.search.brave.com/res/v1/web/search?q=${encodeURIComponent(query)}`, {
      headers: {
        'X-Subscription-Token': process.env.BRAVE_SEARCH_API_KEY || '',
        'Accept': 'application/json'
      }
    })

    if (!response.ok) {
      // Fallback to basic search results format
      return {
        query,
        results: [{
          title: `Search results for: ${query}`,
          url: `https://www.google.com/search?q=${encodeURIComponent(query)}`,
          description: 'Search functionality is being configured. Click to search on Google.',
          snippet: ''
        }]
      }
    }

    const data = await response.json()
    return {
      query,
      results: (data.web?.results || []).slice(0, 5).map((result: any) => ({
        title: result.title,
        url: result.url,
        description: result.description,
        snippet: result.extra?.snippet || ''
      }))
    }
  } catch (error) {
    return {
      query,
      results: [{
        title: `Search results for: ${query}`,
        url: `https://www.google.com/search?q=${encodeURIComponent(query)}`,
        description: 'Search functionality is being configured. Click to search on Google.',
        snippet: ''
      }]
    }
  }
}

// Rate limiting store (in production, use Redis or similar)
const rateLimitStore = new Map<string, { count: number; resetTime: number }>()

// Initialize Anthropic client
function getAnthropicClient() {
  if (!env.ANTHROPIC_API_KEY) {
    throw new Error('ANTHROPIC_API_KEY is not configured')
  }
  
  return new Anthropic({
    apiKey: env.ANTHROPIC_API_KEY,
  })
}

// Simple rate limiting
function checkRateLimit(clientId: string): boolean {
  const now = Date.now()
  const windowMs = 60 * 1000 // 1 minute
  
  const clientData = rateLimitStore.get(clientId)
  
  if (!clientData || now > clientData.resetTime) {
    rateLimitStore.set(clientId, {
      count: 1,
      resetTime: now + windowMs,
    })
    return true
  }
  
  if (clientData.count >= env.MAX_REQUESTS_PER_MINUTE) {
    return false
  }
  
  clientData.count += 1
  return true
}

// Validate and sanitize input
function validateChatRequest(body: any): { messages: Message[]; clientId: string } {
  if (!body || typeof body !== 'object') {
    throw new Error('Invalid request body')
  }
  
  if (!Array.isArray(body.messages)) {
    throw new Error('Messages must be an array')
  }
  
  if (body.messages.length === 0) {
    throw new Error('At least one message is required')
  }
  
  if (body.messages.length > env.MAX_CONVERSATION_LENGTH) {
    throw new Error(`Too many messages. Maximum: ${env.MAX_CONVERSATION_LENGTH}`)
  }
  
  // Validate message format
  const messages = body.messages.map((msg: any, index: number) => {
    if (!msg || typeof msg !== 'object') {
      throw new Error(`Invalid message at index ${index}`)
    }
    
    if (!['user', 'assistant'].includes(msg.role)) {
      throw new Error(`Invalid role at index ${index}. Must be 'user' or 'assistant'`)
    }
    
    if (!msg.content || typeof msg.content !== 'string') {
      throw new Error(`Invalid content at index ${index}`)
    }
    
    if (msg.content.length > 10000) { // 10k character limit per message
      throw new Error(`Message too long at index ${index}. Maximum: 10,000 characters`)
    }
    
    return {
      role: msg.role,
      content: msg.content.trim(),
    }
  })
  
  // Generate client ID from request headers for rate limiting
  const clientId = body.clientId || 'anonymous'
  
  return { messages, clientId }
}

export async function POST(request: NextRequest) {
  try {
    // Parse request body
    const body = await request.json()
    const { messages, clientId } = validateChatRequest(body)
    
    // Check rate limiting
    if (!checkRateLimit(clientId)) {
      return NextResponse.json(
        { error: 'Rate limit exceeded. Please try again later.' },
        { status: 429 }
      )
    }
    
    // Get Anthropic client
    const anthropic = getAnthropicClient()
    
    // Prepare messages for Claude (keep fewer messages for faster processing)
    const contextMessages = messages.slice(-4) // Keep only last 4 messages for speed
    
    // Convert to Anthropic format
    const anthropicMessages = contextMessages.map(msg => ({
      role: msg.role as 'user' | 'assistant',
      content: msg.content,
    }))
    
    // Check if streaming is requested
    const useStreaming = body.stream === true
    
    if (useStreaming) {
      // Return streaming response with optimized settings for speed
      const stream = await anthropic.messages.create({
        model: 'claude-3-5-haiku-20241022', // Much faster model
        max_tokens: 300, // Shorter responses for voice
        messages: anthropicMessages,
        system: "You are Claude Buddy, a helpful AI assistant for voice conversations with web search capabilities. Give brief, conversational responses (1-3 sentences max). Be direct and engaging. When you need current information, use web search.",
        tools: [
          {
            name: "web_search",
            description: "Search the web for current information, news, facts, or recent data",
            input_schema: {
              type: "object",
              properties: {
                query: {
                  type: "string",
                  description: "The search query"
                }
              },
              required: ["query"]
            }
          }
        ],
        stream: true,
      })

      // Create a readable stream for the response
      const encoder = new TextEncoder()
      const readable = new ReadableStream({
        async start(controller) {
          let fullContent = ''
          
          try {
            for await (const chunk of stream) {
              if (chunk.type === 'content_block_delta' && chunk.delta.type === 'text_delta') {
                const text = chunk.delta.text
                fullContent += text
                
                // Send chunk to client
                const data = JSON.stringify({
                  type: 'content',
                  content: text,
                  fullContent: fullContent
                })
                controller.enqueue(encoder.encode(`data: ${data}\n\n`))
              }
              
              if (chunk.type === 'content_block_delta' && chunk.delta.type === 'tool_use_delta') {
                // Handle tool use streaming
                const data = JSON.stringify({
                  type: 'tool_use',
                  content: chunk.delta.partial_json || ''
                })
                controller.enqueue(encoder.encode(`data: ${data}\n\n`))
              }
              
              if (chunk.type === 'content_block_stop' && chunk.content_block.type === 'tool_use') {
                // Execute web search
                const toolUse = chunk.content_block
                if (toolUse.name === 'web_search') {
                  try {
                    const searchResults = await performWebSearch(toolUse.input.query)
                    const searchResponse = JSON.stringify({
                      type: 'search_results',
                      content: searchResults
                    })
                    controller.enqueue(encoder.encode(`data: ${searchResponse}\n\n`))
                  } catch (error) {
                    console.error('Web search failed:', error)
                  }
                }
              }
              
              if (chunk.type === 'message_stop') {
                // Send final message
                const data = JSON.stringify({
                  type: 'done',
                  message: {
                    role: 'assistant',
                    content: fullContent,
                    timestamp: new Date().toISOString(),
                  },
                  usage: {
                    input_tokens: 0,
                    output_tokens: 0,
                  }
                })
                controller.enqueue(encoder.encode(`data: ${data}\n\n`))
                controller.close()
                break
              }
              
              // Handle usage information
              if (chunk.type === 'message_delta' && chunk.usage) {
                // Usage info is available in message_delta
              }
            }
          } catch (error) {
            const errorData = JSON.stringify({
              type: 'error',
              error: error instanceof Error ? error.message : 'Streaming error'
            })
            controller.enqueue(encoder.encode(`data: ${errorData}\n\n`))
            controller.close()
          }
        }
      })

      return new Response(readable, {
        headers: {
          'Content-Type': 'text/event-stream',
          'Cache-Control': 'no-cache',
          'Connection': 'keep-alive',
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Headers': 'Content-Type',
        },
      })
    }

    // Non-streaming response (existing code) - also optimized for speed
    const response = await anthropic.messages.create({
      model: 'claude-3-5-haiku-20241022', // Faster model
      max_tokens: 300, // Shorter responses
      messages: anthropicMessages,
      system: "You are Claude Buddy, a helpful AI assistant for voice conversations with web search capabilities. Give brief, conversational responses (1-3 sentences max). Be direct and engaging. When you need current information, use web search.",
      tools: [
        {
          name: "web_search",
          description: "Search the web for current information, news, facts, or recent data",
          input_schema: {
            type: "object",
            properties: {
              query: {
                type: "string",
                description: "The search query"
              }
            },
            required: ["query"]
          }
        }
      ],
    })
    
    // Extract response content
    const responseContent = response.content
      .filter(block => block.type === 'text')
      .map(block => block.text)
      .join('')
    
    if (!responseContent) {
      throw new Error('No response content from Claude')
    }
    
    // Return successful response
    return NextResponse.json({
      message: {
        role: 'assistant',
        content: responseContent,
        timestamp: new Date().toISOString(),
      },
      usage: {
        input_tokens: response.usage.input_tokens,
        output_tokens: response.usage.output_tokens,
      },
    })
    
  } catch (error: any) {
    console.error('Chat API error:', error)
    
    // Handle specific error types
    if (error.status === 429) {
      return NextResponse.json(
        { error: 'API rate limit exceeded. Please try again later.' },
        { status: 429 }
      )
    }
    
    if (error.status === 401) {
      return NextResponse.json(
        { error: 'Invalid API key configuration.' },
        { status: 500 } // Don't expose auth details
      )
    }
    
    if (error.status === 400) {
      return NextResponse.json(
        { error: 'Invalid request format.' },
        { status: 400 }
      )
    }
    
    // Generic error response
    return NextResponse.json(
      { 
        error: env.NODE_ENV === 'development' 
          ? error.message 
          : 'An error occurred while processing your request.'
      },
      { status: 500 }
    )
  }
}

// Health check endpoint
export async function GET() {
  return NextResponse.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    hasApiKey: !!env.ANTHROPIC_API_KEY,
  })
}