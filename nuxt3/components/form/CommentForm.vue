<template>
  <div class="comment-form">
    <div class="d-flex gap-2">
      <Member v-if="user" :id="user._id" size="32px" />
      <div class="flex-grow-1">
        <textarea
          v-model="message"
          class="form-control"
          :placeholder="comment ? 'Responder' : 'Adicione um comentario'"
          rows="2"
        />
        <button
          v-if="message"
          class="btn btn-primary btn-sm mt-2 w-100"
          @click="save"
        >
          Salvar comentario
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { useMainStore } from '~/stores/main'

const props = defineProps({
  comment: {
    type: String,
    default: null,
  },
  target: {
    type: String,
    default: null,
  },
})

const emit = defineEmits(['change'])

const { user, getAuthHeader } = useAuth()
const mainStore = useMainStore()

const message = ref('')

async function save() {
  if (!message.value) return

  try {
    const comment = await $fetch('/api/comments', {
      method: 'POST',
      headers: getAuthHeader(),
      body: {
        organization: mainStore.organization?._id,
        comment: props.comment,
        target: props.target,
        message: message.value,
      },
    })

    if (comment) {
      emit('change', comment)
      message.value = ''
    }
  } catch (error) {
    console.error('Error saving comment:', error)
  }
}
</script>

<style scoped>
.comment-form {
  margin-top: 0.5rem;
}

.form-control {
  width: 100%;
  padding: 0.625rem 0.875rem;
  background-color: var(--app-bg-tertiary);
  border: 1px solid var(--app-border-color);
  border-radius: 6px;
  color: var(--app-text-secondary);
  font-size: 0.9rem;
  resize: vertical;
}

.form-control:focus {
  outline: none;
  background-color: var(--app-bg-tertiary);
  border-color: var(--app-primary);
  color: var(--app-text-secondary);
}

.form-control::placeholder {
  color: #6e7681;
}

.btn-primary {
  display: block;
  width: 100%;
  margin-top: 0.5rem;
  padding: 0.5rem 1rem;
  background: var(--app-primary);
  border: none;
  border-radius: 6px;
  color: var(--app-text-inverse);
  font-size: 0.85rem;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 0.15s;
}

.btn-primary:hover {
  background: var(--app-primary-hover);
}

.gap-2 {
  gap: 0.5rem;
}

.d-flex {
  display: flex;
}

.flex-grow-1 {
  flex-grow: 1;
}
</style>
