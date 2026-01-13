import { requireAuth } from '~/server/utils/auth'
import ApiToken from '~/server/models/ApiToken'

export default defineEventHandler(async (event) => {
  const user = await requireAuth(event)

  const tokens = await ApiToken.find({ userId: user._id }).sort({
    createdAt: -1,
  })

  return tokens.map((t) => t.toListJSON())
})
