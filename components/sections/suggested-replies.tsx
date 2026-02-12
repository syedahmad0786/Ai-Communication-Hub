'use client'

import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Textarea } from '@/components/ui/textarea'
import { cn } from '@/lib/utils'
import {
  Sparkles,
  Copy,
  Send,
  ThumbsUp,
  ThumbsDown,
  RefreshCw,
  Edit2,
} from 'lucide-react'
import { useState } from 'react'

/**
 * Suggested Replies Component
 * AI-powered reply suggestions with:
 * - Context-aware generation
 * - Multiple reply options
 * - Tone customization
 * - One-click sending
 * - Feedback for self-learning
 */
interface SuggestedReply {
  id: string
  messageFrom: string
  messageSubject: string
  replies: {
    id: string
    text: string
    tone: 'professional' | 'friendly' | 'casual'
    confidence: number
  }[]
}

// Mock data for demonstration
const mockSuggestedReplies: SuggestedReply[] = [
  {
    id: '1',
    messageFrom: 'John Smith',
    messageSubject: 'Project Update - Q1 Goals',
    replies: [
      {
        id: '1a',
        text: 'Hi John,\n\nThank you for sharing the Q1 goals proposal. I\'ve reviewed the timeline and resource allocation. The goals are well-structured and achievable. I have a few suggestions for optimization that I\'ll share in a separate document.\n\nLooking forward to discussing this further.\n\nBest regards',
        tone: 'professional',
        confidence: 0.95,
      },
      {
        id: '1b',
        text: 'Thanks for the Q1 goals update! The proposal looks solid. I\'ll review the details and get back to you with feedback by end of week. Great work putting this together!',
        tone: 'friendly',
        confidence: 0.88,
      },
      {
        id: '1c',
        text: 'Got it, looks good! Will review and send feedback soon.',
        tone: 'casual',
        confidence: 0.82,
      },
    ],
  },
  {
    id: '2',
    messageFrom: 'Sarah Johnson',
    messageSubject: 'Meeting Notes - Product Strategy',
    replies: [
      {
        id: '2a',
        text: 'Hi Sarah,\n\nThank you for the comprehensive meeting notes. The action items are clear and well-prioritized. I\'ll ensure the design review is completed by Friday as discussed.\n\nI\'ll also coordinate with the stakeholders to gather their feedback by the deadline.\n\nBest regards',
        tone: 'professional',
        confidence: 0.93,
      },
      {
        id: '2b',
        text: 'Perfect summary! I\'ll get the design review done by Friday and start collecting stakeholder feedback. Thanks for organizing this!',
        tone: 'friendly',
        confidence: 0.90,
      },
    ],
  },
  {
    id: '3',
    messageFrom: 'Client Support',
    messageSubject: 'Feature Request - Export to PDF',
    replies: [
      {
        id: '3a',
        text: 'Thank you for the feature request. We\'ve added PDF export to our product roadmap. Based on our current priorities, we estimate this feature will be available in 2-3 weeks.\n\nWe appreciate your feedback and will keep you updated on the progress.\n\nBest regards',
        tone: 'professional',
        confidence: 0.91,
      },
      {
        id: '3b',
        text: 'Great suggestion! We\'re adding PDF export to our roadmap. Should be ready in about 2-3 weeks. Thanks for the request!',
        tone: 'friendly',
        confidence: 0.87,
      },
    ],
  },
]

const toneConfig = {
  professional: { label: 'Professional', color: 'bg-blue-100 text-blue-700' },
  friendly: { label: 'Friendly', color: 'bg-green-100 text-green-700' },
  casual: { label: 'Casual', color: 'bg-purple-100 text-purple-700' },
}

export function SuggestedReplies() {
  const [replies, setReplies] = useState<SuggestedReply[]>(mockSuggestedReplies)
  const [selectedReply, setSelectedReply] = useState<string | null>(null)
  const [editingText, setEditingText] = useState<string>('')
  const [feedback, setFeedback] = useState<Map<string, 'helpful' | 'unhelpful'>>(new Map())

  // Get selected reply text
  const getSelectedReplyText = () => {
    if (!selectedReply) return ''
    const [replyId, replyOptionId] = selectedReply.split('-')
    const reply = replies.find(r => r.id === replyId)
    if (!reply) return ''
    const option = reply.replies.find(r => r.id === replyOptionId)
    return option?.text || ''
  }

  // Handle reply selection
  const handleSelectReply = (replyId: string, optionId: string) => {
    const fullId = `${replyId}-${optionId}`
    setSelectedReply(fullId)
    setEditingText(getSelectedReplyText())
  }

  // Handle feedback
  const handleFeedback = (replyId: string, helpful: boolean) => {
    const newFeedback = new Map(feedback)
    newFeedback.set(replyId, helpful ? 'helpful' : 'unhelpful')
    setFeedback(newFeedback)
  }

  // Copy to clipboard
  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text)
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Suggested Replies List */}
      <div className="lg:col-span-2 space-y-4">
        <h2 className="text-lg font-semibold">AI-Suggested Replies</h2>
        
        {replies.length === 0 ? (
          <Card className="p-8 text-center">
            <Sparkles className="h-12 w-12 mx-auto text-muted-foreground mb-4 opacity-50" />
            <p className="text-muted-foreground">No pending replies</p>
          </Card>
        ) : (
          replies.map((reply) => (
            <Card key={reply.id} className="p-4 space-y-4">
              {/* Message Header */}
              <div className="border-b pb-3">
                <p className="font-semibold text-sm">{reply.messageFrom}</p>
                <p className="text-sm text-muted-foreground">{reply.messageSubject}</p>
              </div>

              {/* Reply Options */}
              <div className="space-y-3">
                {reply.replies.map((option) => {
                  const isSelected = selectedReply === `${reply.id}-${option.id}`
                  const isFeedback = feedback.has(`${reply.id}-${option.id}`)
                  const feedbackValue = feedback.get(`${reply.id}-${option.id}`)

                  return (
                    <div
                      key={option.id}
                      className={cn(
                        'p-3 rounded-lg border-2 cursor-pointer transition-all',
                        isSelected
                          ? 'border-primary bg-primary/5'
                          : 'border-border hover:border-primary/50'
                      )}
                      onClick={() => handleSelectReply(reply.id, option.id)}
                    >
                      {/* Reply Text */}
                      <p className="text-sm mb-2 whitespace-pre-wrap line-clamp-3">
                        {option.text}
                      </p>

                      {/* Metadata */}
                      <div className="flex items-center justify-between">
                        <div className="flex gap-2">
                          <Badge className={toneConfig[option.tone].color}>
                            {toneConfig[option.tone].label}
                          </Badge>
                          <Badge variant="outline">
                            {Math.round(option.confidence * 100)}% match
                          </Badge>
                        </div>

                        {/* Feedback Buttons */}
                        <div className="flex gap-1">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation()
                              handleFeedback(`${reply.id}-${option.id}`, true)
                            }}
                            className={cn(
                              'h-7 w-7 p-0',
                              feedbackValue === 'helpful' && 'bg-green-100 text-green-700'
                            )}
                          >
                            <ThumbsUp className="h-3 w-3" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation()
                              handleFeedback(`${reply.id}-${option.id}`, false)
                            }}
                            className={cn(
                              'h-7 w-7 p-0',
                              feedbackValue === 'unhelpful' && 'bg-red-100 text-red-700'
                            )}
                          >
                            <ThumbsDown className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            </Card>
          ))
        )}
      </div>

      {/* Reply Editor */}
      <div className="space-y-4">
        <h2 className="text-lg font-semibold">Reply Editor</h2>
        
        {selectedReply ? (
          <Card className="p-4 space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Your Reply</label>
              <Textarea
                value={editingText}
                onChange={(e) => setEditingText(e.target.value)}
                placeholder="Edit your reply here..."
                className="min-h-[200px] resize-none"
              />
            </div>

            {/* Actions */}
            <div className="space-y-2">
              <Button
                className="w-full gap-2"
                onClick={() => copyToClipboard(editingText)}
              >
                <Copy className="h-4 w-4" />
                Copy
              </Button>
              <Button
                variant="outline"
                className="w-full gap-2"
              >
                <RefreshCw className="h-4 w-4" />
                Regenerate
              </Button>
              <Button
                className="w-full gap-2 bg-green-600 hover:bg-green-700"
              >
                <Send className="h-4 w-4" />
                Send Reply
              </Button>
            </div>

            {/* Tips */}
            <div className="bg-blue-50 dark:bg-blue-950/30 p-3 rounded border border-blue-200 dark:border-blue-800">
              <p className="text-xs text-blue-900 dark:text-blue-100">
                <span className="font-semibold">💡 Tip:</span> Edit the reply to match your style, then send directly from your email client.
              </p>
            </div>
          </Card>
        ) : (
          <Card className="p-8 text-center">
            <Edit2 className="h-12 w-12 mx-auto text-muted-foreground mb-4 opacity-50" />
            <p className="text-sm text-muted-foreground">
              Select a reply option to edit and send
            </p>
          </Card>
        )}
      </div>
    </div>
  )
}
