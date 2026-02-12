import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { verifyAuth } from '@/lib/auth'

/**
 * GET /api/messages
 * Fetch all messages for the authenticated user
 * Supports filtering by platform, status, and search query
 * 
 * Query parameters:
 * - platform?: string (gmail, outlook, slack, whatsapp, teams, telegram)
 * - status?: string (unread, read, archived)
 * - search?: string (search in message content)
 * - limit?: number (default: 50)
 * - offset?: number (default: 0)
 * 
 * Response:
 * - 200: Array of messages with metadata
 * - 401: Unauthorized
 * - 500: Server error
 */
export async function GET(request: NextRequest) {
  try {
    // Verify authentication
    const userId = await verifyAuth(request)
    if (!userId) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    // Get query parameters
    const { searchParams } = new URL(request.url)
    const platform = searchParams.get('platform')
    const status = searchParams.get('status')
    const search = searchParams.get('search')
    const limit = parseInt(searchParams.get('limit') || '50')
    const offset = parseInt(searchParams.get('offset') || '0')

    // Build filter conditions
    const where: any = {
      userId,
    }

    if (platform) {
      where.platform = platform
    }

    if (status === 'unread') {
      where.isRead = false
    } else if (status === 'read') {
      where.isRead = true
    } else if (status === 'archived') {
      where.isArchived = true
    }

    if (search) {
      where.OR = [
        { subject: { contains: search, mode: 'insensitive' } },
        { content: { contains: search, mode: 'insensitive' } },
        { senderName: { contains: search, mode: 'insensitive' } },
        { senderEmail: { contains: search, mode: 'insensitive' } },
      ]
    }

    // Fetch messages with pagination
    const messages = await prisma.message.findMany({
      where,
      orderBy: { receivedAt: 'desc' },
      take: limit,
      skip: offset,
      select: {
        id: true,
        platform: true,
        subject: true,
        content: true,
        senderName: true,
        senderEmail: true,
        isRead: true,
        isArchived: true,
        receivedAt: true,
        aiSummary: true,
        priority: true,
      },
    })

    // Get total count for pagination
    const total = await prisma.message.count({ where })

    return NextResponse.json(
      {
        messages,
        pagination: {
          total,
          limit,
          offset,
          hasMore: offset + limit < total,
        },
      },
      { status: 200 }
    )
  } catch (error) {
    console.error('Get messages error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

/**
 * POST /api/messages
 * Create a new message (for testing or manual entry)
 * 
 * Request body:
 * - platform: string (gmail, outlook, slack, etc.)
 * - subject: string
 * - content: string
 * - senderName: string
 * - senderEmail: string
 * - priority?: string (low, medium, high)
 * 
 * Response:
 * - 201: Message created successfully
 * - 400: Invalid input
 * - 401: Unauthorized
 * - 500: Server error
 */
export async function POST(request: NextRequest) {
  try {
    // Verify authentication
    const userId = await verifyAuth(request)
    if (!userId) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const body = await request.json()
    const {
      platform,
      subject,
      content,
      senderName,
      senderEmail,
      priority = 'medium',
    } = body

    // Validate required fields
    if (!platform || !subject || !content || !senderName || !senderEmail) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    // Create message
    const message = await prisma.message.create({
      data: {
        userId,
        platform,
        subject,
        content,
        senderName,
        senderEmail,
        priority,
        receivedAt: new Date(),
        isRead: false,
        isArchived: false,
      },
      select: {
        id: true,
        platform: true,
        subject: true,
        content: true,
        senderName: true,
        senderEmail: true,
        priority: true,
        receivedAt: true,
      },
    })

    return NextResponse.json(
      {
        message: 'Message created successfully',
        data: message,
      },
      { status: 201 }
    )
  } catch (error) {
    console.error('Create message error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
