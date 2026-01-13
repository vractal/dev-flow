<template>
  <div class="comments-section">
    <hr class="border-secondary" />

    <div v-if="loading" class="text-center py-3">
      <span class="text-muted">Carregando comentarios...</span>
    </div>

    <div v-else>
      <div v-for="comment in comments" :key="comment._id" class="comment-item py-2">
        <div class="d-flex gap-2">
          <Member :id="comment.member" size="32px" />
          <div class="flex-grow-1">
            <p class="mb-0 comment-message">{{ comment.message }}</p>
            <small class="text-muted">{{ formatDate(comment.createdAt) }}</small>
          </div>
        </div>
      </div>

      <CommentForm :target="target" @change="commentSaved" />
    </div>
  </div>
</template>

<script setup>
const props = defineProps({
  target: {
    type: String,
    default: null,
  },
})

const emit = defineEmits(['change'])

const { getAuthHeader } = useAuth()

const comments = ref([])
const loading = ref(true)

async function loadComments() {
  if (!props.target) return

  try {
    loading.value = true
    comments.value = await $fetch('/api/comments', {
      headers: getAuthHeader(),
      params: { target: props.target },
    })
  } catch (error) {
    console.error('Error loading comments:', error)
    comments.value = []
  } finally {
    loading.value = false
  }
}

function commentSaved(comment) {
  comments.value.push(comment)
  emit('change', comment)
}

function formatDate(dateStr) {
  if (!dateStr) return ''
  const date = new Date(dateStr)
  return date.toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  })
}

onMounted(() => {
  loadComments()
})
</script>

<style scoped>
.comments-section {
  margin-top: 0.5rem;
}

.comment-item {
  border-bottom: 1px solid var(--app-border-color);
}

.comment-item:last-of-type {
  border-bottom: none;
}

.comment-message {
  color: var(--app-text-secondary);
  font-size: 0.9rem;
}

.gap-2 {
  gap: 0.5rem;
}

hr.border-secondary {
  border-color: var(--app-border-color) !important;
  margin: 0.5rem 0;
}
</style>
