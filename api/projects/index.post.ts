import Project from '~/server/models/Project'
import slugify from 'slugify'

export default defineEventHandler(async (event) => {
  const body = await readBody(event)

  if (!body.name || !body.organization) {
    throw createError({ statusCode: 400, message: 'Name and organization are required' })
  }

  try {
    const slug = slugify(body.name, { lower: true, strict: true })

    const project = new Project({
      ...body,
      slug,
    })

    const saved = await project.save()
    const populated = await Project.findById(saved._id).populate('organization')

    setResponseStatus(event, 201)
    return populated
  } catch (error: any) {
    if (error.code === 11000) {
      throw createError({ statusCode: 422, message: 'Project name already exists in this organization' })
    }
    throw createError({ statusCode: 400, message: error.message })
  }
})
