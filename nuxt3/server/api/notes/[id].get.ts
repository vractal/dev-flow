import Note from '~/server/models/Note'
import { requireAuth } from '~/server/utils/auth'

export default defineEventHandler(async (event) => {
  await requireAuth(event)
  const id = getRouterParam(event, 'id')

  if (!id) {
    throw createError({ statusCode: 400, message: 'Note ID is required' })
  }

  const note = await Note.findById(id)

  if (!note) {
    throw createError({ statusCode: 404, message: 'Note not found' })
  }

  return {
    id: note._id.toString(),
    _id: note._id.toString(),
    title: note.title,
    type: note.type || 'markdown',
    content: note.content,
    blocks: note.blocks,
    folder: note.folder?.toString() || null,
    icon: note.icon,
    cover: note.cover,
    tags: note.tags,
    organization: note.organization?.toString(),
    createdAt: note.createdAt,
    updatedAt: note.updatedAt,
  }
})
