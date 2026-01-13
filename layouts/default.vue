<template>
  <div class="admin">
    <template v-if="hasAuth">
      <Header />
      <div class="main">
        <slot />
        <!-- dummy div to help scroll page to bottom when needed-->
        <Onboarding />
        <div id="dummy-page-bottom" />
      </div>
    </template>
    <template v-else-if="isChecking">
      <!-- Show loading while checking auth -->
      <div class="auth-loading">
        <ProgressSpinner />
      </div>
    </template>
  </div>
</template>

<script setup>
import { useMainStore } from '~/stores/main'

const { user, isLoggedIn, token, initAuth } = useAuth()
const mainStore = useMainStore()
const router = useRouter()

const isChecking = ref(true)

// Show app if we have token OR if we have full auth
const hasAuth = computed(() => !!token.value)

// Initialize auth and check on mount
onMounted(async () => {
  console.log(`[PERF] layout onMounted at ${Date.now()}`)
  console.time('[PERF] layout onMounted total')
  // If we have a token but no user, fetch the user data
  if (token.value && !user.value) {
    try {
      console.time('[PERF] layout initAuth')
      await initAuth()
      console.timeEnd('[PERF] layout initAuth')
    } catch (e) {
      console.error('Auth init failed:', e)
    }
  }

  // If no token at all, redirect to login
  if (!token.value) {
    router.push('/login')
  }

  isChecking.value = false
  console.timeEnd('[PERF] layout onMounted total')
})

// Watch for logout (token removed)
watch(token, (newToken) => {
  if (!newToken && !isChecking.value) {
    router.push('/login')
  }
})

// Initialize organization when user is loaded
watch(
  user,
  async (currentUser) => {
    if (currentUser && !mainStore.organization) {
      try {
        console.time('[PERF] layout activateDefaultOrganization')
        await mainStore.activateDefaultOrganization()
        console.timeEnd('[PERF] layout activateDefaultOrganization')
      } catch (e) {
        console.error('Failed to load organization:', e)
      }
    }
  },
  { immediate: true }
)

// Note: loadProjects is already called in loadOrganization/activateDefaultOrganization
// No need for a separate watcher here - it was causing duplicate API calls
</script>

<style scoped>
.admin {
  height: 100vh;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  background-color: var(--app-bg-primary);
}

.main {
  flex: 1;
  min-height: 0;
  background-color: var(--app-bg-primary);
  color: var(--app-text-secondary);
  overflow: hidden;
  position: relative;
}

/* Make page content fill the main area */
.main > :first-child {
  height: 100%;
  box-sizing: border-box;
}

/* Onboarding and dummy div should not affect layout */
.main > :not(:first-child) {
  position: absolute;
}

#dummy-page-bottom {
  display: none;
}

.auth-loading {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100vh;
  background: var(--app-bg-primary);
}
</style>
