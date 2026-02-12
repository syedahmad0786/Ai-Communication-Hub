import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { verifyAuth } from '@/lib/auth'

/**
 * GET /api/analytics
 * Fetch analytics and insights for the authenticated user
 * Includes message statistics, platform breakdown, and trends
 * 
 * Query parameters:
 * - period?: string (day, week, month, all - default: month)
 * 
 * Response:
 * - 200: Analytics data with statistics and insights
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
    const period = searchParams.get('period') || 'month'

    // Calculate date range based on period
    const now = new Date()
    let startDate = new Date()

    switch (period) {
      case 'day':
        startDate.setDate(now.getDate() - 1)
        break
      case 'week':
        startDate.setDate(now.getDate() - 7)
        break
      case 'month':
        startDate.setMonth(now.getMonth() - 1)
        break
      case 'all':
        startDate = new Date(0) // Beginning of time
        break
      default:
        startDate.setMonth(now.getMonth() - 1)
    }

    // Fetch total messages
    const totalMessages = await prisma.message.count({
      where: { userId },
    })

    // Fetch unread messages
    const unreadMessages = await prisma.message.count({
      where: {
        userId,
        isRead: false,
      },
    })

    // Fetch messages in period
    const messagesInPeriod = await prisma.message.count({
      where: {
        userId,
        receivedAt: {
          gte: startDate,
        },
      },
    })

    // Fetch messages by platform
    const messagesByPlatform = await prisma.message.groupBy({
      by: ['platform'],
      where: { userId },
      _count: {
        id: true,
      },
    })

    // Fetch priority distribution
    const priorityDistribution = await prisma.message.groupBy({
      by: ['priority'],
      where: { userId },
      _count: {
        id: true,
      },
    })

    // Fetch total tasks
    const totalTasks = await prisma.task.count({
      where: { userId },
    })

    // Fetch completed tasks
    const completedTasks = await prisma.task.count({
      where: {
        userId,
        isCompleted: true,
      },
    })

    // Fetch pending tasks
    const pendingTasks = await prisma.task.count({
      where: {
        userId,
        isCompleted: false,
        isArchived: false,
      },
    })

    // Fetch connected accounts
    const connectedAccounts = await prisma.connectedAccount.count({
      where: {
        userId,
        isActive: true,
      },
    })

    // Calculate statistics
    const taskCompletionRate = totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0
    const readRate = totalMessages > 0 ? ((totalMessages - unreadMessages) / totalMessages) * 100 : 0

    // Format platform data
    const platformStats = messagesByPlatform.map((p) => ({
      platform: p.platform,
      count: p._count.id,
    }))

    // Format priority data
    const priorityStats = priorityDistribution.map((p) => ({
      priority: p.priority,
      count: p._count.id,
    }))

    return NextResponse.json(
      {
        summary: {
          totalMessages,
          unreadMessages,
          messagesInPeriod,
          totalTasks,
          completedTasks,
          pendingTasks,
          connectedAccounts,
        },
        statistics: {
          taskCompletionRate: Math.round(taskCompletionRate * 100) / 100,
          readRate: Math.round(readRate * 100) / 100,
          averageMessagesPerDay: messagesInPeriod > 0 ? Math.round((messagesInPeriod / ((now.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24))) * 100) / 100 : 0,
        },
        breakdown: {
          byPlatform: platformStats,
          byPriority: priorityStats,
        },
        period,
      },
      { status: 200 }
    )
  } catch (error) {
    console.error('Get analytics error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
