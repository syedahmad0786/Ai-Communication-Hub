'use client'

import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import {
  Mail,
  MessageSquare,
  Smartphone,
  Archive,
  Trash2,
  Star,
  MoreVertical,
} from 'lucide-react'
import { useState } from 'react'

/**
 * Message List Component
 * Displays aggregated messages from multiple platforms:
 * - Gmail
 * - Outlook
 * - Slack
 * - WhatsApp
 * - Other platforms
 * 
 * Features:
 * - AI-powered summarization
 * - Priority scoring
 * - Platform indicators
 * - Quick actions (archive, delete, star)
 */
interface Message {
  id: string
  from: string
  subject: string
  preview: string
  summary: string
  platform: 'gmail' | 'outlook' | 'slack' | 'whatsapp' | 'teams'
  priority: 'high' | 'medium' | 'low'
  timestamp: string
  unread: boolean
  starred: boolean
}

interface MessageListProps {
  selectedId: string | null
  onSelectMessage: (id: string) => void
}

// Mock data for demonstration
const mockMessages: Message[] = [
  {
    id: '1',
    from: 'John Smith',
    subject: 'Project Update - Q1 Goals',
    preview: 'Hi, I wanted to follow up on the Q1 goals we discussed...',
    summary: 'John is following up on Q1 goals discussion. Needs feedback on timeline and resource allocation.',
    platform: 'gmail',
    priority: 'high',
    timestamp: '2 hours ago',
    unread: true,
    starred: false,
  },
  {
    id: '2',
    from: 'Sarah Johnson',
    subject: 'Meeting Notes - Product Strategy',
    preview: 'Thanks for the great discussion today. Here are the key points...',
    summary: 'Meeting summary with action items: design review by Friday, stakeholder feedback needed.',
    platform: 'outlook',
    priority: 'high',
    timestamp: '4 hours ago',
    unread: true,
    starred: true,
  },
  {
    id: '3',
    from: 'Team Channel',
    subject: 'Daily Standup',
    preview: '@channel Daily standup: What did you accomplish yesterday?',
    summary: 'Daily standup reminder. Team members sharing progress updates.',
    platform: 'slack',
    priority: 'medium',
    timestamp: '6 hours ago',
    unread: false,
    starred: false,
  },
  {
    id: '4',
    from: 'Client Support',
    subject: 'Feature Request - Export to PDF',
    preview: 'We have a client requesting the ability to export reports...',
    summary: 'Client feature request for PDF export functionality. Medium priority, estimated 2-3 days.',
    platform: 'gmail',
    priority: 'medium',
    timestamp: '1 day ago',
    unread: false,
    starred: false,
  },
  {
    id: '5',
    from: 'Marketing Team',
    subject: 'Campaign Performance Report',
    preview: 'Here are the latest metrics for our Q1 campaign...',
    summary: 'Campaign metrics: 15% increase in engagement, 8% CTR, $2.5K revenue generated.',
    platform: 'slack',
    priority: 'low',
    timestamp: '2 days ago',
    unread: false,
    starred: false,
  },
]

const platformConfig = {
  gmail: { label: 'Gmail', color: 'bg-red-100 text-red-700' },
  outlook: { label: 'Outlook', color: 'bg-blue-100 text-blue-700' },
  slack: { label: 'Slack', color: 'bg-purple-100 text-purple-700' },
  whatsapp: { label: 'WhatsApp', color: 'bg-green-100 text-green-700' },
  teams: { label: 'Teams', color: 'bg-cyan-100 text-cyan-700' },
}

const priorityConfig = {
  high: { label: 'High', color: 'bg-red-100 text-red-700' },
  medium: { label: 'Medium', color: 'bg-yellow-100 text-yellow-700' },
  low: { label: 'Low', color: 'bg-green-100 text-green-700' },
}

export function MessageList({ selectedId, onSelectMessage }: MessageListProps) {
  const [messages, setMessages] = useState<Message[]>(mockMessages)
  const [starredMessages, setStarredMessages] = useState<Set<string>>(
    new Set(mockMessages.filter(m => m.starred).map(m => m.id))
  )

  // Toggle star status
  const toggleStar = (id: string, e: React.MouseEvent) => {
    e.stopPropagation()
    const newStarred = new Set(starredMessages)
    if (newStarred.has(id)) {
      newStarred.delete(id)
    } else {
      newStarred.add(id)
    }
    setStarredMessages(newStarred)
  }

  // Archive message
  const archiveMessage = (id: string, e: React.MouseEvent) => {
    e.stopPropagation()
    setMessages(messages.filter(m => m.id !== id))
  }

  return (
    <div className="space-y-2">
      {messages.length === 0 ? (
        <Card className="p-8 text-center">
          <Mail className="h-12 w-12 mx-auto text-muted-foreground mb-4 opacity-50" />
          <p className="text-muted-foreground">No messages to display</p>
        </Card>
      ) : (
        messages.map((message) => (
          <Card
            key={message.id}
            className={cn(
              'p-4 cursor-pointer transition-all hover:shadow-md',
              selectedId === message.id && 'ring-2 ring-primary',
              message.unread && 'bg-accent/50'
            )}
            onClick={() => onSelectMessage(message.id)}
          >
            <div className="flex gap-4">
              {/* Avatar */}
              <div className="h-10 w-10 rounded-full bg-gradient-to-br from-blue-400 to-purple-500 flex-shrink-0 flex items-center justify-center text-white font-semibold text-sm">
                {message.from.charAt(0)}
              </div>

              {/* Content */}
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2 mb-1">
                  <div className="flex-1 min-w-0">
                    <p className={cn(
                      'font-semibold text-sm',
                      message.unread && 'font-bold'
                    )}>
                      {message.from}
                    </p>
                    <p className={cn(
                      'text-sm truncate',
                      message.unread ? 'font-semibold' : 'text-muted-foreground'
                    )}>
                      {message.subject}
                    </p>
                  </div>
                  <span className="text-xs text-muted-foreground flex-shrink-0">
                    {message.timestamp}
                  </span>
                </div>

                {/* Preview */}
                <p className="text-sm text-muted-foreground line-clamp-1 mb-2">
                  {message.preview}
                </p>

                {/* AI Summary */}
                <div className="bg-blue-50 dark:bg-blue-950/30 p-2 rounded mb-2 border border-blue-200 dark:border-blue-800">
                  <p className="text-xs text-blue-900 dark:text-blue-100">
                    <span className="font-semibold">AI Summary:</span> {message.summary}
                  </p>
                </div>

                {/* Badges and Actions */}
                <div className="flex items-center justify-between">
                  <div className="flex gap-2 flex-wrap">
                    <Badge className={platformConfig[message.platform].color}>
                      {platformConfig[message.platform].label}
                    </Badge>
                    <Badge className={priorityConfig[message.priority].color}>
                      {priorityConfig[message.priority].label}
                    </Badge>
                  </div>

                  {/* Quick Actions */}
                  <div className="flex gap-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={(e) => toggleStar(message.id, e)}
                      className="h-8 w-8 p-0"
                    >
                      <Star
                        className={cn(
                          'h-4 w-4',
                          starredMessages.has(message.id) && 'fill-yellow-400 text-yellow-400'
                        )}
                      />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={(e) => archiveMessage(message.id, e)}
                      className="h-8 w-8 p-0"
                    >
                      <Archive className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </Card>
        ))
      )}
    </div>
  )
}
