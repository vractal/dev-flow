<template>
  <div class="invite-page">
    <div class="invite-container">
      <Logo class="mb-4" />

      <h1 class="mb-3">Convite</h1>
      <p class="text-muted mb-4">Voce recebeu um convite para essa organizacao</p>

      <!-- Not logged in -->
      <div v-if="!isLoggedIn" class="text-center">
        <p class="text-muted mb-3">Entre ou crie uma conta para aceitar</p>
        <div class="d-flex justify-content-center gap-3">
          <NuxtLink to="/login" class="btn btn-success">Login</NuxtLink>
          <NuxtLink to="/register" class="btn btn-outline-light">Registrar</NuxtLink>
        </div>
      </div>

      <!-- Already in organization -->
      <div v-else-if="alreadyJoinedOrg" class="text-center">
        <p class="text-muted mb-3">Voce ja esta nessa organizacao</p>
        <button class="btn btn-success" @click="navigateToOrganization">
          <i class="pi pi-eye mr-2" /> Ver organizacao
        </button>
      </div>

      <!-- Loading -->
      <div v-else-if="loading" class="text-center py-4">
        <ProgressSpinner />
        <p class="text-muted mt-2">Entrando na organizacao...</p>
      </div>

      <!-- Error -->
      <div v-else-if="error" class="text-center">
        <p class="text-danger mb-3">{{ error }}</p>
        <button class="btn btn-primary" @click="joinOrganization">
          Tentar novamente
        </button>
      </div>

      <!-- Success -->
      <div v-else-if="accepted" class="text-center">
        <i class="pi pi-check-circle text-success" style="font-size: 3rem" />
        <p class="text-success mt-3">Convite aceito com sucesso!</p>
        <p class="text-muted">Redirecionando...</p>
      </div>

      <!-- Ready to join -->
      <div v-else class="text-center">
        <button class="btn btn-success btn-lg" @click="joinOrganization">
          <i class="pi pi-sign-in mr-2" /> Entrar na Organizacao
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { useMainStore } from '~/stores/main'

definePageMeta({
  layout: 'front',
})

const route = useRoute()
const router = useRouter()
const { user, getAuthHeader, initAuth } = useAuth()
const mainStore = useMainStore()

const loading = ref(false)
const error = ref('')
const accepted = ref(false)

const isLoggedIn = computed(() => !!user.value)
const organizationId = computed(() => route.params.id)

const alreadyJoinedOrg = computed(() => {
  if (!user.value?.organizations) return false
  return user.value.organizations.find(
    (org) => (org._id || org.id || org) === organizationId.value
  )
})

async function joinOrganization() {
  if (alreadyJoinedOrg.value) return

  loading.value = true
  error.value = ''

  try {
    const joinedOrg = await $fetch(`/api/organizations/${organizationId.value}/join`, {
      method: 'POST',
      headers: getAuthHeader(),
    })

    await initAuth()
    await mainStore.setActiveOrganization(joinedOrg)

    accepted.value = true

    setTimeout(() => {
      router.push('/organizations')
    }, 2000)
  } catch (err) {
    error.value = err.data?.message || 'Erro ao aceitar convite'
  } finally {
    loading.value = false
  }
}

function navigateToOrganization() {
  if (alreadyJoinedOrg.value) {
    mainStore.setActiveOrganization(alreadyJoinedOrg.value)
  }
  router.push('/organizations')
}

onMounted(() => {
  // If not logged in, store invite URL for after login
  if (!isLoggedIn.value) {
    mainStore.setOrganizationInvite(route.fullPath)
  }
})
</script>

<style scoped>
.invite-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--app-bg-primary);
  padding: 2rem;
}

.invite-container {
  background: var(--app-bg-secondary);
  border: 1px solid var(--app-border-color);
  border-radius: 16px;
  padding: 3rem;
  max-width: 500px;
  width: 100%;
  text-align: center;
}

.invite-container h1 {
  color: var(--app-text-primary);
  font-size: 1.75rem;
}

.btn {
  padding: 0.75rem 1.5rem;
  border-radius: 8px;
  font-weight: 500;
  transition: all 0.2s;
}

.btn-success {
  background: var(--app-primary);
  border-color: var(--app-primary);
  color: var(--app-text-inverse);
}

.btn-success:hover {
  background: var(--app-primary-hover);
  border-color: var(--app-primary-hover);
}

.btn-outline-light {
  background: transparent;
  border-color: var(--app-border-color);
  color: var(--app-text-secondary);
}

.btn-outline-light:hover {
  background: var(--app-bg-tertiary);
  border-color: var(--app-border-hover);
}

.btn-primary {
  background: var(--app-info);
  border-color: var(--app-info);
  color: var(--app-text-inverse);
}

.btn-lg {
  padding: 1rem 2rem;
  font-size: 1.1rem;
}

.gap-3 {
  gap: 1rem;
}
</style>
