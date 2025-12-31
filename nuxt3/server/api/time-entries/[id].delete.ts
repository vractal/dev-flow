import TimeEntry from '~/server/models/TimeEntry'

export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, 'id')

  try {
    const deleted = await TimeEntry.findByIdAndDelete(id)

    if (!deleted) {
      throw createError({ statusCode: 404, message: 'TimeEntry not found' })
    }

    return { message: 'Deleted successfully', id }
  } catch (error: any) {
    if (error.statusCode) throw error
    throw createError({ statusCode: 500, message: error.message })
  }
})
