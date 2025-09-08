import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Claude Buddy - Voice AI Assistant',
  description: 'Voice-enabled AI assistant for natural conversations with Claude',
  keywords: ['AI', 'voice', 'Claude', 'assistant', 'speech-to-text'],
  icons: {
    icon: '/favicon.svg',
    shortcut: '/favicon.svg',
    apple: '/favicon.svg',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className="dark">
      <body className="text-gray-900 dark:text-white min-h-screen antialiased">
        {children}
      </body>
    </html>
  )
}