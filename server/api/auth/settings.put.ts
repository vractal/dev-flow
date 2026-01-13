import Profile from '~/server/models/Profile'
import { requireAuth } from '~/server/utils/auth'

export default defineEventHandler(async (event) => {
  const user = await requireAuth(event)
  const body = await readBody(event)

  try {
    // Build update object with dot notation for nested settings
    const updateObj: Record<string, any> = {}
    for (const [key, value] of Object.entries(body)) {
      updateObj[`settings.${key}`] = value
    }

    const updatedUser = await Profile.findByIdAndUpdate(
      user._id,
      { $set: updateObj },
      { new: true }
    )

    if (!updatedUser) {
      throw createError({ statusCode: 404, message: 'User not found' })
    }

    return updatedUser.settings || {}
  } catch (error: any) {
    if (error.statusCode) throw error
    throw createError({ statusCode: 500, message: error.message })
  }
})
