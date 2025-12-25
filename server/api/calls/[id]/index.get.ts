import prisma from '~~/server/utils/database'
import { getUserFromEvent } from '~~/server/utils/auth'

export default defineEventHandler(async (event) => {
  const user = await getUserFromEvent(event)
  if (!user) {
    throw createError({ statusCode: 401, message: 'Unauthorized' })
  }

  const callId = getRouterParam(event, 'id')
  if (!callId) {
    throw createError({ statusCode: 400, message: 'Call ID required' })
  }

  const call = await prisma.call.findUnique({
    where: { id: callId },
    include: {
      initiator: {
        select: {
          id: true,
          username: true,
          displayName: true,
          avatar: true
        }
      },
      conversation: {
        include: {
          members: {
            include: {
              user: {
                select: {
                  id: true,
                  username: true,
                  displayName: true,
                  avatar: true
                }
              }
            }
          }
        }
      },
      participants: {
        include: {
          user: {
            select: {
              id: true,
              username: true,
              displayName: true,
              avatar: true
            }
          }
        }
      }
    }
  })

  if (!call) {
    throw createError({ statusCode: 404, message: 'Call not found' })
  }

  // For room calls, check if user is a participant or if room is open
  if (!call.conversationId) {
    // Room call - check if it's open or user is already a participant
    const isParticipant = call.participants.some(p => p.userId === user.id)
    if (!call.isOpen && !isParticipant && call.initiatorId !== user.id) {
      throw createError({ statusCode: 403, message: 'Not authorized' })
    }
  } else {
    // Conversation call - verify user is a member of the conversation
    if (!call.conversation) {
      throw createError({ statusCode: 404, message: 'Call conversation not found' })
    }
    const isMember = call.conversation.members.some(m => m.user.id === user.id)
    if (!isMember) {
      throw createError({ statusCode: 403, message: 'Not authorized' })
    }
  }

  return call
})
