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

  const contacts = await prisma.contact.findMany({
    where: { userId: user.id },
    include: {
      contact: {
        select: {
          id: true,
          username: true,
          displayName: true,
          bio: true,
          location: true,
          avatar: true,
          status: true,
          statusMessage: true,
          lastSeen: true
        }
      }
    },
    orderBy: { createdAt: 'desc' }
  })

  return contacts
})
