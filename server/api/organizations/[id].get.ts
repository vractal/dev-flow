import Organization from '~/server/models/Organization'

export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, 'id')

  try {
    const organization = await Organization.findById(id)
      .populate('members', 'name email username avatarUrl')
      .populate('projects')

    if (!organization) {
      throw createError({ statusCode: 404, message: 'Organization not found' })
    }

    return organization
  } catch (error: any) {
    if (error.statusCode) throw error
    throw createError({ statusCode: 500, message: error.message })
  }
})
