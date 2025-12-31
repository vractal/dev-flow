import Card from '~/server/models/Card'

export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const filter: Record<string, any> = { archived: false }

  // Support both 'organization' and 'organizationId' param names
  if (query.organization || query.organizationId) {
    filter.organization = query.organization || query.organizationId
  }

  // Support both 'project' and 'projectId' param names
  if (query.project || query.projectId) {
    filter.project = query.project || query.projectId
  }

  if (query.status) {
    filter.status = query.status
  }

  try {
    const cards = await Card.find(filter)
      .populate('project')
      .populate('organization')
      .populate('members', 'name email username avatarUrl')
      .sort({ order: 1, createdAt: -1 })

    return cards
  } catch (error: any) {
    throw createError({ statusCode: 500, message: error.message })
  }
})
