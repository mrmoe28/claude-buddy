'use client'

import { Mic, MessageSquare, Volume2, Sparkles, Zap, Shield } from 'lucide-react'

export function ModernWelcome() {
  return (
    <div className="flex flex-col items-center justify-center h-full p-8 relative overflow-hidden">
      {/* Background gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-purple-500/5 via-blue-500/5 to-orange-500/5 dark:from-purple-600/10 dark:via-blue-600/10 dark:to-orange-600/10"></div>
      
      {/* Floating orbs */}
      <div className="absolute top-20 left-20 w-32 h-32 bg-gradient-to-br from-blue-400/20 to-purple-500/20 rounded-full blur-xl animate-pulse"></div>
      <div className="absolute bottom-32 right-24 w-24 h-24 bg-gradient-to-br from-orange-400/20 to-pink-500/20 rounded-full blur-xl animate-pulse delay-1000"></div>
      
      <div className="max-w-4xl mx-auto relative z-10">
        {/* Hero Section */}
        <div className="text-center mb-12">
          {/* Logo/Icon */}
          <div className="relative mb-8">
            <div className="w-28 h-28 bg-gradient-to-br from-orange-500 via-red-500 to-pink-600 rounded-full flex items-center justify-center mx-auto mb-6 shadow-2xl shadow-orange-500/25">
              <div className="w-24 h-24 bg-gradient-to-br from-orange-400 to-red-500 rounded-full flex items-center justify-center">
                <MessageSquare className="w-12 h-12 text-white" strokeWidth={1.5} />
              </div>
            </div>
            <div className="absolute -top-2 -right-2 w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-white" />
            </div>
          </div>
          
          {/* Main heading */}
          <h1 className="text-5xl font-bold bg-gradient-to-r from-gray-900 via-gray-800 to-gray-900 dark:from-white dark:via-gray-100 dark:to-white bg-clip-text text-transparent mb-4">
            Claude Buddy
          </h1>
          <div className="flex items-center justify-center gap-2 mb-6">
            <Zap className="w-5 h-5 text-orange-500" />
            <p className="text-xl text-gray-600 dark:text-gray-300 font-medium">
              Your Voice-Powered AI Assistant
            </p>
          </div>
          <p className="text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto leading-relaxed">
            Experience natural conversations with Claude through voice. Simply speak your thoughts and hear intelligent responses back.
          </p>
        </div>

        {/* Feature Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
          {/* Voice Input Feature */}
          <div className="group relative">
            <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 to-cyan-500/10 rounded-2xl blur-xl group-hover:blur-2xl transition-all duration-300"></div>
            <div className="relative bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border border-gray-200/50 dark:border-gray-700/50 rounded-2xl p-8 hover:bg-white/90 dark:hover:bg-gray-800/90 transition-all duration-300 group-hover:scale-105">
              <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-cyan-600 rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                <Mic className="w-8 h-8 text-white" strokeWidth={1.5} />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
                Natural Voice Input
              </h3>
              <p className="text-gray-600 dark:text-gray-300 leading-relaxed">
                Speak naturally and watch your words transform into text with advanced speech recognition technology.
              </p>
            </div>
          </div>

          {/* AI Conversation Feature */}
          <div className="group relative">
            <div className="absolute inset-0 bg-gradient-to-br from-purple-500/10 to-pink-500/10 rounded-2xl blur-xl group-hover:blur-2xl transition-all duration-300"></div>
            <div className="relative bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border border-gray-200/50 dark:border-gray-700/50 rounded-2xl p-8 hover:bg-white/90 dark:hover:bg-gray-800/90 transition-all duration-300 group-hover:scale-105">
              <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-pink-600 rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                <MessageSquare className="w-8 h-8 text-white" strokeWidth={1.5} />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
                Intelligent Conversations
              </h3>
              <p className="text-gray-600 dark:text-gray-300 leading-relaxed">
                Engage with Claude's advanced AI for thoughtful, contextual responses to any topic or question.
              </p>
            </div>
          </div>

          {/* Voice Output Feature */}
          <div className="group relative">
            <div className="absolute inset-0 bg-gradient-to-br from-orange-500/10 to-red-500/10 rounded-2xl blur-xl group-hover:blur-2xl transition-all duration-300"></div>
            <div className="relative bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border border-gray-200/50 dark:border-gray-700/50 rounded-2xl p-8 hover:bg-white/90 dark:hover:bg-gray-800/90 transition-all duration-300 group-hover:scale-105">
              <div className="w-16 h-16 bg-gradient-to-br from-orange-500 to-red-600 rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                <Volume2 className="w-8 h-8 text-white" strokeWidth={1.5} />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
                Expressive Voice Output
              </h3>
              <p className="text-gray-600 dark:text-gray-300 leading-relaxed">
                Listen to Claude's responses with natural, clear speech synthesis that brings conversations to life.
              </p>
            </div>
          </div>
        </div>

        {/* Call to Action */}
        <div className="text-center">
          <div className="inline-flex items-center gap-3 bg-gradient-to-r from-gray-100 to-gray-50 dark:from-gray-800 dark:to-gray-700 rounded-full px-6 py-3 border border-gray-200 dark:border-gray-600 mb-6">
            <Shield className="w-5 h-5 text-green-600 dark:text-green-400" />
            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
              Privacy-first • Secure • Local processing when possible
            </span>
          </div>
          
          <div className="flex items-center justify-center gap-2 text-gray-500 dark:text-gray-400">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
            <p className="text-sm font-medium">
              Ready to start • Click the microphone below to begin your conversation
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}