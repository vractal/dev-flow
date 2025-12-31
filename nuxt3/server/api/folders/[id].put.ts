import Folder from '~/server/models/Folder'
import { requireAuth } from '~/server/utils/auth'

export default defineEventHandler(async (event) => {
  await requireAuth(event)
  const id = getRouterParam(event, 'id')
  const body = await readBody(event)

  if (!id) {
    throw createError({ statusCode: 400, message: 'Folder ID is required' })
  }

  try {
    const folder = await Folder.findByIdAndUpdate(
      id,
      {
        $set: {
          name: body.name,
          parent: body.parent || null,
          icon: body.icon,
          color: body.color,
          order: body.order,
        },
      },
      { new: true }
    )

    if (!folder) {
      throw createError({ statusCode: 404, message: 'Folder not found' })
    }

    return {
      id: folder._id.toString(),
      _id: folder._id.toString(),
      name: folder.name,
      parent: folder.parent?.toString() || null,
      icon: folder.icon,
      color: folder.color,
      order: folder.order,
      organization: folder.organization?.toString(),
      createdAt: folder.createdAt,
      updatedAt: folder.updatedAt,
    }
  } catch (error: any) {
    if (error.statusCode) throw error
    throw createError({ statusCode: 500, message: error.message })
  }
})
