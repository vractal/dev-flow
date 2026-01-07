import { requireAuth } from '~/server/utils/auth'
import ApiToken from '~/server/models/ApiToken'

export default defineEventHandler(async (event) => {
  const user = await requireAuth(event)
  const body = await readBody(event)

  if (!body.name) {
    throw createError({ statusCode: 400, message: 'Token name is required' })
  }

  const token = ApiToken.generateToken()

  const apiToken = new ApiToken({
    userId: user._id,
    token,
    name: body.name,
    expiresAt: body.expiresAt || null,
  })

  await apiToken.save()

  return {
    _id: apiToken._id,
    name: apiToken.name,
    token: apiToken.token,
    createdAt: apiToken.createdAt,
    expiresAt: apiToken.expiresAt,
  }
})
