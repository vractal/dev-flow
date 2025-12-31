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
    // Move child folders to parent (or root if no parent)
    const folder = await Folder.findById(id)
    if (!folder) {
      throw createError({ statusCode: 404, message: 'Folder not found' })
    }

    // Update child folders to point to this folder's parent
    await Folder.updateMany(
      { parent: id },
      { $set: { parent: folder.parent || null } }
    )

    // Update notes in this folder to have no folder (move to root)
    await Note.updateMany(
      { folder: id },
      { $set: { folder: null } }
    )

    // Delete the folder
    await Folder.findByIdAndDelete(id)

    return { success: true }
  } catch (error: any) {
    if (error.statusCode) throw error
    throw createError({ statusCode: 500, message: error.message })
  }
})
