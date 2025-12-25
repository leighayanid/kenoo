import { z } from 'zod'
import prisma from '~~/server/utils/database'
import { getUserFromEvent } from '~~/server/utils/auth'

const updateContactSchema = z.object({
  nickname: z.string().max(50).optional().nullable(),
  isFavorite: z.boolean().optional()
})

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

  const body = await readBody(event)
  const result = updateContactSchema.safeParse(body)

  if (!result.success) {
    throw createError({
      statusCode: 400,
      message: result.error.errors[0].message
    })
  }

  // Find the contact relationship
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

  // Update the contact
  const contact = await prisma.contact.update({
    where: {
      userId_contactId: {
        userId: user.id,
        contactId
      }
    },
    data: result.data,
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
