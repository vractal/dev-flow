import Comment from '~/server/models/Comment'
import { requireAuth } from '~/server/utils/auth'

export default defineEventHandler(async (event) => {
  const user = await requireAuth(event)
  const body = await readBody(event)

  const comment = await Comment.create({
    organization: body.organization,
    target: body.target,
    comment: body.comment || null,
    member: user._id,
    message: body.message,
  })

  return {
    _id: comment._id,
    target: comment.target,
    member: user._id?.toString(),
    message: comment.message,
    createdAt: comment.createdAt,
  }
})
