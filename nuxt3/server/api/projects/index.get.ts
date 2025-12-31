import Project from '~/server/models/Project'

export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const filter: Record<string, any> = { archived: false }

  if (query.organizationId) {
    filter.organization = query.organizationId
  }

  try {
    const projects = await Project.find(filter)
      .populate('organization')
      .sort({ name: 1 })

    return projects
  } catch (error: any) {
    throw createError({ statusCode: 500, message: error.message })
  }
})
