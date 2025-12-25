import { z } from 'zod'
import prisma from '~~/server/utils/database'
import { getUserFromEvent } from '~~/server/utils/auth'

const addContactSchema = z.object({
  contactId: z.string().min(1, 'Contact ID is required'),
  nickname: z.string().max(50).optional()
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
  const result = addContactSchema.safeParse(body)

  if (!result.success) {
    throw createError({
      statusCode: 400,
      message: result.error.errors[0].message
    })
  }

  const { contactId, nickname } = result.data

  // Can't add yourself
  if (contactId === user.id) {
    throw createError({
      statusCode: 400,
      message: 'You cannot add yourself as a contact'
    })
  }

  // Check if contact user exists
  const contactUser = await prisma.user.findUnique({
    where: { id: contactId }
  })

  if (!contactUser) {
    throw createError({
      statusCode: 404,
      message: 'User not found'
    })
  }

  // Check if already a contact
  const existingContact = await prisma.contact.findUnique({
    where: {
      userId_contactId: {
        userId: user.id,
        contactId
      }
    }
  })

  if (existingContact) {
    throw createError({
      statusCode: 409,
      message: 'Contact already exists'
    })
  }

  // Create contact
  const contact = await prisma.contact.create({
    data: {
      userId: user.id,
      contactId,
      nickname
    },
    include: {
      contact: {
        select: {
          id: true,
          username: true,
          displayName: true,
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
