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

  const contactId = getRouterParam(event, 'contactId')

  if (!contactId) {
    throw createError({
      statusCode: 400,
      message: 'Contact ID is required'
    })
  }

  // Check if the user to block exists
  const userToBlock = await prisma.user.findUnique({
    where: { id: contactId }
  })

  if (!userToBlock) {
    throw createError({
      statusCode: 404,
      message: 'User not found'
    })
  }

  // Upsert contact relationship with blocked status
  const contact = await prisma.contact.upsert({
    where: {
      userId_contactId: {
        userId: user.id,
        contactId
      }
    },
    update: {
      isBlocked: true,
      isFavorite: false
    },
    create: {
      userId: user.id,
      contactId,
      isBlocked: true
    },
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
    }
  })

  return contact
})
