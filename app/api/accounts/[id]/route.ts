import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { verifyAuth } from '@/lib/auth'

/**
 * GET /api/accounts/[id]
 * Fetch a specific connected account by ID
 * 
 * Response:
 * - 200: Account details
 * - 401: Unauthorized
 * - 404: Account not found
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

    const accountId = params.id

    // Fetch account
    const account = await prisma.connectedAccount.findUnique({
      where: { id: accountId },
      select: {
        id: true,
        platform: true,
        email: true,
        displayName: true,
        isActive: true,
        lastSyncedAt: true,
        createdAt: true,
        updatedAt: true,
      },
    })

    // Check if account exists and belongs to user
    if (!account || account.id !== accountId) {
      return NextResponse.json(
        { error: 'Account not found' },
        { status: 404 }
      )
    }

    // Verify ownership by checking if account belongs to user
    const ownership = await prisma.connectedAccount.findFirst({
      where: {
        id: accountId,
        userId,
      },
    })

    if (!ownership) {
      return NextResponse.json(
        { error: 'Account not found' },
        { status: 404 }
      )
    }

    return NextResponse.json(
      {
        account,
      },
      { status: 200 }
    )
  } catch (error) {
    console.error('Get account error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

/**
 * PATCH /api/accounts/[id]
 * Update account properties (display name, active status)
 * 
 * Request body:
 * - displayName?: string
 * - isActive?: boolean
 * 
 * Response:
 * - 200: Account updated successfully
 * - 401: Unauthorized
 * - 404: Account not found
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

    const accountId = params.id
    const body = await request.json()
    const { displayName, isActive } = body

    // Verify account belongs to user
    const account = await prisma.connectedAccount.findFirst({
      where: {
        id: accountId,
        userId,
      },
    })

    if (!account) {
      return NextResponse.json(
        { error: 'Account not found' },
        { status: 404 }
      )
    }

    // Update account
    const updatedAccount = await prisma.connectedAccount.update({
      where: { id: accountId },
      data: {
        ...(displayName !== undefined && { displayName }),
        ...(isActive !== undefined && { isActive }),
      },
      select: {
        id: true,
        platform: true,
        email: true,
        displayName: true,
        isActive: true,
      },
    })

    return NextResponse.json(
      {
        message: 'Account updated successfully',
        data: updatedAccount,
      },
      { status: 200 }
    )
  } catch (error) {
    console.error('Update account error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

/**
 * DELETE /api/accounts/[id]
 * Disconnect an account (soft delete - mark as inactive)
 * 
 * Response:
 * - 200: Account disconnected successfully
 * - 401: Unauthorized
 * - 404: Account not found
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

    const accountId = params.id

    // Verify account belongs to user
    const account = await prisma.connectedAccount.findFirst({
      where: {
        id: accountId,
        userId,
      },
    })

    if (!account) {
      return NextResponse.json(
        { error: 'Account not found' },
        { status: 404 }
      )
    }

    // Soft delete by marking as inactive
    await prisma.connectedAccount.update({
      where: { id: accountId },
      data: { isActive: false },
    })

    return NextResponse.json(
      {
        message: 'Account disconnected successfully',
      },
      { status: 200 }
    )
  } catch (error) {
    console.error('Delete account error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
