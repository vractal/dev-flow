import Report from '~/server/models/Report'

export default defineEventHandler(async (event) => {
  const projectId = getRouterParam(event, 'id')
  const body = await readBody(event)

  if (!projectId) {
    throw createError({ statusCode: 400, message: 'Project ID is required' })
  }

  if (!body.title || !body.html) {
    throw createError({ statusCode: 400, message: 'Title and HTML content are required' })
  }

  try {
    const report = await Report.create({
      project: projectId,
      title: body.title,
      html: body.html,
    })

    return report
  } catch (error: any) {
    throw createError({ statusCode: 500, message: error.message })
  }
})
