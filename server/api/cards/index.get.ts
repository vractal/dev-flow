import Card from '~/server/models/Card'
import mongoose from 'mongoose'

export default defineEventHandler(async (event) => {
  const timings: Record<string, number> = {}
  const t0 = Date.now()

  // Check mongoose connection state
  const connState = mongoose.connection.readyState
  timings.connectionState = connState // 0=disconnected, 1=connected, 2=connecting, 3=disconnecting

  const query = getQuery(event)

  const matchStage: Record<string, any> = { archived: false }

  if (query.organization || query.organizationId) {
    matchStage.organization = new mongoose.Types.ObjectId(String(query.organization || query.organizationId))
  }

  if (query.project || query.projectId) {
    matchStage.project = new mongoose.Types.ObjectId(String(query.project || query.projectId))
  }

  if (query.status) {
    matchStage.status = query.status
  }

  timings.setup = Date.now() - t0

  try {
    // Time the raw query
    const t1 = Date.now()

    // Use aggregation to conditionally include note/test_instructions
    // Only include if under 10KB, otherwise return marker for fetch-on-edit
    const NOTE_SIZE_LIMIT = 10000 // 10KB

    const cards = await Card.aggregate([
      { $match: matchStage },
      {
        $project: {
          organization: 1,
          title: 1,
          status: 1,
          project: 1,
          members: 1,
          order: 1,
          createdAt: 1,
          due_date: 1,
          tags: 1,
          time_spent: 1,
          time_estimate: 1,
          reviewed: 1,
          // Include note only if small, otherwise marker
          note: {
            $cond: {
              if: { $lte: [{ $strLenCP: { $ifNull: ['$note', ''] } }, NOTE_SIZE_LIMIT] },
              then: '$note',
              else: '__LARGE_NOTE__'
            }
          },
          // Same for test_instructions
          test_instructions: {
            $cond: {
              if: { $lte: [{ $strLenCP: { $ifNull: ['$test_instructions', ''] } }, NOTE_SIZE_LIMIT] },
              then: '$test_instructions',
              else: '__LARGE_NOTE__'
            }
          }
        }
      },
      { $sort: { order: 1 } }
    ])
    timings.mongoQuery = Date.now() - t1

    // Time serialization
    const t2 = Date.now()
    const jsonSize = JSON.stringify(cards).length
    timings.serialization = Date.now() - t2

    timings.total = Date.now() - t0
    timings.cardCount = cards.length
    timings.payloadKB = Math.round(jsonSize / 1024)

    console.log(`[API /cards] Timings:`, JSON.stringify(timings))

    return cards
  } catch (error: any) {
    console.error('[API /cards] Error:', error.message)
    throw createError({ statusCode: 500, statusMessage: error.message || 'Unknown error' })
  }
})
