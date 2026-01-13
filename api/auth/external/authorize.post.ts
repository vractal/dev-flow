import { requireAuth } from '~/server/utils/auth'
import ApiToken from '~/server/models/ApiToken'

export default defineEventHandler(async (event) => {
  const user = await requireAuth(event)
  const body = await readBody(event)

  const { app, redirect_uri } = body

  if (!app) {
    throw createError({ statusCode: 400, message: 'App name is required' })
  }

  if (!redirect_uri) {
    throw createError({ statusCode: 400, message: 'Redirect URI is required' })
  }

  // Validate redirect_uri is localhost only
  let url: URL
  try {
    url = new URL(redirect_uri)
  } catch {
    throw createError({ statusCode: 400, message: 'Invalid redirect URI' })
  }

  const isLocalhost =
    url.hostname === 'localhost' || url.hostname === '127.0.0.1'

  if (!isLocalhost) {
    throw createError({
      statusCode: 400,
      message: 'Only localhost redirect URIs are allowed',
    })
  }

  // Create the API token
  const token = ApiToken.generateToken()

  const apiToken = new ApiToken({
    userId: user._id,
    token,
    name: app,
  })

  await apiToken.save()

  // Build redirect URL with token
  const redirectUrl = new URL(redirect_uri)
  redirectUrl.searchParams.set('token', token)

  return { redirect_url: redirectUrl.toString() }
})
