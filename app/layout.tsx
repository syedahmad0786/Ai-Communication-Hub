import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { ThemeProvider } from '@/components/theme-provider'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: {
    default: 'AI Communication Hub - Unified Message Management',
    template: '%s | AI Communication Hub',
  },
  description: 'All-in-One AI Communication Hub: Aggregate messages from Gmail, Outlook, Slack, WhatsApp and more. AI-powered summarization, smart replies, and intelligent task management.',
  keywords: ['email aggregation', 'message management', 'AI assistant', 'productivity', 'communication'],
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://ai-communication-hub.vercel.app',
    siteName: 'AI Communication Hub',
    title: 'AI Communication Hub - Unified Message Management',
    description: 'Aggregate and manage all your messages with AI-powered insights',
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: 'AI Communication Hub',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'AI Communication Hub',
    description: 'Unified message management with AI-powered features',
    images: ['/og-image.png'],
  },
  robots: {
    index: true,
    follow: true,
  },
  icons: {
    icon: '/favicon.ico',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={inter.className}>
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          {children}
        </ThemeProvider>
      </body>
    </html>
  )
}
