import { z } from 'zod'
import prisma from '~~/server/utils/database'
import { getUserFromEvent } from '~~/server/utils/auth'

const profileUpdateSchema = z.object({
  displayName: z.string().max(50).optional(),
  bio: z.string().max(500).optional(),
  location: z.string().max(100).optional(),
  avatar: z.string().url().optional(),
  status: z.enum(['ONLINE', 'AWAY', 'BUSY', 'OFFLINE', 'INVISIBLE']).optional(),
  statusMessage: z.string().max(100).optional()
})

export default defineEventHandler(async (event) => {
  const user = await getUserFromEvent(event)

  if (!user) {
    throw createError({
      statusCode: 401,
      message: 'Unauthorized'
    })
  }

  const body = await readBody(event)

  // Validate input
  const result = profileUpdateSchema.safeParse(body)
  if (!result.success) {
    throw createError({
      statusCode: 400,
      message: result.error.errors[0].message
    })
  }

  const updates = result.data

  // Update user profile
  const updatedUser = await prisma.user.update({
    where: { id: user.id },
    data: updates,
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

  return updatedUser
})
