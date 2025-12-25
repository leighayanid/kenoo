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

  const conversationId = getRouterParam(event, 'conversationId')
  const query = getQuery(event)
  const before = query.before as string | undefined
  const limit = Math.min(parseInt(query.limit as string) || 50, 100)

  if (!conversationId) {
    throw createError({
      statusCode: 400,
      message: 'Conversation ID is required'
    })
  }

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

  // Build query conditions
  const whereConditions: any = {
    conversationId
  }

  if (before) {
    whereConditions.createdAt = {
      lt: new Date(before)
    }
  }

  // Get messages
  const messages = await prisma.message.findMany({
    where: whereConditions,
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
      reactions: {
        include: {
          user: {
            select: {
              id: true,
              username: true,
              displayName: true
            }
          }
        }
      },
      attachments: true
    },
    orderBy: { createdAt: 'desc' },
    take: limit
  })

  // Update last read timestamp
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

  // Return in ascending order (oldest first)
  return messages.reverse()
})
