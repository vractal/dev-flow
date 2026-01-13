import Profile from '~/server/models/Profile'

export default defineEventHandler(async (event) => {
  const body = await readBody(event)
  const { email, password, name } = body

  if (!email || !password) {
    throw createError({ statusCode: 400, message: 'Email and password are required' })
  }

  try {
    // Check if user already exists
    const existing = await Profile.findOne({ email: email.toLowerCase() })
    if (existing) {
      throw createError({ statusCode: 422, message: 'Email already registered' })
    }

    // Create new user
    const user = new Profile({
      email: email.toLowerCase(),
      name: name || email.split('@')[0],
      organizations: [],
    })

    user.setPassword(password)
    await user.save()

    setResponseStatus(event, 201)
    return user.toAuthJSON()
  } catch (error: any) {
    if (error.statusCode) throw error
    throw createError({ statusCode: 500, message: error.message })
  }
})
