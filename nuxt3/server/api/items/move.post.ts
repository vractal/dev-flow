import Folder from '~/server/models/Folder'
import Note from '~/server/models/Note'
import { requireAuth } from '~/server/utils/auth'

/**
 * Move an item (note or folder) to a different folder
 *
 * Body:
 * - itemId: string - ID of the item to move
 * - itemType: 'note' | 'folder' - Type of the item
 * - fromFolderId: string | null - Current parent folder (null if at root)
 * - toFolderId: string | null - Target folder (null to move to root)
 * - order?: number - Optional order position in target folder
 */
export default defineEventHandler(async (event) => {
  await requireAuth(event)
  const body = await readBody(event)

  const { itemId, itemType, fromFolderId, toFolderId, order } = body

  if (!itemId || !itemType) {
    throw createError({ statusCode: 400, message: 'itemId and itemType are required' })
  }

  if (!['note', 'folder'].includes(itemType)) {
    throw createError({ statusCode: 400, message: 'itemType must be "note" or "folder"' })
  }

  try {
    // Get metadata for the item being moved
    let metadata: Record<string, any> = {}

    if (itemType === 'note') {
      const note = await Note.findById(itemId)
      if (!note) {
        throw createError({ statusCode: 404, message: 'Note not found' })
      }
      metadata = { title: note.title, icon: note.icon }
    } else if (itemType === 'folder') {
      const folder = await Folder.findById(itemId)
      if (!folder) {
        throw createError({ statusCode: 404, message: 'Folder not found' })
      }
      metadata = { title: folder.name, icon: folder.icon, color: folder.color }
    }

    // Remove from source folder's children array
    if (fromFolderId) {
      await Folder.findByIdAndUpdate(fromFolderId, {
        $pull: { children: { item: itemId } },
      })
    }

    // Remove backlink from source folder (for notes)
    if (itemType === 'note' && fromFolderId) {
      await Note.findByIdAndUpdate(itemId, {
        $pull: { backlinks: { source: fromFolderId, sourceType: 'folder' } },
      })
    }

    // Add to target folder's children array
    if (toFolderId) {
      const toFolder = await Folder.findById(toFolderId)
      if (!toFolder) {
        throw createError({ statusCode: 404, message: 'Target folder not found' })
      }

      // Calculate order if not provided
      const childOrder = order ?? (toFolder.children?.length || 0)

      await Folder.findByIdAndUpdate(toFolderId, {
        $push: {
          children: {
            item: itemId,
            itemType,
            order: childOrder,
            addedAt: new Date(),
            ...metadata,
          },
        },
      })

      // Add backlink to note
      if (itemType === 'note') {
        await Note.findByIdAndUpdate(itemId, {
          $push: {
            backlinks: {
              source: toFolderId,
              sourceType: 'folder',
              context: 'child',
              createdAt: new Date(),
            },
          },
          // Also update legacy folder field during migration period
          $set: { folder: toFolderId },
        })
      }

      // Update folder's parent reference
      if (itemType === 'folder') {
        await Folder.findByIdAndUpdate(itemId, {
          $set: { parent: toFolderId },
        })
      }
    } else {
      // Moving to root (no target folder)
      if (itemType === 'note') {
        await Note.findByIdAndUpdate(itemId, {
          $set: { folder: null },
        })
      } else if (itemType === 'folder') {
        await Folder.findByIdAndUpdate(itemId, {
          $set: { parent: null },
        })
      }
    }

    return { success: true }
  } catch (error: any) {
    if (error.statusCode) throw error
    throw createError({ statusCode: 500, message: error.message })
  }
})
