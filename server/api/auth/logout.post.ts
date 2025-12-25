import prisma from '~~/server/utils/database'
import { getUserFromEvent } from '~~/server/utils/auth'

export default defineEventHandler(async (event) => {
  const user = await getUserFromEvent(event)

  if (!user) {
    throw createError({
      statusCode: 401,
      message: 'Unauthorized'
    })
  }

  // Get the refresh token from body or invalidate all sessions
  const body = await readBody(event).catch(() => ({}))
  const { refreshToken, logoutAll = false } = body as { refreshToken?: string; logoutAll?: boolean }

  if (logoutAll) {
    // Delete all sessions for this user
    await prisma.session.deleteMany({
      where: { userId: user.id }
    })
  } else if (refreshToken) {
    // Delete specific session
    await prisma.session.deleteMany({
      where: {
        userId: user.id,
        token: refreshToken
      }
    })
  }

  // Update user status to offline
  await prisma.user.update({
    where: { id: user.id },
    data: {
      status: 'OFFLINE',
      lastSeen: new Date()
    }
  })

  return { success: true }
})
