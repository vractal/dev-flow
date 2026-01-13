import Folder from '~/server/models/Folder'
import Note from '~/server/models/Note'
import { requireAuth } from '~/server/utils/auth'

/**
 * Add a child item to a folder
 *
 * Body:
 * - item: string - ID of the item to add
 * - itemType: 'note' | 'folder' | 'link' | 'embed' | 'card'
 * - order?: number - Optional order position
 */
export default defineEventHandler(async (event) => {
  await requireAuth(event)
  const folderId = getRouterParam(event, 'id')
  const body = await readBody(event)

  if (!folderId) {
    throw createError({ statusCode: 400, message: 'Folder ID is required' })
  }

  const { item, itemType, order } = body

  if (!item || !itemType) {
    throw createError({ statusCode: 400, message: 'item and itemType are required' })
  }

  try {
    const folder = await Folder.findById(folderId)
    if (!folder) {
      throw createError({ statusCode: 404, message: 'Folder not found' })
    }

    // Check if item is already in folder
    const alreadyInFolder = folder.children?.some(
      (c: any) => c.item.toString() === item
    )
    if (alreadyInFolder) {
      throw createError({ statusCode: 409, message: 'Item already in folder' })
    }

    // Get item metadata for caching
    let metadata: Record<string, any> = {}

    if (itemType === 'note') {
      const note = await Note.findById(item)
      if (!note) {
        throw createError({ statusCode: 404, message: 'Note not found' })
      }
      metadata = { title: note.title, icon: note.icon }

      // Add backlink to note
      await Note.findByIdAndUpdate(item, {
        $push: {
          backlinks: {
            source: folderId,
            sourceType: 'folder',
            context: 'child',
            createdAt: new Date(),
          },
        },
        // Also update legacy folder field during migration period
        $set: { folder: folderId },
      })
    } else if (itemType === 'folder') {
      const subfolder = await Folder.findById(item)
      if (!subfolder) {
        throw createError({ statusCode: 404, message: 'Subfolder not found' })
      }
      metadata = { title: subfolder.name, icon: subfolder.icon, color: subfolder.color }

      // Update subfolder's parent
      await Folder.findByIdAndUpdate(item, { $set: { parent: folderId } })
    }

    // Add to children
    const childOrder = order ?? (folder.children?.length || 0)
    folder.children = folder.children || []
    folder.children.push({
      item,
      itemType,
      order: childOrder,
      addedAt: new Date(),
      ...metadata,
    })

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
