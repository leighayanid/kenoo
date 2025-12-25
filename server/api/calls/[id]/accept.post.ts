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

  // Get the call
  const call = await prisma.call.findUnique({
    where: { id: callId },
    include: {
      conversation: {
        include: {
          members: { select: { userId: true } }
        }
      }
    }
  })

  if (!call) {
    throw createError({ statusCode: 404, message: 'Call not found' })
  }

  // Verify user is a member of the conversation
  const isMember = call.conversation.members.some(m => m.userId === user.id)
  if (!isMember) {
    throw createError({ statusCode: 403, message: 'Not authorized to join this call' })
  }

  // Check call is in a valid state
  if (!['RINGING', 'CONNECTING', 'ACTIVE'].includes(call.status)) {
    throw createError({ statusCode: 400, message: 'Call is no longer available' })
  }

  // Add user as participant (if not already)
  const existingParticipant = await prisma.callParticipant.findUnique({
    where: {
      callId_userId: {
        callId,
        userId: user.id
      }
    }
  })

  if (!existingParticipant) {
    await prisma.callParticipant.create({
      data: {
        callId,
        userId: user.id
      }
    })
  }

  // Update call status
  const updatedCall = await prisma.call.update({
    where: { id: callId },
    data: {
      status: call.status === 'RINGING' ? 'CONNECTING' : call.status,
      startedAt: call.startedAt || new Date()
    },
    include: {
      initiator: {
        select: {
          id: true,
          username: true,
          displayName: true,
          avatar: true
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

  return updatedCall
})
