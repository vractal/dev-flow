import Card from '~/server/models/Card'

export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, 'id')
  const body = await readBody(event)

  try {
    const card = await Card.findById(id)

    if (!card) {
      throw createError({ statusCode: 404, message: 'Card not found' })
    }

    Object.assign(card, body)
    const updated = await card.save()

    const populated = await Card.findById(updated._id)
      .populate('project')
      .populate('organization')
      .populate('members', 'name email username avatarUrl')

    return populated
  } catch (error: any) {
    if (error.statusCode) throw error
    throw createError({ statusCode: 400, message: error.message })
  }
})
