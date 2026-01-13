import Comment from '~/server/models/Comment'

export default defineEventHandler(async (event) => {
  const query = getQuery(event)

  const filter: Record<string, any> = { archived: { $ne: true } }

  if (query.target) {
    filter.target = query.target
  }

  if (query.organization) {
    filter.organization = query.organization
  }

  const comments = await Comment.find(filter)
    .sort({ createdAt: -1 })
    .lean()

  return comments.map((comment: any) => ({
    _id: comment._id,
    target: comment.target,
    member: comment.member?.toString(),
    message: comment.message,
    createdAt: comment.createdAt,
  }))
})
