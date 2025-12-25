import { z } from 'zod'
import prisma from '~~/server/utils/database'
import { verifyRefreshToken, generateAccessToken, generateRefreshToken } from '~~/server/utils/auth'

const refreshSchema = z.object({
  refreshToken: z.string().min(1, 'Refresh token is required')
})

export default defineEventHandler(async (event) => {
  const body = await readBody(event)

  // Validate input
  const result = refreshSchema.safeParse(body)
  if (!result.success) {
    throw createError({
      statusCode: 400,
      message: result.error.errors[0].message
    })
  }

  const { refreshToken: oldRefreshToken } = result.data

  // Verify the refresh token
  const payload = await verifyRefreshToken(oldRefreshToken)

  if (!payload) {
    throw createError({
      statusCode: 401,
      message: 'Invalid or expired refresh token'
    })
  }

  // Check if session exists and is valid
  const session = await prisma.session.findFirst({
    where: {
      userId: payload.userId,
      token: oldRefreshToken,
      expiresAt: { gt: new Date() }
    }
  })

  if (!session) {
    throw createError({
      statusCode: 401,
      message: 'Session not found or expired'
    })
  }

  // Generate new tokens
  const accessToken = await generateAccessToken(payload.userId)
  const refreshToken = await generateRefreshToken(payload.userId)

  // Update session with new refresh token
  await prisma.session.update({
    where: { id: session.id },
    data: {
      token: refreshToken,
      lastActive: new Date(),
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7 days
    }
  })

  return {
    accessToken,
    refreshToken
  }
})
