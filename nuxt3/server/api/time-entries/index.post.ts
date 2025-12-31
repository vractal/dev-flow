import TimeEntry from '~/server/models/TimeEntry'

export default defineEventHandler(async (event) => {
  const body = await readBody(event)

  // Handle empty endTime
  if (body.endTime === '' || body.endTime === 'null') {
    body.endTime = null
  }

  // TODO: Get userId from authenticated user
  // const user = await requireAuth(event)
  // body.userId = user._id

  try {
    const entry = new TimeEntry(body)
    const saved = await entry.save()

    // Return with populated fields
    const populated = await TimeEntry.findById(saved._id)
      .populate('cardId')
      .populate('projectId')
      .populate('userId', 'name email username avatarUrl')

    setResponseStatus(event, 201)
    return populated
  } catch (error: any) {
    throw createError({ statusCode: 400, message: error.message })
  }
})
