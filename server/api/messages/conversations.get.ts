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

  // Get all conversations the user is a member of
  const conversations = await prisma.conversation.findMany({
    where: {
      members: {
        some: {
          userId: user.id,
          leftAt: null
        }
      }
    },
    include: {
      members: {
        where: {
          leftAt: null
        },
        include: {
          user: {
            select: {
              id: true,
              username: true,
              displayName: true,
              avatar: true,
              status: true,
              lastSeen: true
            }
          }
        }
      },
      messages: {
        orderBy: { createdAt: 'desc' },
        take: 1,
        include: {
          sender: {
            select: {
              id: true,
              username: true,
              displayName: true,
              avatar: true
            }
          }
        }
      }
    },
    orderBy: { updatedAt: 'desc' }
  })

  // Transform to include lastMessage and unreadCount
  const result = conversations.map((conv) => {
    const lastMessage = conv.messages[0] || null
    const currentMember = conv.members.find(m => m.userId === user.id)

    // Count unread messages
    let unreadCount = 0
    if (currentMember?.lastReadAt && lastMessage) {
      // This is a simplified count - in production you'd want a proper query
      unreadCount = conv.messages.filter(
        m => new Date(m.createdAt) > new Date(currentMember.lastReadAt!)
      ).length
    }

    return {
      id: conv.id,
      type: conv.type,
      name: conv.name,
      description: conv.description,
      avatar: conv.avatar,
      isEncrypted: conv.isEncrypted,
      autoDeleteMinutes: conv.autoDeleteMinutes,
      createdAt: conv.createdAt,
      updatedAt: conv.updatedAt,
      members: conv.members,
      lastMessage,
      unreadCount
    }
  })

  return result
})
