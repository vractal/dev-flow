import Folder from '~/server/models/Folder'
import { requireAuth } from '~/server/utils/auth'

export default defineEventHandler(async (event) => {
  await requireAuth(event)
  const query = getQuery(event)
  const organizationId = query.organization as string

  if (!organizationId) {
    throw createError({ statusCode: 400, message: 'Organization ID is required' })
  }

  try {
    const folders = await Folder.find({
      organization: organizationId,
      archived: { $ne: true },
    })
      .sort({ order: 1, name: 1 })
      .lean()

    return folders.map((folder: any) => ({
      id: folder._id.toString(),
      _id: folder._id.toString(),
      name: folder.name,
      parent: folder.parent?.toString() || null,
      children: (folder.children || []).map((child: any) => ({
        item: child.item?.toString(),
        itemType: child.itemType,
        order: child.order,
        addedAt: child.addedAt,
        title: child.title,
        icon: child.icon,
        color: child.color,
      })),
      icon: folder.icon,
      color: folder.color,
      order: folder.order,
      organization: folder.organization?.toString(),
      uri: folder.uri,
      typeUri: folder.typeUri,
      createdAt: folder.createdAt,
      updatedAt: folder.updatedAt,
    }))
  } catch (error: any) {
    throw createError({ statusCode: 500, message: error.message })
  }
})
