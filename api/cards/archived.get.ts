import Card from '~/server/models/Card'
import mongoose from 'mongoose'

export default defineEventHandler(async (event) => {
  const t0 = Date.now()
  const query = getQuery(event)

  const matchStage: Record<string, any> = { archived: true }

  if (query.organization || query.organizationId) {
    matchStage.organization = new mongoose.Types.ObjectId(String(query.organization || query.organizationId))
  }

  if (query.project || query.projectId) {
    matchStage.project = new mongoose.Types.ObjectId(String(query.project || query.projectId))
  }

  try {
    const cards = await Card.find(matchStage)
      .select('organization title status project members order createdAt updatedAt due_date tags time_spent time_estimate archived')
      .sort({ updatedAt: -1 })
      .populate('project', 'name color')
      .lean()

    const t1 = Date.now()
    console.log(`[API /cards/archived] Query: ${t1 - t0}ms, ${cards.length} archived cards`)

    return cards
  } catch (error: any) {
    console.error('[API /cards/archived] Error:', error.message)
    throw createError({ statusCode: 500, statusMessage: error.message || 'Unknown error' })
  }
})
