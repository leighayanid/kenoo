import { z } from 'zod'
import { nanoid } from 'nanoid'
import prisma from '~~/server/utils/database'
import { getUserFromEvent } from '~~/server/utils/auth'

const createRoomSchema = z.object({
  type: z.enum(['VOICE', 'VIDEO']).default('VIDEO'),
  roomName: z.string().max(100).optional()
})

export default defineEventHandler(async (event) => {
  const user = await getUserFromEvent(event)
  if (!user) {
    throw createError({ statusCode: 401, message: 'Unauthorized' })
  }

  const body = await readBody(event)
  const result = createRoomSchema.safeParse(body || {})

  if (!result.success) {
    throw createError({
      statusCode: 400,
      message: result.error.errors[0].message
    })
  }

  const { type, roomName } = result.data

  // Generate unique invite code (8 characters, URL-safe)
  const inviteCode = nanoid(8)

  // Create the call room
  const call = await prisma.call.create({
    data: {
      initiatorId: user.id,
      type,
      status: 'INITIATING',
      inviteCode,
      roomName: roomName || `${user.displayName || user.username}'s Room`,
      isOpen: true
    },
    include: {
      initiator: {
        select: {
          id: true,
          username: true,
          displayName: true,
          avatar: true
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

  // Update status to active (room is ready)
  const activeCall = await prisma.call.update({
    where: { id: call.id },
    data: {
      status: 'ACTIVE',
      startedAt: new Date()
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

  return {
    ...activeCall,
    inviteLink: `/call/join/${inviteCode}`
  }
})
