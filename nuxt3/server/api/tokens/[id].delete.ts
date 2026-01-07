import { requireAuth } from '~/server/utils/auth'
import ApiToken from '~/server/models/ApiToken'

export default defineEventHandler(async (event) => {
  const user = await requireAuth(event)
  const id = getRouterParam(event, 'id')

  const apiToken = await ApiToken.findOne({
    _id: id,
    userId: user._id,
  })

  if (!apiToken) {
    throw createError({ statusCode: 404, message: 'Token not found' })
  }

  await apiToken.deleteOne()

  return { success: true }
})
