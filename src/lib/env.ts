// Environment variable validation and type-safe access
// This ensures we catch missing env vars at startup instead of runtime

interface AppEnvironment {
  ANTHROPIC_API_KEY: string | undefined
  OPENAI_API_KEY: string | undefined
  NODE_ENV: string
  NEXT_PUBLIC_APP_URL: string
  NEXT_PUBLIC_APP_NAME: string
  VOICE_RECOGNITION_LANGUAGE: string
  DEFAULT_SPEECH_RATE: number
  DEFAULT_SPEECH_PITCH: number
  MAX_REQUESTS_PER_MINUTE: number
  MAX_CONVERSATION_LENGTH: number
  MAX_RECORDING_DURATION: number
  AUDIO_SAMPLE_RATE: number
  DATABASE_URL: string | undefined
}

function getEnvValue(key: string, defaultValue?: string): string {
  const value = process.env[key] || defaultValue
  if (!value) {
    throw new Error(`Missing required environment variable: ${key}`)
  }
  return value
}

function getEnvNumber(key: string, defaultValue: number): number {
  const value = process.env[key]
  if (!value) return defaultValue
  const num = parseInt(value, 10)
  if (isNaN(num)) {
    throw new Error(`Environment variable ${key} must be a valid number`)
  }
  return num
}

function getEnvFloat(key: string, defaultValue: number): number {
  const value = process.env[key]
  if (!value) return defaultValue
  const num = parseFloat(value)
  if (isNaN(num)) {
    throw new Error(`Environment variable ${key} must be a valid number`)
  }
  return num
}

// Validate and parse all environment variables
export const env: AppEnvironment = {
  ANTHROPIC_API_KEY: process.env.ANTHROPIC_API_KEY, // Can be undefined for dev
  OPENAI_API_KEY: process.env.NEXT_PUBLIC_OPENAI_API_KEY || process.env.OPENAI_API_KEY, // Can be undefined for dev
  NODE_ENV: getEnvValue('NODE_ENV', 'development'),
  NEXT_PUBLIC_APP_URL: getEnvValue('NEXT_PUBLIC_APP_URL', 'http://localhost:3000'),
  NEXT_PUBLIC_APP_NAME: getEnvValue('NEXT_PUBLIC_APP_NAME', 'Claude Buddy'),
  VOICE_RECOGNITION_LANGUAGE: getEnvValue('VOICE_RECOGNITION_LANGUAGE', 'en-US'),
  DEFAULT_SPEECH_RATE: getEnvFloat('DEFAULT_SPEECH_RATE', 1.0),
  DEFAULT_SPEECH_PITCH: getEnvFloat('DEFAULT_SPEECH_PITCH', 1.0),
  MAX_REQUESTS_PER_MINUTE: getEnvNumber('MAX_REQUESTS_PER_MINUTE', 60),
  MAX_CONVERSATION_LENGTH: getEnvNumber('MAX_CONVERSATION_LENGTH', 50),
  MAX_RECORDING_DURATION: getEnvNumber('MAX_RECORDING_DURATION', 300),
  AUDIO_SAMPLE_RATE: getEnvNumber('AUDIO_SAMPLE_RATE', 44100),
  DATABASE_URL: process.env.DATABASE_URL, // Optional - for future database integration
}

// Helper functions
export const isProduction = env.NODE_ENV === 'production'
export const isDevelopment = env.NODE_ENV === 'development'

// Validate critical environment variables
export function validateEnvironment() {
  if (isProduction && !env.ANTHROPIC_API_KEY) {
    throw new Error('ANTHROPIC_API_KEY is required in production')
  }
}

// Call validation on module load
validateEnvironment()