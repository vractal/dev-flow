import Profile from '~/server/models/Profile'
import { requireAuth } from '~/server/utils/auth'

export default defineEventHandler(async (event) => {
  const user = await requireAuth(event)
  const body = await readBody(event)

  try {
    const updatedUser = await Profile.findByIdAndUpdate(
      user._id,
      { $set: body },
      { new: true }
    ).populate({
      path: 'organizations',
      populate: { path: 'members', select: 'name email username avatarUrl' }
    })

    if (!updatedUser) {
      throw createError({ statusCode: 404, message: 'User not found' })
    }

    return updatedUser
  } catch (error: any) {
    if (error.statusCode) throw error
    throw createError({ statusCode: 500, message: error.message })
  }
})
