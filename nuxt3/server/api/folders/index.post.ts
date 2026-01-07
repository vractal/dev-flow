import Folder from '~/server/models/Folder'
import { requireAuth } from '~/server/utils/auth'

export default defineEventHandler(async (event) => {
  const user = await requireAuth(event)
  const body = await readBody(event)

  if (!body.organization) {
    throw createError({ statusCode: 400, message: 'Organization ID is required' })
  }

  if (!body.name) {
    throw createError({ statusCode: 400, message: 'Folder name is required' })
  }

  try {
    const folder = await Folder.create({
      organization: body.organization,
      creator: user._id,
      parent: body.parent || null,
      name: body.name,
      icon: body.icon || 'pi-folder',
      color: body.color,
      order: body.order || 0,
      children: [],
    })

    // If folder has a parent, add it to parent's children array
    if (body.parent) {
      await Folder.findByIdAndUpdate(body.parent, {
        $push: {
          children: {
            item: folder._id,
            itemType: 'folder',
            order: body.order || 0,
            addedAt: new Date(),
            title: folder.name,
            icon: folder.icon,
            color: folder.color,
          },
        },
      })
    }

    return {
      id: folder._id.toString(),
      _id: folder._id.toString(),
      name: folder.name,
      parent: folder.parent?.toString() || null,
      children: [],
      icon: folder.icon,
      color: folder.color,
      order: folder.order,
      organization: folder.organization?.toString(),
      uri: folder.uri,
      typeUri: folder.typeUri,
      createdAt: folder.createdAt,
      updatedAt: folder.updatedAt,
    }
  } catch (error: any) {
    throw createError({ statusCode: 500, message: error.message })
  }
})
