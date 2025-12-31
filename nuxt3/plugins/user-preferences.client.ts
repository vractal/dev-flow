export default defineNuxtPlugin(() => {
  // Initialize user preferences on client startup
  const { loadPreferences } = useUserPreferences()
  loadPreferences()
})
