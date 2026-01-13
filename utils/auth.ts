import jwt from 'jsonwebtoken'
import type { H3Event } from 'h3'
import Profile from '~/server/models/Profile'
import ApiToken from '~/server/models/ApiToken'

interface JWTPayload {
  _id: string
  email: string
  exp: number
}

export async function requireAuth(event: H3Event) {
  const authHeader = getHeader(event, 'authorization')

  if (!authHeader) {
    throw createError({ statusCode: 401, message: 'No authorization header' })
  }

  // Support both "Token xxx" and "Bearer xxx"
  const token = authHeader.replace(/^(Token|Bearer)\s+/i, '')

  if (!token) {
    throw createError({ statusCode: 401, message: 'No token provided' })
  }

  // Check if it's an API token (starts with df_)
  if (token.startsWith('df_')) {
    return await handleApiToken(event, token)
  }

  // Otherwise, verify as JWT
  return await handleJwtToken(token)
}

async function handleApiToken(event: H3Event, token: string) {
  const apiToken = await ApiToken.findOne({ token })

  if (!apiToken) {
    throw createError({ statusCode: 401, message: 'Invalid API token' })
  }

  if (apiToken.isExpired()) {
    throw createError({ statusCode: 401, message: 'API token expired' })
  }

  const user = await Profile.findById(apiToken.userId)
    .select('-hash -salt')
    .populate('organizations', 'name description avatarUrl members')

  if (!user) {
    throw createError({ statusCode: 401, message: 'User not found' })
  }

  // Update last used timestamp
  apiToken.lastUsedAt = new Date()
  await apiToken.save()

  // Store apiToken reference on event context for potential use
  event.context.apiToken = apiToken

  return user
}

async function handleJwtToken(token: string) {
  try {
    const config = useRuntimeConfig()
    const decoded = jwt.verify(token, config.secret) as JWTPayload

    // Fetch the full user from database with populated organizations
    const user = await Profile.findById(decoded._id)
      .select('-hash -salt')
      .populate('organizations', 'name description avatarUrl members')

    if (!user) {
      throw createError({ statusCode: 401, message: 'User not found' })
    }

    return user
  } catch (error: any) {
    if (error.name === 'TokenExpiredError') {
      throw createError({ statusCode: 401, message: 'Token expired' })
    }
    if (error.name === 'JsonWebTokenError') {
      throw createError({ statusCode: 401, message: 'Invalid token' })
    }
    throw error
  }
}

export async function optionalAuth(event: H3Event) {
  const authHeader = getHeader(event, 'authorization')

  if (!authHeader) {
    return null
  }

  try {
    return await requireAuth(event)
  } catch {
    return null
  }
}
