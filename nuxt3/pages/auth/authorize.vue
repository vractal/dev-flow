<template>
  <div class="authorize-page">
    <div class="authorize-card">
      <Logo />

      <!-- Not logged in -->
      <div v-if="!isLoggedIn" class="auth-section">
        <p class="auth-message">Voce precisa estar logado para autorizar o aplicativo.</p>
        <Button
          label="Fazer login"
          icon="pi pi-sign-in"
          @click="goToLogin"
        />
      </div>

      <!-- Error state -->
      <div v-else-if="error" class="auth-section">
        <Message severity="error" :closable="false">
          {{ error }}
        </Message>
        <Button
          label="Voltar"
          icon="pi pi-arrow-left"
          severity="secondary"
          @click="router.push('/admin')"
        />
      </div>

      <!-- Authorized state -->
      <div v-else-if="authorized" class="auth-section success">
        <i class="pi pi-check-circle success-icon" />
        <h3>Autorizado!</h3>
        <p>Voce pode fechar esta janela.</p>
      </div>

      <!-- Authorization prompt -->
      <div v-else class="auth-section">
        <h3>Autorizar aplicativo</h3>
        <p class="app-name">
          <strong>{{ appName }}</strong> quer acessar sua conta DevFlow.
        </p>
        <p class="permission-text">
          Isso permitira que o aplicativo acesse seus projetos, cards e
          registros de tempo.
        </p>
        <div class="action-buttons">
          <Button
            label="Cancelar"
            severity="secondary"
            outlined
            :disabled="loading"
            @click="deny"
          />
          <Button
            label="Autorizar"
            icon="pi pi-check"
            :loading="loading"
            @click="authorize"
          />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({
  layout: 'front',
})

const router = useRouter()
const route = useRoute()
const { isLoggedIn, getAuthHeader } = useAuth()

const loading = ref(false)
const error = ref<string | null>(null)
const authorized = ref(false)

const appName = computed(() => (route.query.app as string) || 'Aplicativo desconhecido')
const redirectUri = computed(() => route.query.redirect_uri as string)

// Validate on mount
onMounted(() => {
  if (!redirectUri.value) {
    error.value = 'Redirect URI nao especificado'
  }
})

function goToLogin() {
  const returnTo = encodeURIComponent(route.fullPath)
  router.push(`/login?returnTo=${returnTo}`)
}

async function authorize() {
  loading.value = true
  error.value = null

  try {
    const response = await $fetch<{ redirect_url: string }>('/api/auth/external/authorize', {
      method: 'POST',
      headers: getAuthHeader(),
      body: {
        app: appName.value,
        redirect_uri: redirectUri.value,
      },
    })

    authorized.value = true

    // Redirect after brief delay
    setTimeout(() => {
      window.location.href = response.redirect_url
    }, 500)
  } catch (err: any) {
    error.value = err.data?.message || 'Erro ao autorizar'
  } finally {
    loading.value = false
  }
}

function deny() {
  try {
    const url = new URL(redirectUri.value)
    url.searchParams.set('error', 'denied')
    window.location.href = url.toString()
  } catch {
    router.push('/admin')
  }
}
</script>

<style scoped>
.authorize-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1rem;
  background: var(--app-bg-primary);
}

.authorize-card {
  background: var(--app-bg-secondary);
  border: 1px solid var(--app-border-color);
  border-radius: 12px;
  padding: 2rem;
  max-width: 400px;
  width: 100%;
  text-align: center;
}

.auth-section {
  margin-top: 1.5rem;
}

.auth-section h3 {
  margin: 0 0 1rem 0;
  color: var(--app-text-primary);
}

.auth-message {
  color: var(--app-text-muted);
  margin-bottom: 1rem;
}

.app-name {
  margin: 1rem 0;
  color: var(--app-text-primary);
}

.permission-text {
  color: var(--app-text-muted);
  font-size: 0.9rem;
  margin-bottom: 1.5rem;
}

.action-buttons {
  display: flex;
  justify-content: center;
  gap: 0.75rem;
}

.auth-section.success {
  color: var(--app-success);
}

.success-icon {
  font-size: 3rem;
  margin-bottom: 1rem;
}
</style>
