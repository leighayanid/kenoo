import prisma from '~~/server/utils/database'
import { getUserFromEvent } from '~~/server/utils/auth'

export default defineEventHandler(async (event) => {
  const user = await getUserFromEvent(event)

  if (!user) {
    throw createError({
      statusCode: 401,
      message: 'Unauthorized'
    })
  }

  const query = getQuery(event)
  const searchQuery = query.q as string

  if (!searchQuery || searchQuery.length < 2) {
    return []
  }

  // Search for users by username or display name
  const users = await prisma.user.findMany({
    where: {
      AND: [
        { id: { not: user.id } }, // Exclude self
        {
          OR: [
            { username: { contains: searchQuery, mode: 'insensitive' } },
            { displayName: { contains: searchQuery, mode: 'insensitive' } },
            { email: { equals: searchQuery, mode: 'insensitive' } }
          ]
        }
      ]
    },
    select: {
      id: true,
      username: true,
      displayName: true,
      bio: true,
      location: true,
      avatar: true,
      status: true,
      statusMessage: true
    },
    take: 20
  })

  return users
})
