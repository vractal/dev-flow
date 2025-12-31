import TimeEntry from '~/server/models/TimeEntry'

export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, 'id')

  try {
    const entry = await TimeEntry.findById(id)
      .populate('cardId')
      .populate('projectId')
      .populate('userId', 'name email username avatarUrl')

    if (!entry) {
      throw createError({ statusCode: 404, message: 'TimeEntry not found' })
    }

    return entry
  } catch (error: any) {
    if (error.statusCode) throw error
    throw createError({ statusCode: 500, message: error.message })
  }
})
