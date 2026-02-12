import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { verifyAuth } from '@/lib/auth'

/**
 * GET /api/tasks/[id]
 * Fetch a specific task by ID
 * 
 * Response:
 * - 200: Task details with related message
 * - 401: Unauthorized
 * - 404: Task not found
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

    const taskId = params.id

    // Fetch task with related message
    const task = await prisma.task.findUnique({
      where: { id: taskId },
      include: {
        message: {
          select: {
            id: true,
            subject: true,
            senderName: true,
            platform: true,
          },
        },
      },
    })

    // Check if task exists and belongs to user
    if (!task || task.userId !== userId) {
      return NextResponse.json(
        { error: 'Task not found' },
        { status: 404 }
      )
    }

    return NextResponse.json(
      {
        task,
      },
      { status: 200 }
    )
  } catch (error) {
    console.error('Get task error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

/**
 * PATCH /api/tasks/[id]
 * Update task properties
 * 
 * Request body:
 * - title?: string
 * - description?: string
 * - priority?: string (low, medium, high)
 * - isCompleted?: boolean
 * - isArchived?: boolean
 * - dueDate?: ISO date string
 * 
 * Response:
 * - 200: Task updated successfully
 * - 401: Unauthorized
 * - 404: Task not found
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

    const taskId = params.id
    const body = await request.json()
    const {
      title,
      description,
      priority,
      isCompleted,
      isArchived,
      dueDate,
    } = body

    // Verify task belongs to user
    const task = await prisma.task.findUnique({
      where: { id: taskId },
    })

    if (!task || task.userId !== userId) {
      return NextResponse.json(
        { error: 'Task not found' },
        { status: 404 }
      )
    }

    // Update task
    const updatedTask = await prisma.task.update({
      where: { id: taskId },
      data: {
        ...(title !== undefined && { title }),
        ...(description !== undefined && { description }),
        ...(priority !== undefined && { priority }),
        ...(isCompleted !== undefined && { isCompleted }),
        ...(isArchived !== undefined && { isArchived }),
        ...(dueDate !== undefined && { dueDate: dueDate ? new Date(dueDate) : null }),
      },
      select: {
        id: true,
        title: true,
        description: true,
        priority: true,
        isCompleted: true,
        isArchived: true,
        dueDate: true,
      },
    })

    return NextResponse.json(
      {
        message: 'Task updated successfully',
        data: updatedTask,
      },
      { status: 200 }
    )
  } catch (error) {
    console.error('Update task error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

/**
 * DELETE /api/tasks/[id]
 * Delete a task (soft delete - archive)
 * 
 * Response:
 * - 200: Task deleted successfully
 * - 401: Unauthorized
 * - 404: Task not found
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

    const taskId = params.id

    // Verify task belongs to user
    const task = await prisma.task.findUnique({
      where: { id: taskId },
    })

    if (!task || task.userId !== userId) {
      return NextResponse.json(
        { error: 'Task not found' },
        { status: 404 }
      )
    }

    // Soft delete by archiving
    await prisma.task.update({
      where: { id: taskId },
      data: { isArchived: true },
    })

    return NextResponse.json(
      {
        message: 'Task deleted successfully',
      },
      { status: 200 }
    )
  } catch (error) {
    console.error('Delete task error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
