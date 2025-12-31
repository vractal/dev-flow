import Project from '~/server/models/Project'

export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, 'id')
  const body = await readBody(event)

  const project = await Project.findByIdAndUpdate(id, body, { new: true })

  if (!project) {
    throw createError({ statusCode: 404, message: 'Project not found' })
  }

  return project
})
