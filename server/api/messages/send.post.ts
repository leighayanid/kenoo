import { z } from 'zod'
import prisma from '~~/server/utils/database'
import { getUserFromEvent } from '~~/server/utils/auth'

const sendMessageSchema = z.object({
  conversationId: z.string().min(1, 'Conversation ID is required'),
  content: z.string().min(1, 'Message content is required'),
  contentType: z.enum(['TEXT', 'IMAGE', 'VIDEO', 'AUDIO', 'FILE', 'VOICE_MESSAGE', 'STICKER', 'GIF', 'LOCATION', 'CONTACT']).optional().default('TEXT'),
  replyToId: z.string().optional()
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
  const result = sendMessageSchema.safeParse(body)

  if (!result.success) {
    throw createError({
      statusCode: 400,
      message: result.error.errors[0].message
    })
  }

  const { conversationId, content, contentType, replyToId } = result.data

  // Verify user is a member of this conversation
  const membership = await prisma.conversationMember.findUnique({
    where: {
      conversationId_userId: {
        conversationId,
        userId: user.id
      }
    }
  })

  if (!membership || membership.leftAt) {
    throw createError({
      statusCode: 403,
      message: 'You are not a member of this conversation'
    })
  }

  // Verify replyToId if provided
  if (replyToId) {
    const replyMessage = await prisma.message.findUnique({
      where: { id: replyToId }
    })

    if (!replyMessage || replyMessage.conversationId !== conversationId) {
      throw createError({
        statusCode: 400,
        message: 'Invalid reply message'
      })
    }
  }

  // Create the message
  const message = await prisma.message.create({
    data: {
      conversationId,
      senderId: user.id,
      content,
      contentType,
      replyToId
    },
    include: {
      sender: {
        select: {
          id: true,
          username: true,
          displayName: true,
          avatar: true
        }
      },
      replyTo: {
        include: {
          sender: {
            select: {
              id: true,
              username: true,
              displayName: true
            }
          }
        }
      },
      reactions: true,
      attachments: true
    }
  })

  // Update conversation's updatedAt
  await prisma.conversation.update({
    where: { id: conversationId },
    data: { updatedAt: new Date() }
  })

  // Update sender's lastReadAt
  await prisma.conversationMember.update({
    where: {
      conversationId_userId: {
        conversationId,
        userId: user.id
      }
    },
    data: {
      lastReadAt: new Date()
    }
  })

  return message
})
