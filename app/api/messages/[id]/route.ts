import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { verifyAuth } from '@/lib/auth'

/**
 * GET /api/messages/[id]
 * Fetch a specific message by ID
 * 
 * Response:
 * - 200: Message details with related tasks and suggested replies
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

    // Fetch message with related data
    const message = await prisma.message.findUnique({
      where: { id: messageId },
      include: {
        tasks: {
          select: {
            id: true,
            title: true,
            isCompleted: true,
            priority: true,
          },
        },
        suggestedReplies: {
          select: {
            id: true,
            content: true,
            confidence: true,
          },
        },
      },
    })

    // Check if message exists and belongs to user
    if (!message || message.userId !== userId) {
      return NextResponse.json(
        { error: 'Message not found' },
        { status: 404 }
      )
    }

    // Mark as read
    await prisma.message.update({
      where: { id: messageId },
      data: { isRead: true },
    })

    return NextResponse.json(
      {
        message: {
          ...message,
          isRead: true,
        },
      },
      { status: 200 }
    )
  } catch (error) {
    console.error('Get message error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

/**
 * PATCH /api/messages/[id]
 * Update message properties (read status, archive, priority)
 * 
 * Request body:
 * - isRead?: boolean
 * - isArchived?: boolean
 * - priority?: string (low, medium, high)
 * 
 * Response:
 * - 200: Message updated successfully
 * - 401: Unauthorized
 * - 404: Message not found
 * - 500: Server error
 */
export async function PATCH(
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
    const { isRead, isArchived, priority } = body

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

    // Update message
    const updatedMessage = await prisma.message.update({
      where: { id: messageId },
      data: {
        ...(isRead !== undefined && { isRead }),
        ...(isArchived !== undefined && { isArchived }),
        ...(priority !== undefined && { priority }),
      },
      select: {
        id: true,
        isRead: true,
        isArchived: true,
        priority: true,
      },
    })

    return NextResponse.json(
      {
        message: 'Message updated successfully',
        data: updatedMessage,
      },
      { status: 200 }
    )
  } catch (error) {
    console.error('Update message error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

/**
 * DELETE /api/messages/[id]
 * Delete a message (soft delete - archive)
 * 
 * Response:
 * - 200: Message deleted successfully
 * - 401: Unauthorized
 * - 404: Message not found
 * - 500: Server error
 */
export async function DELETE(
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

    // Soft delete by archiving
    await prisma.message.update({
      where: { id: messageId },
      data: { isArchived: true },
    })

    return NextResponse.json(
      {
        message: 'Message deleted successfully',
      },
      { status: 200 }
    )
  } catch (error) {
    console.error('Delete message error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
