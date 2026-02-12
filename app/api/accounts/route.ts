import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { verifyAuth } from '@/lib/auth'

/**
 * GET /api/accounts
 * Fetch all connected accounts for the authenticated user
 * 
 * Response:
 * - 200: Array of connected accounts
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

    // Fetch connected accounts
    const accounts = await prisma.connectedAccount.findMany({
      where: { userId },
      select: {
        id: true,
        platform: true,
        email: true,
        displayName: true,
        isActive: true,
        lastSyncedAt: true,
        createdAt: true,
      },
      orderBy: { createdAt: 'desc' },
    })

    return NextResponse.json(
      {
        accounts,
      },
      { status: 200 }
    )
  } catch (error) {
    console.error('Get accounts error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

/**
 * POST /api/accounts
 * Create a new connected account (typically called after OAuth callback)
 * 
 * Request body:
 * - platform: string (gmail, outlook, slack, whatsapp, teams, telegram)
 * - email: string
 * - displayName: string
 * - accessToken: string (encrypted before storage)
 * - refreshToken?: string (encrypted before storage)
 * - expiresAt?: ISO date string
 * 
 * Response:
 * - 201: Account connected successfully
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
      email,
      displayName,
      accessToken,
      refreshToken,
      expiresAt,
    } = body

    // Validate required fields
    if (!platform || !email || !displayName || !accessToken) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    // Check if account already exists
    const existingAccount = await prisma.connectedAccount.findFirst({
      where: {
        userId,
        platform,
        email,
      },
    })

    if (existingAccount) {
      // Update existing account with new tokens
      const updatedAccount = await prisma.connectedAccount.update({
        where: { id: existingAccount.id },
        data: {
          accessToken,
          refreshToken: refreshToken || existingAccount.refreshToken,
          expiresAt: expiresAt ? new Date(expiresAt) : existingAccount.expiresAt,
          isActive: true,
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
    }

    // Create new account
    const account = await prisma.connectedAccount.create({
      data: {
        userId,
        platform,
        email,
        displayName,
        accessToken,
        refreshToken: refreshToken || null,
        expiresAt: expiresAt ? new Date(expiresAt) : null,
        isActive: true,
      },
      select: {
        id: true,
        platform: true,
        email: true,
        displayName: true,
        isActive: true,
        createdAt: true,
      },
    })

    return NextResponse.json(
      {
        message: 'Account connected successfully',
        data: account,
      },
      { status: 201 }
    )
  } catch (error) {
    console.error('Create account error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
