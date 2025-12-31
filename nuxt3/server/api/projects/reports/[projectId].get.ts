import Report from '~/server/models/Report'

export default defineEventHandler(async (event) => {
  const projectId = getRouterParam(event, 'projectId')

  if (!projectId) {
    throw createError({ statusCode: 400, message: 'Project ID is required' })
  }

  try {
    const reports = await Report.find({ project: projectId })
      .sort({ createdAt: -1 })

    return reports
  } catch (error: any) {
    throw createError({ statusCode: 500, message: error.message })
  }
})
