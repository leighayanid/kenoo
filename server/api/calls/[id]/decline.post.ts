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
      conversation: {
        include: {
          members: { select: { userId: true } }
        }
      },
      participants: true
    }
  })

  if (!call) {
    throw createError({ statusCode: 404, message: 'Call not found' })
  }

  // Verify user is a member of the conversation
  const isMember = call.conversation.members.some(m => m.userId === user.id)
  if (!isMember) {
    throw createError({ statusCode: 403, message: 'Not authorized' })
  }

  // If this is a 1-on-1 call and caller declines, end the call
  if (call.conversation.members.length === 2 && call.status === 'RINGING') {
    const updatedCall = await prisma.call.update({
      where: { id: callId },
      data: {
        status: 'DECLINED',
        endedAt: new Date()
      }
    })

    return updatedCall
  }

  // For group calls, just remove the user from participants
  await prisma.callParticipant.deleteMany({
    where: {
      callId,
      userId: user.id
    }
  })

  return { success: true }
})
