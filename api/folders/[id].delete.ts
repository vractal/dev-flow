import Folder from '~/server/models/Folder'
import Note from '~/server/models/Note'
import { requireAuth } from '~/server/utils/auth'

export default defineEventHandler(async (event) => {
  await requireAuth(event)
  const id = getRouterParam(event, 'id')

  if (!id) {
    throw createError({ statusCode: 400, message: 'Folder ID is required' })
  }

  try {
    const folder = await Folder.findById(id)
    if (!folder) {
      throw createError({ statusCode: 404, message: 'Folder not found' })
    }

    // Remove this folder from parent's children array
    if (folder.parent) {
      await Folder.findByIdAndUpdate(folder.parent, {
        $pull: { children: { item: folder._id } },
      })
    }

    // Move child folders to parent (or root if no parent)
    // Update their parent reference
    await Folder.updateMany(
      { parent: id },
      { $set: { parent: folder.parent || null } }
    )

    // Move child folders from this folder's children to grandparent's children
    if (folder.parent) {
      const childFolders = (folder.children || []).filter((c: any) => c.itemType === 'folder')
      for (const child of childFolders) {
        await Folder.findByIdAndUpdate(folder.parent, {
          $push: {
            children: {
              item: child.item,
              itemType: 'folder',
              order: child.order,
              addedAt: new Date(),
              title: child.title,
              icon: child.icon,
              color: child.color,
            },
          },
        })
      }
    }

    // Remove backlinks from notes that were in this folder
    const noteChildren = (folder.children || []).filter((c: any) => c.itemType === 'note')
    for (const child of noteChildren) {
      await Note.findByIdAndUpdate(child.item, {
        $pull: { backlinks: { source: folder._id, sourceType: 'folder' } },
      })
    }

    // Also handle legacy: update notes with folder field (for migration period)
    await Note.updateMany(
      { folder: id },
      {
        $set: { folder: null },
        $pull: { backlinks: { source: folder._id, sourceType: 'folder' } },
      }
    )

    // Delete the folder
    await Folder.findByIdAndDelete(id)

    return { success: true }
  } catch (error: any) {
    if (error.statusCode) throw error
    throw createError({ statusCode: 500, message: error.message })
  }
})
