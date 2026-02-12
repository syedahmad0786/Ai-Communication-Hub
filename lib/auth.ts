import { NextRequest } from 'next/server'
import * as jwt from 'jsonwebtoken'

/**
 * Verify JWT token from request headers
 * Extracts and validates the Authorization header
 * 
 * @param request - NextRequest object
 * @returns userId if token is valid, null otherwise
 */
export async function verifyAuth(request: NextRequest): Promise<string | null> {
  try {
    // Get authorization header
    const authHeader = request.headers.get('authorization')
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return null
    }

    // Extract token
    const token = authHeader.substring(7)

    // Verify token
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET || 'default-secret-key'
    ) as { userId: string; email: string }

    return decoded.userId
  } catch (error) {
    console.error('Auth verification error:', error)
    return null
  }
}

/**
 * Extract user ID from JWT token
 * Used for getting user information from token
 * 
 * @param token - JWT token string
 * @returns Decoded token data or null if invalid
 */
export function decodeToken(token: string) {
  try {
    return jwt.verify(
      token,
      process.env.JWT_SECRET || 'default-secret-key'
    ) as { userId: string; email: string }
  } catch (error) {
    return null
  }
}
