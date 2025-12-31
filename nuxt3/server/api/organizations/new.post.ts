import Organization from '~/server/models/Organization'
import Profile from '~/server/models/Profile'
import { requireAuth } from '~/server/utils/auth'

export default defineEventHandler(async (event) => {
  const user = await requireAuth(event)
  const body = await readBody(event)

  if (!body.name) {
    throw createError({ statusCode: 400, message: 'Name is required' })
  }

  try {
    // Create the organization
    const organization = new Organization({
      name: body.name,
      description: body.description || '',
      creator: user._id,
      members: [user._id],
    })

    await organization.save()

    // Add organization to user's organizations
    await Profile.findByIdAndUpdate(user._id, {
      $addToSet: { organizations: organization._id },
    })

    // Return populated organization
    const populated = await Organization.findById(organization._id)
      .populate('members', 'name email username avatarUrl')
      .populate('creator', 'name email username avatarUrl')

    return populated
  } catch (error: any) {
    throw createError({ statusCode: 500, message: error.message })
  }
})
