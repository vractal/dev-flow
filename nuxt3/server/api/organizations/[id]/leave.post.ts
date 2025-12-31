import Organization from '~/server/models/Organization'
import Profile from '~/server/models/Profile'
import { requireAuth } from '~/server/utils/auth'

export default defineEventHandler(async (event) => {
  const user = await requireAuth(event)
  const orgId = getRouterParam(event, 'id')

  if (!orgId) {
    throw createError({ statusCode: 400, message: 'Organization ID is required' })
  }

  try {
    // Remove user from organization members
    await Organization.findByIdAndUpdate(
      orgId,
      { $pull: { members: user._id } }
    )

    // Remove organization from user's organizations
    await Profile.findByIdAndUpdate(
      user._id,
      { $pull: { organizations: orgId } }
    )

    return { success: true }
  } catch (error: any) {
    throw createError({ statusCode: 500, message: error.message })
  }
})
