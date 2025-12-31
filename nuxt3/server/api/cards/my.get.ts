import Card from '~/server/models/Card'
import { requireAuth } from '~/server/utils/auth'

export default defineEventHandler(async (event) => {
  const user = await requireAuth(event)
  const query = getQuery(event)

  try {
    const filter: Record<string, any> = {
      archived: false,
      members: user._id,
    }

    if (query.organization) {
      filter.organization = query.organization
    }

    const cards = await Card.find(filter)
      .populate('project')
      .populate('organization')
      .populate('members', 'name email username avatarUrl')
      .sort({ order: 1, createdAt: -1 })

    // Group cards by status
    const backlog = cards.filter((c) => c.status === 'backlog' || c.status === 'todo')
    const active = cards.filter((c) => c.status === 'active' || c.status === 'developing')

    return { backlog, active }
  } catch (error: any) {
    throw createError({ statusCode: 500, message: error.message })
  }
})
