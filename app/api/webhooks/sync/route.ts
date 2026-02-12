import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import * as crypto from 'crypto'

/**
 * POST /api/webhooks/sync
 * Webhook endpoint for receiving messages from external platforms
 * Validates webhook signature and creates/updates messages in database
 * 
 * Request body:
 * - userId: string (user ID from JWT or account mapping)
 * - platform: string (gmail, outlook, slack, whatsapp, teams, telegram)
 * - messages: array of message objects
 *   - externalId: string (unique ID from platform)
 *   - subject: string
 *   - content: string
 *   - senderName: string
 *   - senderEmail: string
 *   - receivedAt: ISO date string
 *   - priority?: string (low, medium, high)
 * 
 * Headers:
 * - x-webhook-signature: HMAC-SHA256 signature for verification
 * 
 * Response:
 * - 200: Messages synced successfully
 * - 400: Invalid input or signature
 * - 401: Unauthorized
 * - 500: Server error
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { userId, platform, messages } = body

    // Validate required fields
    if (!userId || !platform || !Array.isArray(messages)) {
      return NextResponse.json(
        { error: 'Missing required fields: userId, platform, messages' },
        { status: 400 }
      )
    }

    // Verify webhook signature (optional but recommended)
    const signature = request.headers.get('x-webhook-signature')
    if (signature) {
      const secret = process.env.WEBHOOK_SECRET || 'default-webhook-secret'
      const hash = crypto
        .createHmac('sha256', secret)
        .update(JSON.stringify(body))
        .digest('hex')

      if (hash !== signature) {
        return NextResponse.json(
          { error: 'Invalid webhook signature' },
          { status: 401 }
        )
      }
    }

    // Verify user exists
    const user = await prisma.user.findUnique({
      where: { id: userId },
    })

    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      )
    }

    // Process messages
    let createdCount = 0
    let updatedCount = 0

    for (const msg of messages) {
      // Validate message fields
      if (!msg.externalId || !msg.subject || !msg.content || !msg.senderName || !msg.senderEmail) {
        console.warn('Skipping invalid message:', msg)
        continue
      }

      // Check if message already exists
      const existingMessage = await prisma.message.findFirst({
        where: {
          userId,
          platform,
          externalId: msg.externalId,
        },
      })

      if (existingMessage) {
        // Update existing message
        await prisma.message.update({
          where: { id: existingMessage.id },
          data: {
            subject: msg.subject,
            content: msg.content,
            senderName: msg.senderName,
            senderEmail: msg.senderEmail,
            priority: msg.priority || 'medium',
            receivedAt: new Date(msg.receivedAt),
          },
        })
        updatedCount++
      } else {
        // Create new message
        await prisma.message.create({
          data: {
            userId,
            platform,
            externalId: msg.externalId,
            subject: msg.subject,
            content: msg.content,
            senderName: msg.senderName,
            senderEmail: msg.senderEmail,
            priority: msg.priority || 'medium',
            receivedAt: new Date(msg.receivedAt),
            isRead: false,
            isArchived: false,
          },
        })
        createdCount++
      }
    }

    // Log sync event
    await prisma.syncLog.create({
      data: {
        userId,
        platform,
        messagesProcessed: messages.length,
        status: 'success',
      },
    })

    return NextResponse.json(
      {
        message: 'Messages synced successfully',
        created: createdCount,
        updated: updatedCount,
        total: messages.length,
      },
      { status: 200 }
    )
  } catch (error) {
    console.error('Webhook sync error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

/**
 * GET /api/webhooks/sync
 * Health check endpoint for webhook
 * 
 * Response:
 * - 200: Webhook is operational
 */
export async function GET() {
  return NextResponse.json(
    {
      status: 'operational',
      message: 'Webhook endpoint is ready to receive messages',
    },
    { status: 200 }
  )
}
