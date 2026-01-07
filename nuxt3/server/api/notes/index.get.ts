import Note from '~/server/models/Note'
import { requireAuth } from '~/server/utils/auth'

export default defineEventHandler(async (event) => {
  await requireAuth(event)
  const query = getQuery(event)

  const filter: Record<string, any> = {
    archived: { $ne: true },
  }

  if (query.organization) {
    filter.organization = query.organization
  }

  if (query.folder) {
    filter.folder = query.folder
  } else if (query.root === 'true') {
    filter.folder = null
  }

  const notes = await Note.find(filter).sort({ updatedAt: -1 }).lean()

  return notes.map((note: any) => ({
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
  }))
})
