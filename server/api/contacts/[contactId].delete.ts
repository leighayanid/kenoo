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

  // Find the contact relationship
  const contact = await prisma.contact.findUnique({
    where: {
      userId_contactId: {
        userId: user.id,
        contactId
      }
    }
  })

  if (!contact) {
    throw createError({
      statusCode: 404,
      message: 'Contact not found'
    })
  }

  // Delete the contact
  await prisma.contact.delete({
    where: {
      userId_contactId: {
        userId: user.id,
        contactId
      }
    }
  })

  return { success: true }
})
