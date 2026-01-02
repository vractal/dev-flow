import Card from '~/server/models/Card'

export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const filter: Record<string, any> = { archived: false }

  if (query.organization || query.organizationId) {
    filter.organization = query.organization || query.organizationId
  }

  if (query.project || query.projectId) {
    filter.project = query.project || query.projectId
  }

  if (query.status) {
    filter.status = query.status
  }

  try {
    const cards = await Card.find(filter)
      .populate('project', 'name color slug')
      .select('title status project members order createdAt due_date tags time_spent time_estimate note test_instructions reviewed')
      .sort({ order: 1, createdAt: -1 })
      .limit(500)
      .lean()

    return cards
  } catch (error: any) {
    console.error('[API /cards] Error:', error.message)
    throw createError({ statusCode: 500, message: error.message })
  }
})
