import TimeEntry from '~/server/models/TimeEntry'

export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, 'id')
  const body = await readBody(event)

  // Handle empty endTime
  if (body.endTime === '' || body.endTime === 'null') {
    body.endTime = null
  }

  try {
    const entry = await TimeEntry.findById(id)

    if (!entry) {
      throw createError({ statusCode: 404, message: 'TimeEntry not found' })
    }

    // Update fields
    Object.assign(entry, body)
    const updated = await entry.save()

    // Return with populated fields
    const populated = await TimeEntry.findById(updated._id)
      .populate('cardId')
      .populate('projectId')
      .populate('userId', 'name email username avatarUrl')

    return populated
  } catch (error: any) {
    if (error.statusCode) throw error
    throw createError({ statusCode: 400, message: error.message })
  }
})
