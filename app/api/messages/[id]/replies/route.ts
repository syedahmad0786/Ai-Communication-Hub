import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { verifyAuth } from '@/lib/auth'

/**
 * GET /api/messages/[id]/replies
 * Fetch AI-suggested replies for a specific message
 * 
 * Response:
 * - 200: Array of suggested replies
 * - 401: Unauthorized
 * - 404: Message not found
 * - 500: Server error
 */
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // Verify authentication
    const userId = await verifyAuth(request)
    if (!userId) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const messageId = params.id

    // Verify message belongs to user
    const message = await prisma.message.findUnique({
      where: { id: messageId },
    })

    if (!message || message.userId !== userId) {
      return NextResponse.json(
        { error: 'Message not found' },
        { status: 404 }
      )
    }

    // Fetch suggested replies
    const replies = await prisma.suggestedReply.findMany({
      where: { messageId },
      select: {
        id: true,
        content: true,
        confidence: true,
        createdAt: true,
      },
      orderBy: { confidence: 'desc' },
    })

    return NextResponse.json(
      {
        replies,
      },
      { status: 200 }
    )
  } catch (error) {
    console.error('Get suggested replies error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

/**
 * POST /api/messages/[id]/replies
 * Create a new suggested reply for a message
 * (Typically called by AI agent after analyzing message)
 * 
 * Request body:
 * - content: string (the suggested reply text)
 * - confidence?: number (0-1, confidence score)
 * 
 * Response:
 * - 201: Suggested reply created successfully
 * - 400: Invalid input
 * - 401: Unauthorized
 * - 404: Message not found
 * - 500: Server error
 */
export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // Verify authentication
    const userId = await verifyAuth(request)
    if (!userId) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const messageId = params.id
    const body = await request.json()
    const { content, confidence = 0.8 } = body

    // Validate required fields
    if (!content) {
      return NextResponse.json(
        { error: 'Content is required' },
        { status: 400 }
      )
    }

    // Verify message belongs to user
    const message = await prisma.message.findUnique({
      where: { id: messageId },
    })

    if (!message || message.userId !== userId) {
      return NextResponse.json(
        { error: 'Message not found' },
        { status: 404 }
      )
    }

    // Create suggested reply
    const reply = await prisma.suggestedReply.create({
      data: {
        messageId,
        content,
        confidence: Math.min(Math.max(confidence, 0), 1), // Clamp between 0-1
      },
      select: {
        id: true,
        content: true,
        confidence: true,
        createdAt: true,
      },
    })

    return NextResponse.json(
      {
        message: 'Suggested reply created successfully',
        data: reply,
      },
      { status: 201 }
    )
  } catch (error) {
    console.error('Create suggested reply error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
