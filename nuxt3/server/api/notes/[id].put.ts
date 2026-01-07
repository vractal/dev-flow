import Note from '~/server/models/Note'
import { requireAuth } from '~/server/utils/auth'

export default defineEventHandler(async (event) => {
  await requireAuth(event)
  const id = getRouterParam(event, 'id')
  const body = await readBody(event)

  if (!id) {
    throw createError({ statusCode: 400, message: 'Note ID is required' })
  }

  const updateData: Record<string, any> = {}

  if (body.title !== undefined) updateData.title = body.title
  if (body.content !== undefined) updateData.content = body.content
  if (body.blocks !== undefined) updateData.blocks = body.blocks
  if (body.folder !== undefined) updateData.folder = body.folder || null
  if (body.icon !== undefined) updateData.icon = body.icon
  if (body.cover !== undefined) updateData.cover = body.cover
  if (body.tags !== undefined) updateData.tags = body.tags
  if (body.archived !== undefined) updateData.archived = body.archived

  const note = await Note.findByIdAndUpdate(
    id,
    { $set: updateData },
    { new: true }
  )

  if (!note) {
    throw createError({ statusCode: 404, message: 'Note not found' })
  }

  return {
    id: note._id.toString(),
    _id: note._id.toString(),
    title: note.title,
    type: note.type,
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
