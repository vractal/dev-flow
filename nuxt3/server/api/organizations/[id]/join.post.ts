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
    // Check if already a member
    const existingOrg = await Organization.findById(orgId)
    if (!existingOrg) {
      throw createError({ statusCode: 404, message: 'Organization not found' })
    }

    const isMember = existingOrg.members.some(
      (m: any) => m.toString() === user._id.toString()
    )
    if (isMember) {
      throw createError({ statusCode: 400, message: 'Already a member of this organization' })
    }

    // Add user to organization members
    const organization = await Organization.findByIdAndUpdate(
      orgId,
      { $addToSet: { members: user._id } },
      { new: true }
    ).populate('members', 'name email username avatarUrl')

    // Add organization to user's organizations
    await Profile.findByIdAndUpdate(
      user._id,
      { $addToSet: { organizations: orgId } }
    )

    return organization
  } catch (error: any) {
    if (error.statusCode) throw error
    throw createError({ statusCode: 500, message: error.message })
  }
})
