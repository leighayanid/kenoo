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
      participants: true
    }
  })

  if (!call) {
    throw createError({ statusCode: 404, message: 'Call not found' })
  }

  // Verify user is a participant
  const isParticipant = call.participants.some(p => p.userId === user.id)
  if (!isParticipant) {
    throw createError({ statusCode: 403, message: 'Not a participant in this call' })
  }

  // Calculate duration
  const duration = call.startedAt
    ? Math.floor((Date.now() - new Date(call.startedAt).getTime()) / 1000)
    : null

  // End the call
  const updatedCall = await prisma.call.update({
    where: { id: callId },
    data: {
      status: 'ENDED',
      endedAt: new Date(),
      duration
    }
  })

  // Update all participants with leftAt
  await prisma.callParticipant.updateMany({
    where: {
      callId,
      leftAt: null
    },
    data: {
      leftAt: new Date()
    }
  })

  return updatedCall
})
