import Profile from '~/server/models/Profile'

export default defineEventHandler(async (event) => {
  const body = await readBody(event)
  const { email, password } = body

  if (!email || !password) {
    throw createError({ statusCode: 400, message: 'Email and password are required' })
  }

  try {
    const user = await Profile.findOne({ email: email.toLowerCase() })

    if (!user) {
      throw createError({ statusCode: 401, message: 'Invalid email or password' })
    }

    if (!user.validPassword(password)) {
      throw createError({ statusCode: 401, message: 'Invalid email or password' })
    }

    return user.toAuthJSON()
  } catch (error: any) {
    if (error.statusCode) throw error
    throw createError({ statusCode: 500, message: error.message })
  }
})
