'use client'

import { ConversationInterface } from '@/components/conversation/ConversationInterface'
import { ModernHeader } from '@/components/ui/ModernHeader'

export default function Home() {
  return (
    <main className="flex flex-col h-screen bg-gradient-to-br from-gray-50 via-white to-gray-100 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <ModernHeader />
      <div className="flex-1 flex flex-col">
        <ConversationInterface />
      </div>
    </main>
  )
}