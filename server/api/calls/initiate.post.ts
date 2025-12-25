import { z } from 'zod'
import prisma from '~~/server/utils/database'
import { getUserFromEvent } from '~~/server/utils/auth'

const initiateSchema = z.object({
  conversationId: z.string(),
  type: z.enum(['VOICE', 'VIDEO'])
})

export default defineEventHandler(async (event) => {
  const user = await getUserFromEvent(event)
  if (!user) {
    throw createError({ statusCode: 401, message: 'Unauthorized' })
  }

  const body = await readBody(event)
  const result = initiateSchema.safeParse(body)

  if (!result.success) {
    throw createError({
      statusCode: 400,
      message: result.error.errors[0].message
    })
  }

  const { conversationId, type } = result.data

  // Verify user is a member of the conversation
  const membership = await prisma.conversationMember.findUnique({
    where: {
      conversationId_userId: {
        conversationId,
        userId: user.id
      }
    }
  })

  if (!membership) {
    throw createError({
      statusCode: 403,
      message: 'Not a member of this conversation'
    })
  }

  // Check for existing active call in this conversation
  const existingCall = await prisma.call.findFirst({
    where: {
      conversationId,
      status: { in: ['INITIATING', 'RINGING', 'CONNECTING', 'ACTIVE'] }
    }
  })

  if (existingCall) {
    throw createError({
      statusCode: 409,
      message: 'A call is already in progress'
    })
  }

  // Create the call
  const call = await prisma.call.create({
    data: {
      conversationId,
      initiatorId: user.id,
      type,
      status: 'INITIATING'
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
      conversation: {
        select: {
          id: true,
          type: true,
          name: true
        }
      }
    }
  })

  // Add initiator as participant
  await prisma.callParticipant.create({
    data: {
      callId: call.id,
      userId: user.id
    }
  })

  // Update call status to ringing
  const updatedCall = await prisma.call.update({
    where: { id: call.id },
    data: { status: 'RINGING' },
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

  return updatedCall
})
