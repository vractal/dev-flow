import Card from '~/server/models/Card'

export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, 'id')

  try {
    const card = await Card.findById(id)
      .populate('project')
      .populate('organization')
      .populate('members', 'name email username avatarUrl')
      .populate('timeEntries')

    if (!card) {
      throw createError({ statusCode: 404, message: 'Card not found' })
    }

    return card
  } catch (error: any) {
    if (error.statusCode) throw error
    throw createError({ statusCode: 500, message: error.message })
  }
})
