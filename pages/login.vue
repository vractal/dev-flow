<template>
  <div class="login">
    <div>
      <Logo />
      <h4><small>by</small> Terrakrya</h4>
      <div class="mt-4">
        <div v-if="authenticating" class="spinner-container">
          <ProgressSpinner />
        </div>
        <div v-else>
          <form @submit.prevent="localLogin">
            <input
              v-model="username"
              type="email"
              class="form-control m-2"
              placeholder="Email"
              required
            />
            <input
              v-model="password"
              type="password"
              class="form-control m-2"
              placeholder="Senha"
              required
            />
            <div v-if="errorMessage" class="error-message">
              {{ errorMessage }}
            </div>
            <div class="button-group mt-3">
              <button type="submit" class="btn btn-primary">Entrar</button>
              <NuxtLink to="/register">
                <button type="button" class="btn btn-primary">Registrar</button>
              </NuxtLink>
            </div>
          </form>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { useMainStore } from '~/stores/main'

// Set layout to front (no auth required)
definePageMeta({
  layout: 'front',
})

const { isLoggedIn, login } = useAuth()
const router = useRouter()
const mainStore = useMainStore()

const authenticating = ref(false)
const username = ref('')
const password = ref('')
const errorMessage = ref('')

// Redirect to admin if already logged in
watch(
  isLoggedIn,
  (loggedIn) => {
    if (loggedIn) {
      router.push('/admin')
    }
  },
  { immediate: true }
)

async function localLogin() {
  authenticating.value = true
  errorMessage.value = ''

  try {
    const result = await login(username.value, password.value)

    if (result.success) {
      // Check for stored invite path
      if (mainStore.organizationInvite) {
        const invitePath = mainStore.organizationInvite
        mainStore.setOrganizationInvite(null)
        router.push(invitePath)
      } else {
        router.push('/admin')
      }
    } else {
      errorMessage.value = result.error || 'Login falhou. Verifique suas credenciais.'
    }
  } catch (error) {
    console.error('Login error:', error)
    errorMessage.value = 'Erro ao fazer login. Tente novamente.'
  }

  authenticating.value = false
}
</script>

<style scoped>
.login h4 {
  color: var(--app-text-muted);
  margin-top: 0.5rem;
}

.login form {
  max-width: 300px;
  margin: 0 auto;
}

.button-group {
  display: flex;
  justify-content: center;
  gap: 0.5rem;
}

.spinner-container {
  display: flex;
  justify-content: center;
  padding: 2rem;
}

.error-message {
  color: var(--app-danger);
  font-size: 0.875rem;
  margin: 0.5rem 0;
  padding: 0.5rem;
  background: rgba(248, 81, 73, 0.1);
  border-radius: 4px;
  text-align: center;
}

.m-2 {
  margin: 0.5rem !important;
}
</style>
