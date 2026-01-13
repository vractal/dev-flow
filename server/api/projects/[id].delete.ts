import Project from '~/server/models/Project'

export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, 'id')

  const project = await Project.findByIdAndDelete(id)

  if (!project) {
    throw createError({ statusCode: 404, message: 'Project not found' })
  }

  return { success: true }
})
