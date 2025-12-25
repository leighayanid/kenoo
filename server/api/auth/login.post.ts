import { z } from 'zod'
import prisma from '~~/server/utils/database'
import { verifyPassword, generateAccessToken, generateRefreshToken } from '~~/server/utils/auth'

const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required')
})

export default defineEventHandler(async (event) => {
  const body = await readBody(event)

  // Validate input
  const result = loginSchema.safeParse(body)
  if (!result.success) {
    throw createError({
      statusCode: 400,
      message: result.error.errors[0].message
    })
  }

  const { email, password } = result.data

  // Find user by email
  const user = await prisma.user.findUnique({
    where: { email }
  })

  if (!user) {
    throw createError({
      statusCode: 401,
      message: 'Invalid email or password'
    })
  }

  // Verify password
  const isValid = await verifyPassword(password, user.passwordHash)

  if (!isValid) {
    throw createError({
      statusCode: 401,
      message: 'Invalid email or password'
    })
  }

  // Generate tokens
  const accessToken = await generateAccessToken(user.id)
  const refreshToken = await generateRefreshToken(user.id)

  // Update user status and create session
  await prisma.$transaction([
    prisma.user.update({
      where: { id: user.id },
      data: { status: 'ONLINE', lastSeen: new Date() }
    }),
    prisma.session.create({
      data: {
        userId: user.id,
        token: refreshToken,
        deviceName: getHeader(event, 'user-agent') || 'Unknown',
        deviceType: 'web',
        ipAddress: getRequestIP(event) || undefined,
        userAgent: getHeader(event, 'user-agent') || undefined,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7 days
      }
    })
  ])

  return {
    user: {
      id: user.id,
      email: user.email,
      username: user.username,
      displayName: user.displayName,
      avatar: user.avatar,
      status: user.status,
      statusMessage: user.statusMessage,
      publicKey: user.publicKey,
      lastSeen: user.lastSeen,
      createdAt: user.createdAt
    },
    accessToken,
    refreshToken
  }
})
