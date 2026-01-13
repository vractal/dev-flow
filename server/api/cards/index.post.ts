import Card from '~/server/models/Card'

export default defineEventHandler(async (event) => {
  const body = await readBody(event)

  if (!body.title || !body.project || !body.organization || !body.status) {
    throw createError({
      statusCode: 400,
      message: 'Title, project, organization, and status are required',
    })
  }

  try {
    const card = new Card(body)
    const saved = await card.save()

    const populated = await Card.findById(saved._id)
      .populate('project')
      .populate('organization')
      .populate('members', 'name email username avatarUrl')

    setResponseStatus(event, 201)
    return populated
  } catch (error: any) {
    throw createError({ statusCode: 400, message: error.message })
  }
})
