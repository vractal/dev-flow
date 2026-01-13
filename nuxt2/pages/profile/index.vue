<template>
  <b-container fluid>
    <b-row>
      <b-col md="8" class="p-6">
        <b-card class="d-flex align-items-center">
          <h1>Meu Perfil</h1>
          <div class="d-flex justify-content-center">
            <Upload
              v-if="isEditing"
              v-model="uploadedImage"
              avatar
              type="images"
              @input="handleAvatarUpload"
            />
            <Avatar
              v-else
              :src="user.avatarUrl"
              :name="user.name"
              size="8rem"
            />
          </div>
          <div v-if="isEditing">
            <b-input v-model="form.name" class="mt-2" placeholder="Nome" />
            <b-input
              v-model="form.email"
              class="mt-2"
              placeholder="Email"
              disabled
            />
          </div>
          <div v-else class="mt-4">
            <p class="m-2">Nome: {{ user.name }}</p>
            <p class="m-2">Email: {{ user.email }}</p>

            <h5>Matrix</h5>
            <p v-if="user.matrixId && !showChangeMxUser" class="m-2">
              Conta: {{ user.matrixId }}
            </p>
            <p v-if="!showChangeMxUser" class="m-2">
              Status: {{ isLoggedMatrix ? 'Conectado' : 'Desconectado' }}
            </p>

            <div v-if="showChangeMxUser">
              <b-input v-model="mxForm.matrixId" placeholder="Your matrix Id" />
              <b-input
                v-model="mxForm.password"
                placeholder="password"
                type="password"
              />
            </div>

            <b-btn
              v-if="isLoggedMatrix"
              :disabled="loading"
              @click="handleChangeMxAccount"
              >{{
                showChangeMxUser
                  ? 'Confirmar'
                  : 'Conectar com outra conta Matrix'
              }}</b-btn
            >
            <b-btn v-else to="/chat/index">Conectar com uma conta Matrix</b-btn>

            <b-btn v-if="isLoggedMatrix && !showChangeMxUser"
              >Remover conta</b-btn
            >
          </div>

          <b-button
            :disabled="loading"
            class="mt-4"
            block
            variant="success"
            @click="toggleEdit"
            >{{ isEditing ? 'Salvar' : 'Editar' }}</b-button
          >
        </b-card>
      </b-col>

      <b-col md="4" class="p-6">
        <b-card>
          <h4>API Tokens</h4>
          <p class="text-muted">
            Tokens para acessar a API do DevFlow de aplicativos externos.
          </p>

          <div v-if="tokens.length === 0" class="text-center py-3">
            <p class="text-muted">Nenhum token criado.</p>
          </div>

          <b-list-group v-else class="mb-3">
            <b-list-group-item
              v-for="token in tokens"
              :key="token._id"
              class="d-flex justify-content-between align-items-center"
            >
              <div>
                <strong>{{ token.name }}</strong>
                <br />
                <small class="text-muted">{{ token.tokenPrefix }}</small>
                <br />
                <small v-if="token.lastUsedAt" class="text-muted">
                  Ultimo uso: {{ formatDate(token.lastUsedAt) }}
                </small>
                <small v-else class="text-muted">Nunca usado</small>
              </div>
              <b-btn
                variant="outline-danger"
                size="sm"
                @click="revokeToken(token._id)"
              >
                <b-icon icon="trash" />
              </b-btn>
            </b-list-group-item>
          </b-list-group>

          <b-btn variant="primary" block @click="showCreateModal = true">
            <b-icon icon="plus" /> Criar Token
          </b-btn>
        </b-card>
      </b-col>
    </b-row>

    <b-modal v-model="showCreateModal" title="Criar API Token" hide-footer>
      <b-form @submit.prevent="createToken">
        <b-form-group label="Nome do Token" description="Ex: timer-desktop">
          <b-input
            v-model="newTokenName"
            placeholder="Nome do aplicativo"
            required
          />
        </b-form-group>

        <div v-if="createdToken" class="mt-3">
          <b-alert show variant="success">
            <strong>Token criado!</strong>
            <p class="mb-1">Copie o token abaixo. Ele nao sera exibido novamente.</p>
            <code class="d-block p-2 bg-dark text-light rounded">{{
              createdToken
            }}</code>
            <b-btn
              variant="outline-light"
              size="sm"
              class="mt-2"
              @click="copyToken"
            >
              <b-icon icon="clipboard" /> Copiar
            </b-btn>
          </b-alert>
          <b-btn variant="secondary" block @click="closeCreateModal">
            Fechar
          </b-btn>
        </div>

        <div v-else class="d-flex justify-content-end">
          <b-btn
            variant="secondary"
            class="mr-2"
            @click="showCreateModal = false"
          >
            Cancelar
          </b-btn>
          <b-btn variant="primary" type="submit" :disabled="creatingToken">
            <b-spinner v-if="creatingToken" small />
            Criar
          </b-btn>
        </div>
      </b-form>
    </b-modal>
  </b-container>
</template>

<script>
export default {
  data() {
    return {
      uploadedImage: null,
      form: {
        name: '',
        email: '',
        avatarUrl: null,
      },
      mxForm: {
        matrixId: '',
        password: '',
      },
      showChangeMxUser: false,
      isEditing: false,
      loading: false,
      tokens: [],
      showCreateModal: false,
      newTokenName: '',
      createdToken: null,
      creatingToken: false,
    }
  },
  async mounted() {
    await this.fetchTokens()
  },
  computed: {
    user() {
      return this.$auth.user
    },
    isLoggedMatrix() {
      return this.$matrix?.client?.isLoggedIn()
    },
  },
  methods: {
    async handleChangeMxAccount() {
      if (this.showChangeMxUser) {
        await this.updateMxAccount()
        this.showChangeMxUser = false
      } else {
        this.showChangeMxUser = true
      }
    },
    async updateMxAccount() {
      this.loading = true
      // await this.$matrix.client.logout()
      await this.$matrix
        .loginExistentUser(
          this.mxForm.matrixId,
          this.mxForm.password,
          this.$axios
        )
        .catch(this.showError)
      await this.$auth.fetchUser()
      this.loading = false
    },
    toggleEdit() {
      if (this.isEditing) {
        this.updateUser(this.form)
        this.isEditing = false
      } else {
        this.form.name = this.user.name
        this.form.email = this.user.email
        this.form.avatarUrl = this.user.avatarUrl
        this.uploadedImage = { thumb: this.user.avatarUrl }
        this.isEditing = true
      }
    },
    async updateUser() {
      await this.$axios.$put('/api/auth/me', this.form)
      await this.$auth.fetchUser()
      this.isEditing = false
    },
    handleAvatarUpload(file) {
      if (file?.url) {
        this.form.avatarUrl = file.url
      }
    },
    async fetchTokens() {
      try {
        this.tokens = await this.$axios.$get('/api/tokens')
      } catch (error) {
        console.error('Error fetching tokens:', error)
      }
    },
    async createToken() {
      this.creatingToken = true
      try {
        const response = await this.$axios.$post('/api/tokens', {
          name: this.newTokenName,
        })
        this.createdToken = response.token
        await this.fetchTokens()
      } catch (error) {
        this.showError(error)
      } finally {
        this.creatingToken = false
      }
    },
    async revokeToken(id) {
      if (!confirm('Tem certeza que deseja revogar este token?')) return

      try {
        await this.$axios.$delete(`/api/tokens/${id}`)
        await this.fetchTokens()
      } catch (error) {
        this.showError(error)
      }
    },
    closeCreateModal() {
      this.showCreateModal = false
      this.newTokenName = ''
      this.createdToken = null
    },
    copyToken() {
      navigator.clipboard.writeText(this.createdToken)
      this.$bvToast.toast('Token copiado!', {
        variant: 'success',
        solid: true,
        autoHideDelay: 2000,
      })
    },
    formatDate(date) {
      if (!date) return ''
      return new Date(date).toLocaleDateString('pt-BR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })
    },
  },
}
</script>
