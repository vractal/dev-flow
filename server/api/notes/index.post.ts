import Note from '~/server/models/Note'
import { requireAuth } from '~/server/utils/auth'

export default defineEventHandler(async (event) => {
  const user = await requireAuth(event)
  const body = await readBody(event)

  if (!body.organization) {
    throw createError({ statusCode: 400, message: 'Organization ID is required' })
  }

  const note = await Note.create({
    organization: body.organization,
    creator: user._id,
    folder: body.folder || null,
    title: body.title || 'Sem titulo',
    type: body.type || 'markdown',
    content: body.content || '',
    blocks: body.blocks || [],
    icon: body.icon,
    cover: body.cover,
    tags: body.tags || [],
  })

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
