<template>
  <div class="container authorize">
    <div class="auth-card">
      <Logo />
      <div v-if="!$auth.loggedIn" class="mt-4">
        <p>Voce precisa estar logado para autorizar o aplicativo.</p>
        <b-btn variant="primary" :to="loginUrl">Fazer login</b-btn>
      </div>
      <div v-else-if="error" class="mt-4">
        <b-alert show variant="danger">{{ error }}</b-alert>
        <b-btn variant="secondary" to="/admin">Voltar</b-btn>
      </div>
      <div v-else-if="authorized" class="mt-4 text-center">
        <b-icon icon="check-circle" variant="success" font-scale="3" />
        <h4 class="mt-3">Autorizado!</h4>
        <p>Voce pode fechar esta janela.</p>
      </div>
      <div v-else class="mt-4">
        <h4>Autorizar aplicativo</h4>
        <p class="mt-3">
          <strong>{{ appName }}</strong> quer acessar sua conta DevFlow.
        </p>
        <p class="text-muted">
          Isso permitira que o aplicativo acesse seus projetos, cards e
          registros de tempo.
        </p>
        <div class="d-flex justify-content-center mt-4">
          <b-btn
            variant="outline-secondary"
            class="mr-2"
            :disabled="loading"
            @click="deny"
          >
            Cancelar
          </b-btn>
          <b-btn variant="primary" :disabled="loading" @click="authorize">
            <b-spinner v-if="loading" small />
            Autorizar
          </b-btn>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  layout: 'front',
  data() {
    return {
      loading: false,
      error: null,
      authorized: false,
    }
  },
  computed: {
    appName() {
      return this.$route.query.app || 'Aplicativo desconhecido'
    },
    redirectUri() {
      return this.$route.query.redirect_uri
    },
    loginUrl() {
      const returnTo = encodeURIComponent(this.$route.fullPath)
      return `/login?returnTo=${returnTo}`
    },
  },
  created() {
    if (!this.redirectUri) {
      this.error = 'Redirect URI nao especificado'
    }
  },
  methods: {
    async authorize() {
      this.loading = true
      this.error = null

      try {
        const response = await this.$axios.$post('/api/auth/external/authorize', {
          app: this.appName,
          redirect_uri: this.redirectUri,
        })

        this.authorized = true

        setTimeout(() => {
          window.location.href = response.redirect_url
        }, 500)
      } catch (err) {
        this.error = err.response?.data?.error || 'Erro ao autorizar'
      } finally {
        this.loading = false
      }
    },
    deny() {
      const url = new URL(this.redirectUri)
      url.searchParams.set('error', 'denied')
      window.location.href = url.toString()
    },
  },
}
</script>

<style scoped>
.authorize {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
}

.auth-card {
  background: var(--app-surface-card);
  border-radius: 8px;
  padding: 2rem;
  max-width: 400px;
  text-align: center;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
}
</style>
