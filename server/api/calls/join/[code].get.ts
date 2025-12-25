import prisma from '~~/server/utils/database'
import { getUserFromEvent } from '~~/server/utils/auth'

export default defineEventHandler(async (event) => {
  const user = await getUserFromEvent(event)
  if (!user) {
    throw createError({ statusCode: 401, message: 'Unauthorized' })
  }

  const inviteCode = getRouterParam(event, 'code')

  if (!inviteCode) {
    throw createError({
      statusCode: 400,
      message: 'Invite code is required'
    })
  }

  // Find the call by invite code
  const call = await prisma.call.findUnique({
    where: { inviteCode },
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

  if (!call) {
    throw createError({
      statusCode: 404,
      message: 'Call not found or invite link has expired'
    })
  }

  // Check if call is still active
  if (call.status === 'ENDED' || call.status === 'FAILED') {
    throw createError({
      statusCode: 410,
      message: 'This call has ended'
    })
  }

  // Check if this is an open room
  if (!call.isOpen) {
    throw createError({
      statusCode: 403,
      message: 'This call does not accept invite links'
    })
  }

  return {
    id: call.id,
    type: call.type,
    status: call.status,
    roomName: call.roomName,
    initiator: call.initiator,
    participantCount: call.participants.filter(p => !p.leftAt).length,
    createdAt: call.createdAt
  }
})
