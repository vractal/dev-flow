import Folder from '~/server/models/Folder'
import Note from '~/server/models/Note'
import { requireAuth } from '~/server/utils/auth'

/**
 * Remove a child item from a folder
 * This removes the item from the folder but doesn't delete the item itself
 */
export default defineEventHandler(async (event) => {
  await requireAuth(event)
  const folderId = getRouterParam(event, 'id')
  const itemId = getRouterParam(event, 'itemId')

  if (!folderId || !itemId) {
    throw createError({ statusCode: 400, message: 'Folder ID and Item ID are required' })
  }

  try {
    const folder = await Folder.findById(folderId)
    if (!folder) {
      throw createError({ statusCode: 404, message: 'Folder not found' })
    }

    // Find the child
    const childIndex = folder.children?.findIndex(
      (c: any) => c.item.toString() === itemId
    )

    if (childIndex === undefined || childIndex === -1) {
      throw createError({ statusCode: 404, message: 'Child not found in folder' })
    }

    const child = folder.children[childIndex]

    // Remove backlink from item (for notes)
    if (child.itemType === 'note') {
      await Note.findByIdAndUpdate(itemId, {
        $pull: { backlinks: { source: folderId, sourceType: 'folder' } },
        // Also clear legacy folder field during migration period
        $set: { folder: null },
      })
    }

    // Update subfolder's parent to null (for folders)
    if (child.itemType === 'folder') {
      await Folder.findByIdAndUpdate(itemId, { $set: { parent: null } })
    }

    // Remove from children
    folder.children.splice(childIndex, 1)
    await folder.save()

    return { success: true }
  } catch (error: any) {
    if (error.statusCode) throw error
    throw createError({ statusCode: 500, message: error.message })
  }
})
