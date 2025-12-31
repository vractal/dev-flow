// Client-side plugin to initialize auth on app start
// This runs after the app mounts and checks for existing auth token
export default defineNuxtPlugin(async () => {
  const { initAuth, token, user } = useAuth()

  // If we have a token but no user, try to fetch the user
  if (token.value && !user.value) {
    try {
      await initAuth()
    } catch (error) {
      console.error('Failed to initialize auth:', error)
    }
  }
})
