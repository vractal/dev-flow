import Card from '~/server/models/Card'

export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, 'id')

  try {
    // Soft delete - just archive the card
    const card = await Card.findByIdAndUpdate(
      id,
      { archived: true },
      { new: true }
    )

    if (!card) {
      throw createError({ statusCode: 404, message: 'Card not found' })
    }

    return { message: 'Card archived successfully', id }
  } catch (error: any) {
    if (error.statusCode) throw error
    throw createError({ statusCode: 500, message: error.message })
  }
})
