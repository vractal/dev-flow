import Organization from '~/server/models/Organization'
import { requireAuth } from '~/server/utils/auth'

export default defineEventHandler(async (event) => {
  await requireAuth(event)
  const id = getRouterParam(event, 'id')
  const body = await readBody(event)

  if (!id) {
    throw createError({ statusCode: 400, message: 'Organization ID is required' })
  }

  try {
    const organization = await Organization.findByIdAndUpdate(
      id,
      { $set: { settings: body } },
      { new: true }
    ).populate('members', 'name email username avatarUrl')

    if (!organization) {
      throw createError({ statusCode: 404, message: 'Organization not found' })
    }

    return organization
  } catch (error: any) {
    throw createError({ statusCode: 500, message: error.message })
  }
})
