<template>
  <div class="container-fluid">
    <div class="row">
      <div class="col-md-3">
        <div class="bg-dark rounded p-3">
          <h5 class="mb-3">Salas</h5>
          <div class="rooms-list">
            <div
              v-for="room in rooms"
              :key="room.id"
              class="room-item"
              :class="{ active: room.id === activeRoom }"
              @click="selectRoom(room.id)"
            >
              {{ room.name || room.id }}
            </div>
          </div>
        </div>
      </div>
      <div class="col-md-9">
        <div class="chat-container bg-dark rounded">
          <div class="chat-header p-3 border-bottom">
            <h5 class="m-0">{{ currentRoomName }}</h5>
          </div>
          <div class="chat-messages p-3">
            <div
              v-for="message in messages"
              :key="message.id"
              class="message mb-3"
            >
              <div class="message-header">
                <strong>{{ message.sender }}</strong>
                <small class="text-muted ml-2">{{ formatTime(message.timestamp) }}</small>
              </div>
              <div class="message-content">{{ message.content }}</div>
            </div>
            <div v-if="!messages.length" class="text-center text-muted py-5">
              Nenhuma mensagem ainda
            </div>
          </div>
          <div class="chat-input p-3 border-top">
            <div class="d-flex gap-2">
              <input
                v-model="newMessage"
                type="text"
                class="form-control"
                placeholder="Digite sua mensagem..."
                @keyup.enter="sendMessage"
              />
              <button class="btn btn-primary" @click="sendMessage">
                <i class="pi pi-send" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { useMainStore } from '~/stores/main'

const route = useRoute()
const mainStore = useMainStore()

const rooms = ref([])
const messages = ref([])
const newMessage = ref('')
const activeRoom = ref(null)

const currentRoomName = computed(() => {
  const room = rooms.value.find(r => r.id === activeRoom.value)
  return room?.name || 'Chat'
})

function selectRoom(roomId) {
  activeRoom.value = roomId
  mainStore.setActiveRoom(roomId)
  loadMessages(roomId)
}

async function loadMessages(roomId) {
  // Placeholder - would connect to Matrix/chat API
  messages.value = []
}

async function sendMessage() {
  if (!newMessage.value.trim()) return
  // Placeholder - would send to Matrix/chat API
  newMessage.value = ''
}

function formatTime(timestamp) {
  if (!timestamp) return ''
  return new Date(timestamp).toLocaleTimeString('pt-BR', {
    hour: '2-digit',
    minute: '2-digit',
  })
}

onMounted(() => {
  if (route.params.id && route.params.id !== 'index') {
    activeRoom.value = route.params.id
  }
  // Load rooms from organization
  if (mainStore.organization?.matrixRooms) {
    rooms.value = mainStore.organization.matrixRooms.map(r => ({
      id: r,
      name: r,
    }))
  }
})
</script>

<style scoped>
.rooms-list {
  max-height: 400px;
  overflow-y: auto;
}

.room-item {
  padding: 0.75rem;
  border-radius: 6px;
  cursor: pointer;
  color: var(--app-text-muted);
  transition: all 0.2s;
}

.room-item:hover {
  background: var(--app-bg-tertiary);
  color: var(--app-text-secondary);
}

.room-item.active {
  background: rgba(2, 211, 95, 0.1);
  color: var(--app-primary);
}

.chat-container {
  display: flex;
  flex-direction: column;
  height: calc(100vh - 200px);
  min-height: 500px;
}

.chat-header {
  border-color: var(--app-border-color) !important;
}

.chat-messages {
  flex: 1;
  overflow-y: auto;
}

.chat-input {
  border-color: var(--app-border-color) !important;
}

.message-header {
  margin-bottom: 0.25rem;
}

.message-content {
  color: var(--app-text-secondary);
}
</style>
