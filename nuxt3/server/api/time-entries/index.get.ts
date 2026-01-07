import mongoose from 'mongoose'
import TimeEntry from '~/server/models/TimeEntry'

export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const filter: Record<string, any> = {}

  console.log('[TIME-ENTRIES API] Query params:', query)

  // Organization filter
  if (query.organizationId) {
    if (!mongoose.Types.ObjectId.isValid(query.organizationId as string)) {
      throw createError({ statusCode: 400, message: 'Invalid organizationId' })
    }
    filter.organizationId = query.organizationId
  }

  console.log('[TIME-ENTRIES API] Filter:', filter)

  // Date range filtering
  if (query.start && query.end) {
    filter.startTime = {
      $gte: new Date(query.start as string),
      $lte: new Date(query.end as string),
    }
  }

  // Card filter
  if (query.cardId) {
    if (!mongoose.Types.ObjectId.isValid(query.cardId as string)) {
      throw createError({ statusCode: 400, message: 'Invalid cardId' })
    }
    filter.cardId = query.cardId
  }

  // Project filter
  if (query.projectId) {
    if (!mongoose.Types.ObjectId.isValid(query.projectId as string)) {
      throw createError({ statusCode: 400, message: 'Invalid projectId' })
    }
    filter.projectId = query.projectId
  }

  // User filter
  if (query.userId) {
    if (!mongoose.Types.ObjectId.isValid(query.userId as string)) {
      throw createError({ statusCode: 400, message: 'Invalid userId' })
    }
    filter.userId = query.userId
  }

  try {
    const entries = await TimeEntry.find(filter)
      .populate('cardId')
      .populate('projectId')
      .populate('userId', 'name email username avatarUrl')
      .sort({ startTime: -1 })

    return entries
  } catch (error: any) {
    throw createError({ statusCode: 500, message: error.message })
  }
})
