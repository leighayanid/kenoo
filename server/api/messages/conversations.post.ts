import { z } from 'zod'
import prisma from '~~/server/utils/database'
import { getUserFromEvent } from '~~/server/utils/auth'

const createConversationSchema = z.object({
  type: z.enum(['DIRECT', 'GROUP', 'CHANNEL']),
  memberIds: z.array(z.string()).min(1, 'At least one member is required'),
  name: z.string().max(100).optional(),
  description: z.string().max(500).optional(),
  isEncrypted: z.boolean().optional().default(true)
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
  const result = createConversationSchema.safeParse(body)

  if (!result.success) {
    throw createError({
      statusCode: 400,
      message: result.error.errors[0].message
    })
  }

  const { type, memberIds, name, description, isEncrypted } = result.data

  // Ensure current user is included in members
  const allMemberIds = [...new Set([user.id, ...memberIds])]

  // For DIRECT conversations, check if one already exists
  if (type === 'DIRECT' && allMemberIds.length === 2) {
    const existingConversation = await prisma.conversation.findFirst({
      where: {
        type: 'DIRECT',
        AND: allMemberIds.map(id => ({
          members: {
            some: {
              userId: id,
              leftAt: null
            }
          }
        }))
      },
      include: {
        members: {
          where: { leftAt: null },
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
        }
      }
    })

    if (existingConversation) {
      return existingConversation
    }
  }

  // Verify all members exist
  const existingUsers = await prisma.user.findMany({
    where: { id: { in: allMemberIds } },
    select: { id: true }
  })

  if (existingUsers.length !== allMemberIds.length) {
    throw createError({
      statusCode: 400,
      message: 'One or more users not found'
    })
  }

  // Create the conversation
  const conversation = await prisma.conversation.create({
    data: {
      type,
      name,
      description,
      isEncrypted,
      members: {
        create: allMemberIds.map((id, index) => ({
          userId: id,
          role: index === 0 && type !== 'DIRECT' ? 'OWNER' : 'MEMBER'
        }))
      }
    },
    include: {
      members: {
        where: { leftAt: null },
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
      }
    }
  })

  return {
    ...conversation,
    lastMessage: null,
    unreadCount: 0
  }
})
