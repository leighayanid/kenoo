import { defineNuxtModule } from '@nuxt/kit'
import { Server as SocketIOServer, Socket } from 'socket.io'
import type { Server as HttpServer } from 'http'

export default defineNuxtModule({
  meta: {
    name: 'socket.io',
    configKey: 'socketIO'
  },
  setup(options, nuxt) {
    // Only run on server
    if (process.client) return

    nuxt.hook('listen', (server: HttpServer) => {
      console.log('[Socket.IO Module] Setting up Socket.IO server...')
      initializeSocketIO(server)
    })
  }
})

let io: SocketIOServer | null = null

export function getIO() {
  return io
}

function initializeSocketIO(server: HttpServer) {
  if (io) {
    console.log('[Socket.IO Module] Already initialized')
    return
  }

  // Dynamic imports for server-only modules
  const setupSocketIO = async () => {
    const { SocketEvents } = await import('~~/shared/constants')
    const prisma = (await import('~~/server/utils/database')).default
    const { verifyAccessToken } = await import('~~/server/utils/auth')

    interface ConnectedUser {
      id: string
      conversationIds: string[]
    }

    const connectedUsers = new Map<string, ConnectedUser>()
    const activeCalls = new Map<string, Set<string>>()

    io = new SocketIOServer(server, {
      path: '/socket.io/',
      cors: {
        origin: '*',
        methods: ['GET', 'POST'],
        credentials: true
      },
      transports: ['websocket', 'polling'],
      pingTimeout: 60000,
      pingInterval: 25000,
      addTrailingSlash: false
    })

    // Authentication middleware
    io.use(async (socket, next) => {
      const token = socket.handshake.auth.token
      if (!token) {
        return next(new Error('Authentication required'))
      }

      try {
        const result = await verifyAccessToken(token)
        if (!result) {
          return next(new Error('Invalid token'))
        }
        socket.data.userId = result.userId
        next()
      } catch (error) {
        next(new Error('Authentication failed'))
      }
    })

    io.on('connection', async (socket) => {
      console.log('[Socket.IO] Client connected:', socket.id)

      try {
        const userId = socket.data.userId

        const conversations = await prisma.conversationMember.findMany({
          where: { userId },
          select: { conversationId: true }
        })

        const conversationIds = conversations.map(c => c.conversationId)

        connectedUsers.set(socket.id, {
          id: userId,
          conversationIds
        })

        conversationIds.forEach(id => socket.join(`conversation:${id}`))

        await prisma.user.update({
          where: { id: userId },
          data: { status: 'ONLINE', lastSeen: new Date() }
        })

        conversationIds.forEach(convId => {
          socket.to(`conversation:${convId}`).emit(SocketEvents.USER_ONLINE, { userId })
        })

        console.log('[Socket.IO] User authenticated:', userId)

        // Message events
        socket.on(SocketEvents.MESSAGE_NEW, async (payload: { conversationId: string; content: string; contentType?: string }) => {
          const user = connectedUsers.get(socket.id)
          if (!user) return

          try {
            const message = await prisma.message.create({
              data: {
                conversationId: payload.conversationId,
                senderId: user.id,
                content: payload.content,
                contentType: payload.contentType || 'TEXT'
              },
              include: {
                sender: {
                  select: { id: true, username: true, displayName: true, avatar: true }
                }
              }
            })

            await prisma.conversation.update({
              where: { id: payload.conversationId },
              data: { updatedAt: new Date() }
            })

            io!.to(`conversation:${payload.conversationId}`).emit(SocketEvents.MESSAGE_NEW, message)
          } catch (error) {
            console.error('[Socket.IO] New message error:', error)
            socket.emit(SocketEvents.ERROR, { message: 'Failed to send message' })
          }
        })

        socket.on(SocketEvents.USER_TYPING_START, (payload: { conversationId: string }) => {
          const user = connectedUsers.get(socket.id)
          if (!user) return
          socket.to(`conversation:${payload.conversationId}`).emit(SocketEvents.USER_TYPING_START, {
            conversationId: payload.conversationId,
            userId: user.id
          })
        })

        socket.on(SocketEvents.USER_TYPING_STOP, (payload: { conversationId: string }) => {
          const user = connectedUsers.get(socket.id)
          if (!user) return
          socket.to(`conversation:${payload.conversationId}`).emit(SocketEvents.USER_TYPING_STOP, {
            conversationId: payload.conversationId,
            userId: user.id
          })
        })

        // Call events
        socket.on(SocketEvents.CALL_INITIATE, async (payload: { callId: string; conversationId: string }) => {
          const user = connectedUsers.get(socket.id)
          if (!user) return

          try {
            const call = await prisma.call.findUnique({
              where: { id: payload.callId },
              include: {
                initiator: { select: { id: true, username: true, displayName: true, avatar: true } },
                conversation: { include: { members: { select: { userId: true } } } }
              }
            })

            if (!call) return

            if (!activeCalls.has(payload.callId)) {
              activeCalls.set(payload.callId, new Set())
            }
            activeCalls.get(payload.callId)!.add(socket.id)
            socket.join(`call:${payload.callId}`)

            const otherMemberIds = call.conversation.members
              .filter(m => m.userId !== user.id)
              .map(m => m.userId)

            for (const [socketId, connectedUser] of connectedUsers) {
              if (otherMemberIds.includes(connectedUser.id)) {
                io!.to(socketId).emit(SocketEvents.CALL_RING, {
                  call,
                  callerId: user.id,
                  callerName: call.initiator.displayName || call.initiator.username
                })
              }
            }
          } catch (error) {
            console.error('[Socket.IO] Call initiate error:', error)
          }
        })

        socket.on(SocketEvents.CALL_ACCEPT, async (payload: { callId: string }) => {
          const user = connectedUsers.get(socket.id)
          if (!user) return

          if (!activeCalls.has(payload.callId)) {
            activeCalls.set(payload.callId, new Set())
          }
          activeCalls.get(payload.callId)!.add(socket.id)
          socket.join(`call:${payload.callId}`)

          socket.to(`call:${payload.callId}`).emit(SocketEvents.CALL_PARTICIPANT_JOIN, {
            callId: payload.callId,
            participant: { userId: user.id }
          })
        })

        socket.on(SocketEvents.CALL_DECLINE, (payload: { callId: string }) => {
          const user = connectedUsers.get(socket.id)
          if (!user) return
          io!.to(`call:${payload.callId}`).emit(SocketEvents.CALL_DECLINE, {
            callId: payload.callId,
            userId: user.id
          })
        })

        socket.on(SocketEvents.CALL_END, async (payload: { callId: string }) => {
          const user = connectedUsers.get(socket.id)
          if (!user) return

          io!.to(`call:${payload.callId}`).emit(SocketEvents.CALL_END, {
            callId: payload.callId,
            endedBy: user.id
          })

          activeCalls.delete(payload.callId)
          const sockets = await io!.in(`call:${payload.callId}`).fetchSockets()
          sockets.forEach(s => s.leave(`call:${payload.callId}`))
        })

        socket.on(SocketEvents.CALL_SIGNAL, (payload: { callId: string; toUserId: string; type: string; payload: any }) => {
          const user = connectedUsers.get(socket.id)
          if (!user) return

          for (const [socketId, connectedUser] of connectedUsers) {
            if (connectedUser.id === payload.toUserId) {
              io!.to(socketId).emit(SocketEvents.CALL_SIGNAL, {
                callId: payload.callId,
                fromUserId: user.id,
                type: payload.type,
                payload: payload.payload
              })
              break
            }
          }
        })

        const handleMediaToggle = (event: string) => (payload: { callId: string }) => {
          const user = connectedUsers.get(socket.id)
          if (!user) return
          socket.to(`call:${payload.callId}`).emit(event, {
            callId: payload.callId,
            userId: user.id
          })
        }

        socket.on(SocketEvents.CALL_MUTE, handleMediaToggle(SocketEvents.CALL_MUTE))
        socket.on(SocketEvents.CALL_UNMUTE, handleMediaToggle(SocketEvents.CALL_UNMUTE))
        socket.on(SocketEvents.CALL_VIDEO_ON, handleMediaToggle(SocketEvents.CALL_VIDEO_ON))
        socket.on(SocketEvents.CALL_VIDEO_OFF, handleMediaToggle(SocketEvents.CALL_VIDEO_OFF))

        socket.on(SocketEvents.CALL_ROOM_JOIN, async (payload: { callId: string }) => {
          const user = connectedUsers.get(socket.id)
          if (!user) return

          if (!activeCalls.has(payload.callId)) {
            activeCalls.set(payload.callId, new Set())
          }
          activeCalls.get(payload.callId)!.add(socket.id)
          socket.join(`call:${payload.callId}`)

          const participants = await prisma.callParticipant.findMany({
            where: { callId: payload.callId, leftAt: null },
            include: {
              user: { select: { id: true, username: true, displayName: true, avatar: true } }
            }
          })

          socket.emit(SocketEvents.CALL_ROOM_PARTICIPANTS, {
            callId: payload.callId,
            participants: participants.map(p => ({
              participantId: p.id,
              userId: p.user.id,
              username: p.user.username,
              displayName: p.user.displayName,
              avatar: p.user.avatar
            }))
          })

          const joiningUser = await prisma.user.findUnique({
            where: { id: user.id },
            select: { id: true, username: true, displayName: true, avatar: true }
          })

          socket.to(`call:${payload.callId}`).emit(SocketEvents.CALL_PARTICIPANT_JOIN, {
            callId: payload.callId,
            participant: joiningUser
          })
        })

        // Disconnect handler
        socket.on('disconnect', async () => {
          const user = connectedUsers.get(socket.id)
          if (user) {
            console.log('[Socket.IO] User disconnected:', user.id)

            await prisma.user.update({
              where: { id: user.id },
              data: { status: 'OFFLINE', lastSeen: new Date() }
            }).catch(() => {})

            user.conversationIds.forEach(convId => {
              socket.to(`conversation:${convId}`).emit(SocketEvents.USER_OFFLINE, {
                userId: user.id
              })
            })

            for (const [callId, socketIds] of activeCalls) {
              if (socketIds.has(socket.id)) {
                socketIds.delete(socket.id)
                io!.to(`call:${callId}`).emit(SocketEvents.CALL_PARTICIPANT_LEAVE, {
                  callId,
                  participantId: user.id
                })
              }
            }

            connectedUsers.delete(socket.id)
          }
        })
      } catch (error) {
        console.error('[Socket.IO] Connection setup error:', error)
        socket.disconnect()
      }
    })

    console.log('[Socket.IO Module] Server initialized successfully')
  }

  setupSocketIO().catch(console.error)
}
