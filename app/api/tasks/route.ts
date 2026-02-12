import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { verifyAuth } from '@/lib/auth'

/**
 * GET /api/tasks
 * Fetch all tasks for the authenticated user
 * Supports filtering by status and priority
 * 
 * Query parameters:
 * - status?: string (pending, completed, archived)
 * - priority?: string (low, medium, high)
 * - limit?: number (default: 50)
 * - offset?: number (default: 0)
 * 
 * Response:
 * - 200: Array of tasks with metadata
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
    const status = searchParams.get('status')
    const priority = searchParams.get('priority')
    const limit = parseInt(searchParams.get('limit') || '50')
    const offset = parseInt(searchParams.get('offset') || '0')

    // Build filter conditions
    const where: any = {
      userId,
    }

    if (status === 'pending') {
      where.isCompleted = false
    } else if (status === 'completed') {
      where.isCompleted = true
    } else if (status === 'archived') {
      where.isArchived = true
    }

    if (priority) {
      where.priority = priority
    }

    // Fetch tasks with pagination
    const tasks = await prisma.task.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      take: limit,
      skip: offset,
      select: {
        id: true,
        title: true,
        description: true,
        priority: true,
        isCompleted: true,
        isArchived: true,
        dueDate: true,
        createdAt: true,
        messageId: true,
      },
    })

    // Get total count for pagination
    const total = await prisma.task.count({ where })

    return NextResponse.json(
      {
        tasks,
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
    console.error('Get tasks error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

/**
 * POST /api/tasks
 * Create a new task
 * 
 * Request body:
 * - title: string (required)
 * - description?: string
 * - priority?: string (low, medium, high)
 * - dueDate?: ISO date string
 * - messageId?: string (link to source message)
 * 
 * Response:
 * - 201: Task created successfully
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
      title,
      description,
      priority = 'medium',
      dueDate,
      messageId,
    } = body

    // Validate required fields
    if (!title) {
      return NextResponse.json(
        { error: 'Title is required' },
        { status: 400 }
      )
    }

    // Create task
    const task = await prisma.task.create({
      data: {
        userId,
        title,
        description: description || null,
        priority,
        dueDate: dueDate ? new Date(dueDate) : null,
        messageId: messageId || null,
        isCompleted: false,
        isArchived: false,
      },
      select: {
        id: true,
        title: true,
        description: true,
        priority: true,
        dueDate: true,
        isCompleted: true,
        createdAt: true,
      },
    })

    return NextResponse.json(
      {
        message: 'Task created successfully',
        data: task,
      },
      { status: 201 }
    )
  } catch (error) {
    console.error('Create task error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
