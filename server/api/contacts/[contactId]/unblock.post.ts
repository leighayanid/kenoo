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

  // Find the blocked contact
  const existingContact = await prisma.contact.findUnique({
    where: {
      userId_contactId: {
        userId: user.id,
        contactId
      }
    }
  })

  if (!existingContact) {
    throw createError({
      statusCode: 404,
      message: 'Contact not found'
    })
  }

  if (!existingContact.isBlocked) {
    throw createError({
      statusCode: 400,
      message: 'User is not blocked'
    })
  }

  // Unblock the contact
  const contact = await prisma.contact.update({
    where: {
      userId_contactId: {
        userId: user.id,
        contactId
      }
    },
    data: {
      isBlocked: false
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
