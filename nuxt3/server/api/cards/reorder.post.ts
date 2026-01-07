import Card from '~/server/models/Card'
import { requireAuth } from '~/server/utils/auth'

interface ReorderUpdate {
  _id: string
  order: number
  status?: string
}

export default defineEventHandler(async (event) => {
  await requireAuth(event)
  const body = await readBody(event)

  const updates = body.updates as ReorderUpdate[]

  if (!updates || !Array.isArray(updates)) {
    throw createError({
      statusCode: 400,
      message: 'updates array is required'
    })
  }

  try {
    // Perform batch update using bulkWrite for efficiency
    const bulkOps = updates.map(update => ({
      updateOne: {
        filter: { _id: update._id },
        update: {
          $set: {
            order: update.order,
            ...(update.status && { status: update.status })
          },
          $inc: { _version: 1 }
        }
      }
    }))

    const result = await Card.bulkWrite(bulkOps)

    return {
      success: true,
      modified: result.modifiedCount
    }
  } catch (error: any) {
    throw createError({
      statusCode: 500,
      message: error.message
    })
  }
})
