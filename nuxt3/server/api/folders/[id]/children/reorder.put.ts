import Folder from '~/server/models/Folder'
import { requireAuth } from '~/server/utils/auth'

/**
 * Reorder children within a folder
 *
 * Body:
 * - childIds: string[] - Ordered array of child item IDs
 */
export default defineEventHandler(async (event) => {
  await requireAuth(event)
  const folderId = getRouterParam(event, 'id')
  const body = await readBody(event)

  if (!folderId) {
    throw createError({ statusCode: 400, message: 'Folder ID is required' })
  }

  const { childIds } = body

  if (!childIds || !Array.isArray(childIds)) {
    throw createError({ statusCode: 400, message: 'childIds array is required' })
  }

  try {
    const folder = await Folder.findById(folderId)
    if (!folder) {
      throw createError({ statusCode: 404, message: 'Folder not found' })
    }

    // Reorder children based on provided order
    const reorderedChildren = childIds.map((id: string, index: number) => {
      const child = folder.children?.find(
        (c: any) => c.item.toString() === id
      )
      if (child) {
        return {
          ...child.toObject(),
          order: index,
        }
      }
      return null
    }).filter(Boolean)

    // Add any children not in the list at the end
    const remainingChildren = folder.children?.filter(
      (c: any) => !childIds.includes(c.item.toString())
    ) || []

    remainingChildren.forEach((c: any, i: number) => {
      reorderedChildren.push({
        ...c.toObject(),
        order: reorderedChildren.length + i,
      })
    })

    folder.children = reorderedChildren
    await folder.save()

    return {
      id: folder._id.toString(),
      _id: folder._id.toString(),
      name: folder.name,
      parent: folder.parent?.toString() || null,
      children: folder.children.map((child: any) => ({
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
      createdAt: folder.createdAt,
      updatedAt: folder.updatedAt,
    }
  } catch (error: any) {
    if (error.statusCode) throw error
    throw createError({ statusCode: 500, message: error.message })
  }
})
