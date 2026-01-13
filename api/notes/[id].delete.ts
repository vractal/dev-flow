import Note from '~/server/models/Note'
import { requireAuth } from '~/server/utils/auth'

export default defineEventHandler(async (event) => {
  await requireAuth(event)
  const id = getRouterParam(event, 'id')

  if (!id) {
    throw createError({ statusCode: 400, message: 'Note ID is required' })
  }

  const note = await Note.findByIdAndDelete(id)

  if (!note) {
    throw createError({ statusCode: 404, message: 'Note not found' })
  }

  return { success: true }
})
