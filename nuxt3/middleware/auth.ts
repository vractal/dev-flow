// Auth middleware - redirects to login if not authenticated
export default defineNuxtRouteMiddleware((to, from) => {
  const { isLoggedIn, token } = useAuth()

  // If not logged in, redirect to login
  if (!isLoggedIn.value && !token.value) {
    return navigateTo('/login')
  }
})
