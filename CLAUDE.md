# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Claude Buddy is a voice-enabled AI assistant application that enables natural voice conversations with Claude AI through speech-to-text and text-to-speech functionality. The project aims to create a seamless voice conversation experience similar to ChatGPT's voice mode but specifically designed for Claude AI integration.

## Technology Stack

- **Frontend**: Next.js 15 with React
- **TypeScript**: Full TypeScript implementation planned
- **State Management**: Zustand (lightweight alternative to Redux)
- **Audio Processing**: Native Web APIs (MediaRecorder, Web Speech API)
- **AI Integration**: Anthropic Claude API
- **Deployment**: Vercel (configured for Next.js)

## Development Commands

```bash
# Development server
npm run dev

# Production build
npm run build

# Start production server
npm start

# Type checking
npm run type-check

# Linting
npm run lint

# Run tests
npm test

# Watch mode for tests
npm run test:watch
```

## Project Structure & Architecture

### Core Components (Planned)
- **Audio Input Service**: Microphone capture and processing
- **Speech Recognition Service**: Speech-to-text conversion using Web Speech API
- **Conversation Manager**: Handle chat history and context
- **Claude API Client**: Direct integration with Anthropic's API
- **Speech Synthesis Service**: Text-to-speech output
- **Audio Processing Engine**: Audio format handling and optimization

### Key Architectural Principles
- **Modular Design**: Clear separation between audio processing, AI communication, and UI
- **Privacy-First**: Local audio processing when possible, no permanent storage
- **Real-time Processing**: Low-latency audio input/output pipeline
- **Progressive Enhancement**: Graceful degradation when features unavailable

## Environment Variables

Copy `.env.example` to `.env` and configure:

```env
ANTHROPIC_API_KEY=your_claude_api_key_here
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_APP_NAME=Claude Buddy
VOICE_RECOGNITION_LANGUAGE=en-US
DEFAULT_SPEECH_RATE=1.0
MAX_REQUESTS_PER_MINUTE=60
MAX_RECORDING_DURATION=300
```

## Development Phases

### Phase 1: MVP
- Voice input (speech-to-text)
- Claude API integration
- Voice output (text-to-speech)
- Basic conversation interface

### Phase 2: Enhanced Experience
- Conversation history
- Multiple voice options
- Wake word detection
- Background processing

### Phase 3: Advanced Features
- Desktop integration
- Claude Code integration for voice coding
- Multi-language support
- Smart context retention

## Key Technical Considerations

### Audio Processing
- Use Web Audio API for low-latency processing
- Implement noise reduction and voice activity detection
- Support multiple audio input devices
- Handle different audio codecs and sample rates

### API Integration
- Rate limiting compliance with Anthropic API
- Context management for conversation continuity
- Error handling and retry logic
- Streaming support for long responses

### Performance Targets
- Response latency: < 2 seconds from voice input to audio output
- Recognition accuracy: > 95% for clear speech
- Cross-platform compatibility (Windows, macOS, Linux, mobile)

## Security & Privacy

### API Key Management
- Environment variables only (never client-side)
- Secure server-side API proxying
- No API keys in commits or logs

### Audio Data Protection
- Local processing when possible
- No permanent audio storage without consent
- GDPR compliance considerations
- HTTPS-only communication

## Future Platform Considerations

### Mobile Applications
- React Native for cross-platform mobile
- Native audio processing capabilities
- Offline functionality with local storage

### Desktop Applications  
- Electron wrapper for native experience
- System tray integration and global shortcuts
- Native file system access

### Browser Extension
- Content script injection for webpage integration
- Background service worker architecture
- Cross-origin permissions management

## Development Workflow

This project follows a dual-Claude development approach with Terminal Claude and Cursor Claude working collaboratively. The repository is isolated from other projects to prevent file interference.

Repository: https://github.com/mrmoe28/claude-buddy.git
Current Status: Planning & Architecture Phase (no implementation code yet)
Node.js Requirement: >= 18.0.0

## React Developer Tools Documentation

Source: https://react.dev/learn/react-developer-tools

### Key Features
- **Browser Extension**: Available for Chrome, Firefox, and Edge browsers
- **Component Inspection**: Inspect React components, edit props and state in real-time
- **Performance Analysis**: Identify performance bottlenecks with built-in profiler
- **Developer Panels**: Adds "Components" and "Profiler" tabs to browser dev tools

### Installation Options
1. **Browser Extension** (Recommended)
   - Install from browser-specific web stores
   - Automatically integrates with browser developer tools

2. **Standalone Package** (Safari/Alternative)
   - Install globally: `npm install -g react-devtools`
   - Run: `react-devtools` in terminal
   - Add connection script to HTML `<head>` section

### Mobile & React Native Support
- React Native DevTools provides identical debugging capabilities
- Supports native element highlighting and selection
- All browser features work identically on mobile platforms

### Debugging Techniques
- Real-time component state editing
- Props inspection and modification
- Component hierarchy navigation
- Performance profiling and optimization
- Cross-platform debugging consistency