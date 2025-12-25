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
      participants: true
    }
  })

  if (!call) {
    throw createError({
      statusCode: 404,
      message: 'Call not found or invite link has expired'
    })
  }

  // Check if call is still joinable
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

  // Check if user is already a participant
  const existingParticipant = call.participants.find(
    p => p.userId === user.id && !p.leftAt
  )

  if (existingParticipant) {
    // User is already in the call, just return the call info
    const fullCall = await prisma.call.findUnique({
      where: { id: call.id },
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
          where: { leftAt: null },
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

    return fullCall
  }

  // Add user as participant
  await prisma.callParticipant.create({
    data: {
      callId: call.id,
      userId: user.id
    }
  })

  // Return updated call
  const updatedCall = await prisma.call.findUnique({
    where: { id: call.id },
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
        where: { leftAt: null },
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
