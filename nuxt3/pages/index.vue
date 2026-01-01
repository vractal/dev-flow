<script setup>
// Redirect to login page (same as original Nuxt 2 behavior)
definePageMeta({
  layout: 'front',
})

const router = useRouter()
const { isLoggedIn } = useAuth()

// If logged in, go to admin; otherwise go to login
onMounted(() => {
  if (isLoggedIn.value) {
    router.replace('/admin')
  } else {
    router.replace('/login')
  }
})
</script>

<template>
  <div class="loading">
    <ProgressSpinner />
  </div>
</template>

<style scoped>
.loading {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
  background: var(--app-bg-primary);
}
</style>
