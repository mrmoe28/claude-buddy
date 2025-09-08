# 🎤 Claude Buddy - Voice-Enabled AI Assistant

An innovative voice-to-text and text-to-speech application that enables natural conversations with Claude AI, making AI interactions more accessible and intuitive.

## 🌟 Project Vision

Claude Buddy transforms the traditional text-based AI interaction into a seamless voice conversation experience, similar to ChatGPT's voice mode but specifically designed for Claude AI integration.

## 🎯 Core Features

### Phase 1: MVP (Minimum Viable Product) ✅ IMPLEMENTED
- [x] **Voice Input**: Real-time speech-to-text conversion using Web Speech API
- [x] **Claude Integration**: Direct API connection to Anthropic's Claude with streaming support
- [x] **Voice Output**: Text-to-speech for Claude's responses (both browser TTS and OpenAI TTS)
- [x] **Simple UI**: Clean, minimal interface for voice interactions with modern design
- [x] **Audio Controls**: Start/stop recording, volume control, voice activity detection
- [x] **Web Search Integration**: Claude can search the web and display organized results with clickable links
- [x] **Streaming Responses**: Real-time text streaming with concurrent text-to-speech

### Phase 2: Enhanced Experience
- [ ] **Conversation History**: Save and replay past conversations
- [ ] **Multiple Voice Options**: Different TTS voices and speeds
- [ ] **Wake Word Detection**: "Hey Claude" activation
- [ ] **Background Processing**: Continue conversations while multitasking
- [ ] **Export Options**: Save conversations as text or audio

### Phase 3: Advanced Features
- [ ] **Desktop Integration**: System-wide shortcuts and commands
- [ ] **Claude Code Integration**: Seamless coding assistance with voice
- [ ] **Custom Personalities**: Different Claude interaction styles
- [ ] **Multi-language Support**: Voice input/output in multiple languages
- [ ] **Smart Context**: Remember context across sessions

## 🛠 Technology Stack

### Current Implementation 
- **Frontend**: Next.js 15 with React 19 and App Router
- **TypeScript**: Full type safety throughout the application
- **State Management**: Zustand for lightweight state management
- **UI Components**: Tailwind CSS with custom components
- **Audio Processing**: Web APIs (MediaRecorder, Web Speech API)

### Core Technologies
- **Speech Recognition**: Web Speech API with voice activity detection
- **Text-to-Speech**: Web Speech API + OpenAI TTS integration
- **Claude API**: Anthropic's Claude 3.5 Haiku with streaming responses
- **Web Search**: Brave Search API with fallback to Google
- **Audio Processing**: MediaRecorder API with real-time audio analysis
- **Voice Activity Detection**: Custom VAD implementation for hands-free operation

### Potential Architecture
```
┌─────────────────┐    ┌──────────────────┐    ┌─────────────────┐
│   Voice Input   │ -> │   Claude Buddy   │ -> │  Voice Output   │
│   (Microphone)  │    │   (Processing)   │    │   (Speakers)    │
└─────────────────┘    └──────────────────┘    └─────────────────┘
                              |
                              v
                       ┌──────────────────┐
                       │   Claude API     │
                       │   (Anthropic)    │
                       └──────────────────┘
```

## 🚀 Development Roadmap

### Week 1: Project Setup & Planning
- [x] Create GitHub repository
- [ ] Set up development environment
- [ ] Choose technology stack (Web vs Desktop vs Mobile)
- [ ] Create project architecture documentation
- [ ] Set up basic UI mockups

### Week 2: Core Voice Functionality
- [ ] Implement speech-to-text input
- [ ] Create basic recording interface
- [ ] Add audio visualization during recording
- [ ] Test voice recognition accuracy
- [ ] Handle different audio input devices

### Week 3: Claude API Integration
- [ ] Set up Anthropic API credentials
- [ ] Create Claude API wrapper
- [ ] Implement conversation flow
- [ ] Add error handling for API failures
- [ ] Test response parsing and formatting

### Week 4: Text-to-Speech Output
- [ ] Implement text-to-speech conversion
- [ ] Add voice selection options
- [ ] Control speech rate and volume
- [ ] Handle long responses (chunking)
- [ ] Test audio output quality

### Week 5: UI/UX Polish
- [ ] Design intuitive conversation interface
- [ ] Add loading states and feedback
- [ ] Implement conversation history
- [ ] Create settings panel
- [ ] Add accessibility features

### Week 6: Testing & Deployment
- [ ] Cross-browser/platform testing
- [ ] Performance optimization
- [ ] Security audit (API key handling)
- [ ] Create deployment pipeline
- [ ] User acceptance testing

## 💡 Technical Considerations

### Voice Recognition Challenges
- **Accuracy**: Handle different accents and speaking styles
- **Noise Filtering**: Background noise cancellation
- **Language Detection**: Auto-detect user's language
- **Privacy**: Process voice data securely

### Claude API Integration
- **Rate Limiting**: Handle API quotas and delays
- **Context Management**: Maintain conversation context
- **Response Streaming**: Handle long responses efficiently
- **Error Handling**: Graceful degradation for API issues

### Audio Output Optimization
- **Latency**: Minimize delay between request and response
- **Quality**: Ensure clear, natural-sounding speech
- **Interruption**: Allow users to interrupt responses
- **Buffering**: Smooth audio playback

## 🔧 Development Setup

### Prerequisites
```bash
# Node.js (v18+)
node --version

# npm or yarn
npm --version

# Git
git --version
```

### Quick Start
```bash
# Clone repository
git clone https://github.com/mrmoe28/claude-buddy.git
cd claude-buddy

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env
# Add your Anthropic API key to .env

# Start development server
npm run dev
```

### Environment Variables
```env
# Required
ANTHROPIC_API_KEY=your_claude_api_key_here

# Optional - Web Search
BRAVE_SEARCH_API_KEY=your_brave_api_key_here

# App Configuration
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_APP_NAME=Claude Buddy

# Voice Settings
VOICE_RECOGNITION_LANGUAGE=en-US
DEFAULT_SPEECH_RATE=1.0
DEFAULT_SPEECH_PITCH=1.0

# API Configuration
MAX_REQUESTS_PER_MINUTE=60
MAX_CONVERSATION_LENGTH=50
MAX_RECORDING_DURATION=300
AUDIO_SAMPLE_RATE=44100
```

## 🎨 Design Inspiration

### User Interface Concepts
- **Minimalist Design**: Clean, distraction-free interface
- **Voice Visualization**: Animated waveforms during recording/playback
- **Conversation Bubbles**: ChatGPT-style message display
- **Dark/Light Mode**: User preference theming
- **Accessibility**: Screen reader compatibility, keyboard navigation

### User Experience Flow
1. **Welcome Screen**: Introduction and setup
2. **Permission Request**: Microphone access
3. **Voice Test**: Calibrate audio input/output
4. **Conversation**: Main interaction interface
5. **Settings**: Customize voice, speed, preferences

## 🔐 Privacy & Security

### Data Handling
- **Local Processing**: Voice recognition happens client-side when possible
- **API Security**: Secure Anthropic API key storage
- **No Recording Storage**: Audio not saved unless explicitly requested
- **GDPR Compliance**: User data protection standards

### Security Measures
- **API Key Protection**: Environment variables, no client-side exposure
- **Rate Limiting**: Prevent API abuse
- **Input Validation**: Sanitize all user inputs
- **HTTPS Only**: Secure communication protocols

## 🤝 Contributing

We welcome contributions! Here's how to get started:

1. **Fork the repository**
2. **Create a feature branch**: `git checkout -b feature/amazing-feature`
3. **Commit changes**: `git commit -m 'feat: add amazing feature'`
4. **Push to branch**: `git push origin feature/amazing-feature`
5. **Open a Pull Request**

### Development Guidelines
- Follow conventional commit messages
- Add tests for new features
- Update documentation for API changes
- Ensure accessibility compliance
- Test across multiple browsers/platforms

## 📖 Documentation

### API Reference
- [Claude API Documentation](https://docs.anthropic.com/claude/reference/)
- [Web Speech API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Speech_API)
- [MediaRecorder API](https://developer.mozilla.org/en-US/docs/Web/API/MediaRecorder)

### Tutorials
- [ ] Getting Started Guide
- [ ] Voice Configuration Tutorial
- [ ] Custom Integration Examples
- [ ] Troubleshooting Common Issues

## 🎯 Success Metrics

### User Experience Goals
- **Response Latency**: < 2 seconds from voice input to audio output
- **Recognition Accuracy**: > 95% for clear speech
- **User Satisfaction**: Natural, conversational experience
- **Accessibility**: Full screen reader and keyboard support

### Technical Goals
- **Cross-Platform**: Works on Windows, macOS, Linux, mobile
- **Performance**: Smooth 60fps UI, minimal CPU usage
- **Reliability**: 99.9% uptime, graceful error handling
- **Scalability**: Support multiple concurrent conversations

## 🔮 Future Enhancements

### Advanced Features
- **Multi-modal Input**: Combine voice with text and images
- **Context Awareness**: Remember user preferences and history
- **Integration Hub**: Connect with other tools and services
- **Team Collaboration**: Shared conversations and workflows

### Platform Extensions
- **Browser Extension**: Voice access from any webpage
- **Mobile Widget**: Quick access floating button
- **Smart Home Integration**: Alexa/Google Home compatibility
- **IDE Plugins**: Voice coding assistance

## 📝 Development Notes

### Current Status
- **Repository**: Created and actively developed
- **Implementation Phase**: MVP completed with advanced features
- **Working Application**: Full voice conversation capabilities with web search
- **Next Steps**: Enhanced features and mobile optimization

### Decision Log
- **Separation Confirmed**: Claude Buddy isolated from PermitAgent project
- **Repository Location**: `/Users/ekodevapps/Documents/claude-buddy/`
- **Naming**: "Claude Buddy" confirmed as project name

### Team Coordination
- **Dual-Claude Workflow**: Terminal Claude + Cursor Claude collaboration
- **Project Isolation**: No file interference with other projects
- **GitHub Integration**: Repository ready for collaborative development

---

## 🚀 Ready to Start Building!

This project represents an exciting opportunity to make AI more accessible through natural voice interactions. Tomorrow morning, we'll begin the implementation phase, starting with technology selection and basic voice input/output functionality.

**Let's make AI conversations as natural as talking to a friend!** 🎤✨

---

## 🎉 Latest Features (September 8, 2025)

### 🔍 Web Search Integration
- **Smart Search**: Claude can now search the web for current information
- **Organized Results**: Search results displayed with clickable links and descriptions
- **Fallback Support**: Graceful fallback to Google search when Brave API unavailable
- **Visual Design**: Clean, organized search result cards in chat bubbles

### 🛡️ Stability Improvements
- **Error Handling**: Added safety checks for streaming API responses
- **Runtime Protection**: Fixed "Cannot read properties of undefined" errors
- **Robust Validation**: Improved chunk validation in streaming responses

---

*Last Updated: September 8, 2025*  
*Project Status: MVP Complete - Active Development*  
*Repository: https://github.com/mrmoe28/claude-buddy.git*