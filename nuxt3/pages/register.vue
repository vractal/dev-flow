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
          <h2>Registrar</h2>
          <form @submit.prevent="localRegister">
            <input
              v-model="name"
              type="text"
              class="form-control m-2"
              placeholder="Nome"
              required
            />
            <input
              v-model="email"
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
              <button type="submit" class="btn btn-primary">Confirmar</button>
              <NuxtLink to="/login">
                <button type="button" class="btn btn-dark">Voltar</button>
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
const email = ref('')
const password = ref('')
const name = ref('')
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

async function localRegister() {
  authenticating.value = true
  errorMessage.value = ''

  try {
    // Register user
    await $fetch('/api/auth/register', {
      method: 'POST',
      body: {
        email: email.value,
        password: password.value,
        name: name.value,
      },
    })

    // Auto-login after registration
    const result = await login(email.value, password.value)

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
      errorMessage.value = 'Registro bem sucedido, mas falha no login automático.'
    }
  } catch (error) {
    console.error('Registration error:', error)
    errorMessage.value = error.data?.message || 'Erro ao registrar. Tente novamente.'
  }

  authenticating.value = false
}
</script>

<style scoped>
.login h4 {
  color: var(--app-text-muted);
  margin-top: 0.5rem;
}

.login h2 {
  color: var(--app-text-secondary);
  margin-bottom: 1rem;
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
