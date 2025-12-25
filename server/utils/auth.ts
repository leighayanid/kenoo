import { SignJWT, jwtVerify } from 'jose'
import bcrypt from 'bcrypt'
import type { H3Event } from 'h3'
import prisma from './database'

const SALT_ROUNDS = 12

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, SALT_ROUNDS)
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash)
}

export async function generateAccessToken(userId: string): Promise<string> {
  const config = useRuntimeConfig()
  const secret = new TextEncoder().encode(config.jwtSecret)

  return new SignJWT({ userId })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('15m')
    .sign(secret)
}

export async function generateRefreshToken(userId: string): Promise<string> {
  const config = useRuntimeConfig()
  const secret = new TextEncoder().encode(config.jwtRefreshSecret)
  const jti = crypto.randomUUID()

  return new SignJWT({ userId })
    .setProtectedHeader({ alg: 'HS256' })
    .setJti(jti)
    .setIssuedAt()
    .setExpirationTime('7d')
    .sign(secret)
}

export async function verifyAccessToken(token: string): Promise<{ userId: string } | null> {
  try {
    const config = useRuntimeConfig()
    const secret = new TextEncoder().encode(config.jwtSecret)
    const { payload } = await jwtVerify(token, secret)
    return { userId: payload.userId as string }
  } catch {
    return null
  }
}

export async function verifyRefreshToken(token: string): Promise<{ userId: string } | null> {
  try {
    const config = useRuntimeConfig()
    const secret = new TextEncoder().encode(config.jwtRefreshSecret)
    const { payload } = await jwtVerify(token, secret)
    return { userId: payload.userId as string }
  } catch {
    return null
  }
}

export async function getUserFromEvent(event: H3Event) {
  const authHeader = getHeader(event, 'authorization')

  if (!authHeader?.startsWith('Bearer ')) {
    return null
  }

  const token = authHeader.slice(7)
  const payload = await verifyAccessToken(token)

  if (!payload) {
    return null
  }

  const user = await prisma.user.findUnique({
    where: { id: payload.userId },
    select: {
      id: true,
      email: true,
      username: true,
      displayName: true,
      bio: true,
      location: true,
      avatar: true,
      status: true,
      statusMessage: true,
      publicKey: true,
      lastSeen: true,
      createdAt: true
    }
  })

  return user
}

export function requireAuth(event: H3Event) {
  return async () => {
    const user = await getUserFromEvent(event)

    if (!user) {
      throw createError({
        statusCode: 401,
        message: 'Unauthorized'
      })
    }

    return user
  }
}

// Generate encryption key pair for E2E encryption
export function generateKeyPair(): { publicKey: string; privateKey: string } {
  // In production, use libsodium for proper key generation
  // This is a placeholder that should be replaced with proper crypto
  const crypto = globalThis.crypto || require('crypto').webcrypto

  const keyPair = crypto.subtle.generateKey(
    {
      name: 'ECDH',
      namedCurve: 'P-256'
    },
    true,
    ['deriveKey']
  )

  // For now, return placeholder - implement proper key serialization
  return {
    publicKey: 'placeholder-public-key',
    privateKey: 'placeholder-private-key'
  }
}
