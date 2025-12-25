import { z } from 'zod'
import prisma from '~~/server/utils/database'
import { hashPassword, generateAccessToken, generateRefreshToken, generateKeyPair } from '~~/server/utils/auth'

const registerSchema = z.object({
  email: z.string().email('Invalid email address'),
  username: z
    .string()
    .min(3, 'Username must be at least 3 characters')
    .max(30, 'Username must be at most 30 characters')
    .regex(/^[a-zA-Z0-9_]+$/, 'Username can only contain letters, numbers, and underscores'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
    .regex(/[0-9]/, 'Password must contain at least one number')
})

export default defineEventHandler(async (event) => {
  const body = await readBody(event)

  // Validate input
  const result = registerSchema.safeParse(body)
  if (!result.success) {
    throw createError({
      statusCode: 400,
      message: result.error.errors[0].message
    })
  }

  const { email, username, password } = result.data

  // Check if email already exists
  const existingEmail = await prisma.user.findUnique({
    where: { email }
  })

  if (existingEmail) {
    throw createError({
      statusCode: 409,
      message: 'Email already registered'
    })
  }

  // Check if username already exists
  const existingUsername = await prisma.user.findUnique({
    where: { username }
  })

  if (existingUsername) {
    throw createError({
      statusCode: 409,
      message: 'Username already taken'
    })
  }

  // Hash password
  const passwordHash = await hashPassword(password)

  // Generate encryption keys for E2E
  const { publicKey, privateKey } = generateKeyPair()

  // Create user
  const user = await prisma.user.create({
    data: {
      email,
      username,
      passwordHash,
      publicKey,
      privateKeyEnc: privateKey, // Should be encrypted with user's password
      status: 'ONLINE'
    },
    select: {
      id: true,
      email: true,
      username: true,
      displayName: true,
      avatar: true,
      status: true,
      statusMessage: true,
      publicKey: true,
      createdAt: true
    }
  })

  // Generate tokens
  const accessToken = await generateAccessToken(user.id)
  const refreshToken = await generateRefreshToken(user.id)

  // Store session
  await prisma.session.create({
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

  return {
    user,
    accessToken,
    refreshToken
  }
})
