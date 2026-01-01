<template>
  <div class="upload-container">
    <label v-if="label" class="upload-label">{{ label }}</label>
    <p v-if="description" class="upload-description">{{ description }}</p>

    <!-- Images Grid Preview -->
    <div v-if="showPreview && !avatar && type === 'images' && preview && preview.length" class="images-grid-container">
      <div class="images-grid">
        <div v-for="(item, index) in preview" :key="index" class="image-grid-item">
          <a :href="getFullUrl(item.url)" target="_blank" class="image-link">
            <img
              :src="getFullUrl(item.thumb || item.url)"
              :alt="item.title || 'Preview'"
              class="grid-image"
            />
          </a>
          <button type="button" class="image-delete-btn" @click="deleteFile(index)">
            <i class="pi pi-times" />
          </button>
        </div>
      </div>
    </div>

    <!-- Documents/Files List Preview -->
    <div v-if="showPreview && !avatar && type !== 'images' && preview && preview.length" class="files-list-container">
      <div class="files-list">
        <div v-for="(item, index) in preview" :key="index" class="file-item">
          <div class="file-icon">
            <i :class="getFileIcon(item)" />
          </div>
          <div class="file-info">
            <template v-if="editingIndex === index">
              <input
                v-model="item.title"
                type="text"
                class="file-title-input"
                placeholder="Nome do arquivo"
                @blur="editingIndex = null"
                @keyup.enter="editingIndex = null"
              />
            </template>
            <template v-else>
              <a :href="getFullUrl(item.url)" target="_blank" class="file-name">
                {{ item.title || getFileName(item.url) }}
              </a>
            </template>
          </div>
          <div class="file-actions">
            <button v-if="editTitle" type="button" class="file-action-btn" @click="editingIndex = index">
              <i class="pi pi-pencil" />
            </button>
            <a :href="getFullUrl(item.url)" target="_blank" class="file-action-btn">
              <i class="pi pi-external-link" />
            </a>
            <button type="button" class="file-action-btn delete" @click="deleteFile(index)">
              <i class="pi pi-trash" />
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Avatar mode -->
    <div v-if="avatar" class="avatar-upload" :style="avatarStyle" @click="upload">
      <img
        v-if="preview && preview[0]"
        :src="getFullUrl(preview[0].thumb || preview[0].url)"
        class="avatar-image"
        :style="avatarStyle"
      />
      <div v-else class="avatar-placeholder" :style="avatarStyle">
        <i class="pi pi-user" />
      </div>
      <div class="avatar-badge">
        <i class="pi pi-camera" />
      </div>
    </div>

    <!-- Upload button -->
    <button
      v-if="!avatar"
      type="button"
      class="upload-btn"
      :disabled="isLoading"
      @click="upload"
    >
      <i v-if="isLoading" class="pi pi-spin pi-spinner" />
      <i v-else :class="type === 'images' ? 'pi pi-images' : 'pi pi-file-plus'" />
      <span v-if="isLoading">Enviando...</span>
      <span v-else>
        {{ type === 'images' ? (multiple ? 'Adicionar imagens' : 'Adicionar imagem') : (multiple ? 'Adicionar arquivos' : 'Adicionar arquivo') }}
      </span>
    </button>

    <input
      ref="fileInput"
      type="file"
      :multiple="multiple"
      :accept="accept"
      class="hidden-input"
      @change="uploadFiles"
    />
  </div>
</template>

<script setup>
const props = defineProps({
  modelValue: {
    type: [Object, Array],
    default: null,
  },
  multiple: {
    type: Boolean,
    default: false,
  },
  url: {
    type: String,
    default: null,
  },
  label: {
    type: String,
    default: '',
  },
  description: {
    type: String,
    default: null,
  },
  type: {
    type: String,
    required: true,
  },
  showPreview: {
    type: Boolean,
    default: true,
  },
  avatar: {
    type: Boolean,
    default: false,
  },
  avatarSize: {
    type: String,
    default: '96px',
  },
  editTitle: {
    type: Boolean,
    default: false,
  },
  editDescription: {
    type: Boolean,
    default: false,
  },
  editLink: {
    type: Boolean,
    default: false,
  },
})

const emit = defineEmits(['update:modelValue', 'uploaded'])

const { getAuthHeader } = useAuth()
const config = useRuntimeConfig()

const fileInput = ref(null)
const isLoading = ref(false)
const editingIndex = ref(null)

const avatarStyle = computed(() => ({
  width: props.avatarSize,
  height: props.avatarSize,
}))

const bucketUrl = computed(() => {
  return config.public.storageBucketUrl || ''
})

function getFullUrl(url) {
  if (!url) return ''
  if (url.startsWith('/')) return url
  return bucketUrl.value + url
}

function getFileName(url) {
  if (!url) return 'Arquivo'
  const parts = url.split('/')
  return parts[parts.length - 1] || 'Arquivo'
}

function getFileIcon(item) {
  const url = item.url || ''
  const ext = url.split('.').pop()?.toLowerCase()

  const iconMap = {
    pdf: 'pi pi-file-pdf',
    doc: 'pi pi-file-word',
    docx: 'pi pi-file-word',
    xls: 'pi pi-file-excel',
    xlsx: 'pi pi-file-excel',
    ppt: 'pi pi-file',
    pptx: 'pi pi-file',
    zip: 'pi pi-file-import',
    rar: 'pi pi-file-import',
    txt: 'pi pi-file-edit',
  }

  return iconMap[ext] || 'pi pi-file'
}

const accept = computed(() => {
  if (props.type === 'images') {
    return 'image/*'
  }
  return '*/*'
})

const preview = computed(() => {
  if (Array.isArray(props.modelValue)) {
    return props.modelValue
  } else if (props.modelValue) {
    return [props.modelValue]
  }
  return []
})

function upload() {
  fileInput.value?.click()
}

async function uploadFiles(e) {
  const files = e.target.files || e.dataTransfer.files
  if (!files.length) return

  isLoading.value = true

  for (let i = 0; i < files.length; i++) {
    const file = files[i]
    const formData = new FormData()
    formData.append('file', file, file.name)

    try {
      const uploaded = await $fetch(`/api/uploads/${props.type}`, {
        method: 'POST',
        headers: getAuthHeader(),
        body: formData,
      })

      if (props.multiple) {
        const current = props.modelValue || []
        emit('update:modelValue', [...current, uploaded])
      } else {
        emit('update:modelValue', uploaded)
      }
      emit('uploaded', uploaded)
    } catch (error) {
      console.error('Upload error:', error)
    }
  }

  isLoading.value = false
  if (fileInput.value) {
    fileInput.value.value = ''
  }
}

function deleteFile(index) {
  if (props.multiple) {
    const newValue = props.modelValue.filter((_, i) => i !== index)
    emit('update:modelValue', newValue)
  } else {
    emit('update:modelValue', null)
  }
}
</script>

<style scoped>
.upload-container {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.upload-label {
  display: block;
  color: var(--app-text-muted);
  font-size: 0.8rem;
  margin-bottom: 0.25rem;
}

.upload-description {
  color: #6e7681;
  font-size: 0.75rem;
  margin-bottom: 0.5rem;
}

/* Images Grid */
.images-grid-container {
  max-height: 180px;
  overflow-y: auto;
  border-radius: 6px;
}

.images-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(64px, 1fr));
  gap: 0.5rem;
}

.image-grid-item {
  position: relative;
  aspect-ratio: 1;
  border-radius: 6px;
  overflow: hidden;
  background: var(--app-bg-primary);
  border: 1px solid var(--app-border-color);
}

.image-link {
  display: block;
  width: 100%;
  height: 100%;
}

.grid-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.15s;
}

.image-grid-item:hover .grid-image {
  transform: scale(1.05);
}

.image-delete-btn {
  position: absolute;
  top: 4px;
  right: 4px;
  width: 20px;
  height: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(0, 0, 0, 0.7);
  border: none;
  border-radius: 50%;
  color: var(--app-danger);
  cursor: pointer;
  opacity: 0;
  transition: opacity 0.15s;
  font-size: 0.65rem;
}

.image-grid-item:hover .image-delete-btn {
  opacity: 1;
}

.image-delete-btn:hover {
  background: rgba(248, 81, 73, 0.3);
}

/* Files List */
.files-list-container {
  max-height: 200px;
  overflow-y: auto;
  border-radius: 6px;
}

.files-list {
  display: flex;
  flex-direction: column;
  gap: 0.375rem;
}

.file-item {
  display: flex;
  align-items: center;
  gap: 0.625rem;
  padding: 0.5rem 0.625rem;
  background: var(--app-bg-secondary);
  border: 1px solid var(--app-border-color);
  border-radius: 6px;
  transition: border-color 0.15s;
}

.file-item:hover {
  border-color: #484f58;
}

.file-icon {
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--app-bg-tertiary);
  border-radius: 6px;
  color: var(--app-text-muted);
  flex-shrink: 0;
}

.file-icon i {
  font-size: 1rem;
}

.file-info {
  flex: 1;
  min-width: 0;
}

.file-name {
  display: block;
  color: var(--app-text-secondary);
  font-size: 0.85rem;
  text-decoration: none;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.file-name:hover {
  color: var(--app-primary);
}

.file-title-input {
  width: 100%;
  padding: 0.25rem 0.5rem;
  background: var(--app-bg-primary);
  border: 1px solid var(--app-primary);
  border-radius: 4px;
  color: var(--app-text-secondary);
  font-size: 0.85rem;
}

.file-title-input:focus {
  outline: none;
}

.file-actions {
  display: flex;
  align-items: center;
  gap: 0.25rem;
  flex-shrink: 0;
}

.file-action-btn {
  width: 26px;
  height: 26px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: transparent;
  border: none;
  border-radius: 4px;
  color: #6e7681;
  cursor: pointer;
  transition: all 0.15s;
  text-decoration: none;
}

.file-action-btn:hover {
  background: rgba(139, 148, 158, 0.1);
  color: var(--app-text-secondary);
}

.file-action-btn.delete:hover {
  background: rgba(248, 81, 73, 0.15);
  color: var(--app-danger);
}

.file-action-btn i {
  font-size: 0.75rem;
}

/* Avatar */
.avatar-upload {
  position: relative;
  cursor: pointer;
}

.avatar-image {
  border-radius: 50%;
  object-fit: cover;
  border: 2px solid var(--app-border-color);
}

.avatar-placeholder {
  border-radius: 50%;
  background: var(--app-bg-tertiary);
  border: 2px solid var(--app-border-color);
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--app-text-muted);
  font-size: 2rem;
}

.avatar-badge {
  position: absolute;
  bottom: 0;
  right: 0;
  width: 28px;
  height: 28px;
  background: var(--app-primary);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--app-text-inverse);
  font-size: 0.8rem;
}

/* Upload Button */
.upload-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  padding: 0.625rem 1rem;
  background: var(--app-bg-tertiary);
  border: 1px dashed var(--app-border-color);
  border-radius: 6px;
  color: var(--app-text-muted);
  font-size: 0.8rem;
  cursor: pointer;
  transition: all 0.15s;
  width: 100%;
}

.upload-btn:hover:not(:disabled) {
  border-color: var(--app-primary);
  color: var(--app-primary);
  background: rgba(2, 211, 95, 0.05);
}

.upload-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.upload-btn i {
  font-size: 0.9rem;
}

.hidden-input {
  display: none;
}

/* Scrollbar */
.images-grid-container::-webkit-scrollbar,
.files-list-container::-webkit-scrollbar {
  width: 6px;
}

.images-grid-container::-webkit-scrollbar-track,
.files-list-container::-webkit-scrollbar-track {
  background: var(--app-bg-primary);
  border-radius: 3px;
}

.images-grid-container::-webkit-scrollbar-thumb,
.files-list-container::-webkit-scrollbar-thumb {
  background: var(--app-bg-tertiary);
  border-radius: 3px;
}

.images-grid-container::-webkit-scrollbar-thumb:hover,
.files-list-container::-webkit-scrollbar-thumb:hover {
  background: #484f58;
}
</style>
